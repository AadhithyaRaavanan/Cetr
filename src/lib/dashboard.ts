import "server-only";
import { prisma } from "@/lib/db/prisma";

export interface DashboardStats {
  totalCertificates: number;
  issuedCertificates: number;
  validCertificates: number;
  revokedCertificates: number;
  totalRecipients: number;
}

export interface RecentActivityItem {
  id: string;
  action: string;
  entityType: string;
  entityId: string;
  createdAt: Date;
  adminName: string | null;
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const [totalCertificates, revokedCertificates, totalRecipients] =
    await Promise.all([
      prisma.certificate.count(),
      prisma.certificate.count({ where: { status: "REVOKED" } }),
      prisma.recipient.count(),
    ]);

  return {
    totalCertificates,
    issuedCertificates: totalCertificates,
    validCertificates: totalCertificates - revokedCertificates,
    revokedCertificates,
    totalRecipients,
  };
}

export async function getRecentActivity(
  limit = 10
): Promise<RecentActivityItem[]> {
  const logs = await prisma.auditLog.findMany({
    orderBy: { createdAt: "desc" },
    take: limit,
    include: { admin: { select: { name: true } } },
  });

  return logs.map((log) => ({
    id: log.id,
    action: log.action,
    entityType: log.entityType,
    entityId: log.entityId,
    createdAt: log.createdAt,
    adminName: log.admin?.name ?? null,
  }));
}
