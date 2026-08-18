import "server-only";
import { prisma } from "@/lib/db/prisma";
import { generateCertificateIdentity } from "@/lib/certificates/id-generator";
import { buildVerificationUrl } from "@/utils/qrcode";
import { logAudit } from "@/lib/audit";
import type { IssueCertificateInput } from "@/lib/validation/certificate";
import type {
  CertificateDTO,
  CertificateRenderData,
  PublicVerificationDTO,
} from "@/types/certificate";
import type { Prisma } from "@/generated/prisma/client";

const certificateWithRelations = {
  include: {
    recipient: true,
    template: true,
    issuedByAdmin: { select: { name: true } },
  },
} satisfies Prisma.CertificateDefaultArgs;

type CertificateWithRelations = Prisma.CertificateGetPayload<
  typeof certificateWithRelations
>;

function toCertificateDTO(cert: CertificateWithRelations): CertificateDTO {
  return {
    id: cert.id,
    certificateId: cert.certificateId,
    status: cert.status,
    title: cert.title,
    programName: cert.programName,
    description: cert.description,
    issueDate: cert.issueDate,
    completionDate: cert.completionDate,
    recipientName: cert.recipientNameSnapshot,
    recipientEmail: cert.recipientEmailSnapshot,
    templateSlug: cert.template.slug,
    organizationName: cert.template.organizationName,
    verificationUrl: cert.verificationUrl,
    revokedAt: cert.revokedAt,
    revokedReason: cert.revokedReason,
    issuedByAdminName: cert.issuedByAdmin.name,
    createdAt: cert.createdAt,
  };
}

export async function issueCertificate(
  input: IssueCertificateInput,
  issuedByAdminId: string
): Promise<CertificateDTO> {
  const template = await prisma.certificateTemplate.findUnique({
    where: { id: input.templateId },
  });
  if (!template || !template.isActive) {
    throw new Error("Selected certificate template was not found.");
  }

  const issueYear = input.issueDate.getFullYear();

  const created = await prisma.$transaction(async (tx) => {
    const recipient = await tx.recipient.upsert({
      where: { email: input.recipientEmail },
      update: {
        fullName: input.recipientFullName,
        phone: input.recipientPhone,
      },
      create: {
        fullName: input.recipientFullName,
        email: input.recipientEmail,
        phone: input.recipientPhone,
      },
    });

    const { certificateId, verificationToken } =
      await generateCertificateIdentity(tx, issueYear);

    const verificationUrl = buildVerificationUrl(
      certificateId,
      verificationToken
    );

    const certificate = await tx.certificate.create({
      data: {
        certificateId,
        verificationToken,
        sequenceNumber: Number(certificateId.split("-").pop()),
        issueYear,
        recipientId: recipient.id,
        recipientNameSnapshot: input.recipientFullName,
        recipientEmailSnapshot: input.recipientEmail,
        templateId: template.id,
        title: input.title,
        programName: input.programName,
        description: input.description,
        issueDate: input.issueDate,
        completionDate: input.completionDate,
        issuedByAdminId,
        verificationUrl,
      },
      ...certificateWithRelations,
    });

    return certificate;
  });

  await logAudit({
    adminId: issuedByAdminId,
    action: "CERTIFICATE_ISSUED",
    entityType: "Certificate",
    entityId: created.certificateId,
  });

  return toCertificateDTO(created);
}

export async function revokeCertificate(
  certificateId: string,
  reason: string,
  actingAdminId: string
): Promise<CertificateDTO> {
  const existing = await prisma.certificate.findUnique({
    where: { certificateId },
  });
  if (!existing) {
    throw new Error("Certificate not found.");
  }
  if (existing.status === "REVOKED") {
    throw new Error("Certificate is already revoked.");
  }

  const updated = await prisma.certificate.update({
    where: { certificateId },
    data: { status: "REVOKED", revokedAt: new Date(), revokedReason: reason },
    ...certificateWithRelations,
  });

  await logAudit({
    adminId: actingAdminId,
    action: "CERTIFICATE_REVOKED",
    entityType: "Certificate",
    entityId: certificateId,
    metadata: { reason },
  });

  return toCertificateDTO(updated);
}

export interface CertificateListFilters {
  search?: string;
  status?: "ISSUED" | "REVOKED";
  page?: number;
  pageSize?: number;
}

export async function listCertificates(filters: CertificateListFilters) {
  const page = filters.page ?? 1;
  const pageSize = filters.pageSize ?? 20;

  const where: Prisma.CertificateWhereInput = {
    ...(filters.status ? { status: filters.status } : {}),
    ...(filters.search
      ? {
          OR: [
            {
              certificateId: {
                contains: filters.search,
                mode: "insensitive",
              },
            },
            {
              recipientNameSnapshot: {
                contains: filters.search,
                mode: "insensitive",
              },
            },
          ],
        }
      : {}),
  };

  const [items, total] = await Promise.all([
    prisma.certificate.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
      ...certificateWithRelations,
    }),
    prisma.certificate.count({ where }),
  ]);

  return {
    items: items.map(toCertificateDTO),
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export async function getCertificateForAdmin(
  certificateId: string
): Promise<CertificateDTO | null> {
  const cert = await prisma.certificate.findUnique({
    where: { certificateId },
    ...certificateWithRelations,
  });
  return cert ? toCertificateDTO(cert) : null;
}

export async function getCertificateRenderData(
  certificateId: string
): Promise<CertificateRenderData | null> {
  const cert = await prisma.certificate.findUnique({
    where: { certificateId },
    include: { template: true },
  });
  if (!cert) return null;

  return {
    certificateId: cert.certificateId,
    recipientName: cert.recipientNameSnapshot,
    programName: cert.programName,
    title: cert.title,
    description: cert.description,
    issueDate: cert.issueDate,
    completionDate: cert.completionDate,
    organizationName: cert.template.organizationName,
    logoUrl: cert.template.logoUrl,
    sealUrl: cert.template.sealUrl,
    titleText: cert.template.titleText,
    signerName: cert.template.signerName,
    signerTitle: cert.template.signerTitle,
    verificationUrl: cert.verificationUrl,
    templateComponentKey: cert.template.componentKey,
  };
}

/**
 * Public, unauthenticated lookup. Returns only fields safe to show on
 * /verify/[certificateId]. `token`, when provided (QR flow), must match the
 * stored verificationToken or the certificate is treated as not found.
 */
export async function getPublicVerification(
  certificateId: string,
  token?: string
): Promise<PublicVerificationDTO | null> {
  const cert = await prisma.certificate.findUnique({
    where: { certificateId },
    include: { template: { select: { organizationName: true } } },
  });

  if (!cert) return null;
  if (token && token !== cert.verificationToken) return null;

  return {
    certificateId: cert.certificateId,
    status: cert.status,
    recipientName: cert.recipientNameSnapshot,
    title: cert.title,
    programName: cert.programName,
    organizationName: cert.template.organizationName,
    issueDate: cert.issueDate,
  };
}
