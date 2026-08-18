import "server-only";
import { prisma } from "@/lib/db/prisma";

export async function listRecipients() {
  const recipients = await prisma.recipient.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { certificates: true } } },
  });

  return recipients.map((r) => ({
    id: r.id,
    fullName: r.fullName,
    email: r.email,
    phone: r.phone,
    certificateCount: r._count.certificates,
    createdAt: r.createdAt,
  }));
}
