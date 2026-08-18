"use server";

import { requireAdmin } from "@/lib/auth/dal";
import { processBulkIssue, type BulkIssueResult } from "@/lib/certificates/bulk";
import { revalidatePath } from "next/cache";

export interface BulkIssueActionState {
  error?: string;
  result?: BulkIssueResult;
}

export async function bulkIssueAction(
  _prevState: BulkIssueActionState,
  formData: FormData
): Promise<BulkIssueActionState> {
  const admin = await requireAdmin();

  const file = formData.get("csvFile");
  const templateId = formData.get("templateId");
  const defaultTitle = formData.get("defaultTitle");

  if (!(file instanceof File) || file.size === 0) {
    return { error: "Please select a CSV file." };
  }
  if (typeof templateId !== "string" || !templateId) {
    return { error: "Please select a certificate template." };
  }
  if (typeof defaultTitle !== "string" || !defaultTitle.trim()) {
    return { error: "Please provide a certificate title for this batch." };
  }

  const csvText = await file.text();

  const result = await processBulkIssue(
    csvText,
    templateId,
    defaultTitle.trim(),
    admin.id,
    file.name
  );

  revalidatePath("/admin/dashboard");
  revalidatePath("/admin/certificates");

  return { result };
}
