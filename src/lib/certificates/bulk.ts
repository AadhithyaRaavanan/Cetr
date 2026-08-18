import "server-only";
import Papa from "papaparse";
import { prisma } from "@/lib/db/prisma";
import { issueCertificate } from "@/lib/certificates/service";
import { csvRowSchema } from "@/lib/validation/certificate";
import { logAudit } from "@/lib/audit";

export interface BulkRowResult {
  rowNumber: number;
  status: "SUCCESS" | "FAILED";
  certificateId?: string;
  errorMessage?: string;
  raw: Record<string, string>;
}

export interface BulkIssueResult {
  batchId: string;
  totalRows: number;
  successCount: number;
  failureCount: number;
  rows: BulkRowResult[];
}

/**
 * Parses `fullName,email,programName,issueDate` CSV text, validates every
 * row, and issues a certificate for each valid row. Invalid rows are never
 * used to create a certificate — they're reported back as failed rows with
 * their validation error. Every row (success or failure) is persisted to
 * BulkIssueRow so the batch can be reviewed and re-exported later.
 */
export async function processBulkIssue(
  csvText: string,
  templateId: string,
  defaultTitle: string,
  adminId: string,
  filename: string
): Promise<BulkIssueResult> {
  const parsed = Papa.parse<Record<string, string>>(csvText, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (h) => h.trim(),
  });

  const rows: BulkRowResult[] = [];

  for (let i = 0; i < parsed.data.length; i++) {
    const rawRow = parsed.data[i];
    const rowNumber = i + 2; // account for header row, 1-indexed data

    const validated = csvRowSchema.safeParse(rawRow);
    if (!validated.success) {
      rows.push({
        rowNumber,
        status: "FAILED",
        errorMessage: validated.error.issues
          .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
          .join("; "),
        raw: rawRow,
      });
      continue;
    }

    try {
      const certificate = await issueCertificate(
        {
          recipientFullName: validated.data.fullName,
          recipientEmail: validated.data.email,
          recipientPhone: undefined,
          title: defaultTitle,
          programName: validated.data.programName,
          description: undefined,
          issueDate: validated.data.issueDate,
          completionDate: undefined,
          templateId,
        },
        adminId
      );
      rows.push({
        rowNumber,
        status: "SUCCESS",
        certificateId: certificate.certificateId,
        raw: rawRow,
      });
    } catch (error) {
      rows.push({
        rowNumber,
        status: "FAILED",
        errorMessage:
          error instanceof Error ? error.message : "Failed to issue certificate.",
        raw: rawRow,
      });
    }
  }

  const successCount = rows.filter((r) => r.status === "SUCCESS").length;
  const failureCount = rows.length - successCount;

  const batch = await prisma.bulkIssueBatch.create({
    data: {
      adminId,
      filename,
      totalRows: rows.length,
      successCount,
      failureCount,
      rows: {
        create: await Promise.all(
          rows.map(async (row) => {
            const cert = row.certificateId
              ? await prisma.certificate.findUnique({
                  where: { certificateId: row.certificateId },
                  select: { id: true },
                })
              : null;
            return {
              rowNumber: row.rowNumber,
              rawData: row.raw,
              status: row.status,
              errorMessage: row.errorMessage,
              certificateId: cert?.id,
            };
          })
        ),
      },
    },
  });

  await logAudit({
    adminId,
    action: "BULK_ISSUE_COMPLETED",
    entityType: "BulkIssueBatch",
    entityId: batch.id,
    metadata: { totalRows: rows.length, successCount, failureCount },
  });

  return { batchId: batch.id, totalRows: rows.length, successCount, failureCount, rows };
}
