import "server-only";
import { createHash } from "node:crypto";
import { prisma } from "@/lib/db/prisma";
import { getPublicVerification } from "@/lib/certificates/service";
import type { PublicVerificationDTO } from "@/types/certificate";

function hashIp(ipAddress: string | null): string | undefined {
  if (!ipAddress) return undefined;
  const secret = process.env.AUTH_SECRET ?? "";
  return createHash("sha256").update(`${secret}:${ipAddress}`).digest("hex");
}

/**
 * Public verification entry point: looks up the certificate, records a
 * CertificateVerificationLog entry, and returns a public-safe DTO (or null
 * when the certificate doesn't exist or the QR token doesn't match).
 */
export async function verifyCertificatePublic(
  certificateId: string,
  options: {
    token?: string;
    ipAddress?: string | null;
    userAgent?: string | null;
  }
): Promise<PublicVerificationDTO | null> {
  const result = await getPublicVerification(certificateId, options.token);

  const dbCertificate = result
    ? await prisma.certificate.findUnique({
        where: { certificateId },
        select: { id: true },
      })
    : null;

  await prisma.certificateVerificationLog.create({
    data: {
      certificateId: dbCertificate?.id,
      lookupId: certificateId,
      result: !result ? "NOT_FOUND" : result.status === "REVOKED" ? "REVOKED" : "VALID",
      ipHash: hashIp(options.ipAddress ?? null),
      userAgent: options.userAgent ?? undefined,
    },
  });

  return result;
}
