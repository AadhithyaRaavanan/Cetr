"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth/dal";
import {
  issueCertificateSchema,
  revokeCertificateSchema,
} from "@/lib/validation/certificate";
import { issueCertificate, revokeCertificate } from "@/lib/certificates/service";

export interface IssueCertificateActionState {
  error?: string;
  fieldErrors?: Record<string, string>;
}

export async function issueCertificateAction(
  _prevState: IssueCertificateActionState,
  formData: FormData
): Promise<IssueCertificateActionState> {
  const admin = await requireAdmin();

  const parsed = issueCertificateSchema.safeParse({
    recipientFullName: formData.get("recipientFullName"),
    recipientEmail: formData.get("recipientEmail"),
    recipientPhone: formData.get("recipientPhone") || undefined,
    title: formData.get("title"),
    programName: formData.get("programName"),
    description: formData.get("description") || undefined,
    issueDate: formData.get("issueDate"),
    completionDate: formData.get("completionDate") || undefined,
    templateId: formData.get("templateId"),
  });

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0];
      if (typeof key === "string" && !fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }
    return { error: "Please fix the highlighted fields.", fieldErrors };
  }

  let certificateId: string;
  try {
    const certificate = await issueCertificate(parsed.data, admin.id);
    certificateId = certificate.certificateId;
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : "Failed to issue certificate.",
    };
  }

  revalidatePath("/admin/dashboard");
  revalidatePath("/admin/certificates");
  redirect(`/admin/certificates/${certificateId}`);
}

export interface RevokeCertificateActionState {
  error?: string;
}

export async function revokeCertificateAction(
  _prevState: RevokeCertificateActionState,
  formData: FormData
): Promise<RevokeCertificateActionState> {
  const admin = await requireAdmin();

  const parsed = revokeCertificateSchema.safeParse({
    certificateId: formData.get("certificateId"),
    reason: formData.get("reason"),
  });

  if (!parsed.success) {
    return { error: "A revocation reason is required." };
  }

  try {
    await revokeCertificate(parsed.data.certificateId, parsed.data.reason, admin.id);
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : "Failed to revoke certificate.",
    };
  }

  revalidatePath("/admin/dashboard");
  revalidatePath("/admin/certificates");
  revalidatePath(`/admin/certificates/${parsed.data.certificateId}`);
  return {};
}
