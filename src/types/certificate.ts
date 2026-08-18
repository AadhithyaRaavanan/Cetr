export type CertificateStatus = "ISSUED" | "REVOKED";

/** Full detail shown to admins. Never sent to the public verify page. */
export interface CertificateDTO {
  id: string;
  certificateId: string;
  status: CertificateStatus;
  title: string;
  programName: string;
  description: string | null;
  issueDate: Date;
  completionDate: Date | null;
  recipientName: string;
  recipientEmail: string;
  templateSlug: string;
  organizationName: string;
  verificationUrl: string;
  revokedAt: Date | null;
  revokedReason: string | null;
  issuedByAdminName: string;
  createdAt: Date;
}

/** Minimal, public-safe shape for /verify/[certificateId]. */
export interface PublicVerificationDTO {
  certificateId: string;
  status: CertificateStatus;
  recipientName: string;
  title: string;
  programName: string;
  organizationName: string;
  issueDate: Date;
}

/** Data needed to render a certificate template (admin preview + Puppeteer print). */
export interface CertificateRenderData {
  certificateId: string;
  recipientName: string;
  programName: string;
  title: string;
  description: string | null;
  issueDate: Date;
  completionDate: Date | null;
  organizationName: string;
  logoUrl: string | null;
  sealUrl: string | null;
  titleText: string;
  signerName: string;
  signerTitle: string;
  verificationUrl: string;
  templateComponentKey: string;
}
