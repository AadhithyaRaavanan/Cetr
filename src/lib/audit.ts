import "server-only";
import { prisma } from "@/lib/db/prisma";
import type { $Enums, Prisma } from "@/generated/prisma/client";

export async function logAudit(params: {
  adminId?: string | null;
  action: $Enums.AuditAction;
  entityType: string;
  entityId: string;
  metadata?: Prisma.InputJsonValue;
  ipAddress?: string | null;
}) {
  await prisma.auditLog.create({
    data: {
      adminId: params.adminId ?? undefined,
      action: params.action,
      entityType: params.entityType,
      entityId: params.entityId,
      metadata: params.metadata,
      ipAddress: params.ipAddress ?? undefined,
    },
  });
}
