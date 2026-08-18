import { z } from "zod";

export const issueCertificateSchema = z.object({
  recipientFullName: z.string().trim().min(1, "Full name is required"),
  recipientEmail: z.string().trim().email("Enter a valid email"),
  recipientPhone: z
    .string()
    .trim()
    .optional()
    .transform((v) => (v ? v : undefined)),
  title: z.string().trim().min(1, "Certificate title is required"),
  programName: z.string().trim().min(1, "Program name is required"),
  description: z
    .string()
    .trim()
    .optional()
    .transform((v) => (v ? v : undefined)),
  issueDate: z.coerce.date(),
  completionDate: z.coerce.date().optional(),
  templateId: z.string().trim().min(1, "Template is required"),
});

export type IssueCertificateInput = z.infer<typeof issueCertificateSchema>;

export const revokeCertificateSchema = z.object({
  certificateId: z.string().trim().min(1),
  reason: z.string().trim().min(1, "A revocation reason is required"),
});

export const csvRowSchema = z.object({
  fullName: z.string().trim().min(1, "Full name is required"),
  email: z.string().trim().email("Enter a valid email"),
  programName: z.string().trim().min(1, "Program name is required"),
  issueDate: z.coerce.date({ error: "Invalid issue date" }),
});

export type CsvRowInput = z.infer<typeof csvRowSchema>;
