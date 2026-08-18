import "server-only";
import { randomBytes } from "node:crypto";
import type { Prisma } from "@/generated/prisma/client";

const ID_PREFIX = "EG-CERT";

/**
 * Generates the next sequential certificateId for the given year using an
 * atomic UPDATE-based upsert on CertificateCounter, plus a fresh, unrelated
 * cryptographically random verificationToken. Must be called with a
 * transaction client so the counter increment and the Certificate insert
 * that follows commit together.
 */
export async function generateCertificateIdentity(
  tx: Prisma.TransactionClient,
  issueYear: number
): Promise<{
  certificateId: string;
  verificationToken: string;
  sequenceNumber: number;
}> {
  const counter = await tx.certificateCounter.upsert({
    where: { year: issueYear },
    update: { lastValue: { increment: 1 } },
    create: { year: issueYear, lastValue: 1 },
  });

  const sequenceNumber = counter.lastValue;
  const certificateId = `${ID_PREFIX}-${issueYear}-${String(
    sequenceNumber
  ).padStart(6, "0")}`;
  const verificationToken = randomBytes(24).toString("base64url");

  return { certificateId, verificationToken, sequenceNumber };
}
