import Link from "next/link";
import { notFound } from "next/navigation";
import { getCertificateForAdmin } from "@/lib/certificates/service";
import { RevokeCertificateDialog } from "./RevokeCertificateDialog";

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs uppercase tracking-wide text-cream/40">{label}</p>
      <p className="mt-1 text-sm text-cream">{value}</p>
    </div>
  );
}

export default async function CertificateDetailPage({
  params,
}: PageProps<"/admin/certificates/[certificateId]">) {
  const { certificateId } = await params;
  const certificate = await getCertificateForAdmin(certificateId);

  if (!certificate) {
    notFound();
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs uppercase tracking-wide text-cream/40">
            Certificate
          </p>
          <h1 className="text-2xl font-semibold text-cream">
            {certificate.certificateId}
          </h1>
        </div>
        <span
          className={`rounded-full px-3 py-1 text-xs font-medium ${
            certificate.status === "REVOKED"
              ? "bg-danger/15 text-danger"
              : "bg-lime/15 text-lime"
          }`}
        >
          {certificate.status === "REVOKED" ? "Revoked" : "Issued"}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-6 rounded-2xl border border-white/10 bg-navy-soft p-6">
        <Field label="Recipient" value={certificate.recipientName} />
        <Field label="Recipient Email" value={certificate.recipientEmail} />
        <Field label="Certificate Title" value={certificate.title} />
        <Field label="Program" value={certificate.programName} />
        <Field
          label="Issue Date"
          value={new Date(certificate.issueDate).toLocaleDateString()}
        />
        <Field
          label="Completion Date"
          value={
            certificate.completionDate
              ? new Date(certificate.completionDate).toLocaleDateString()
              : "—"
          }
        />
        <Field label="Organization" value={certificate.organizationName} />
        <Field label="Issued By" value={certificate.issuedByAdminName} />
        {certificate.description && (
          <div className="col-span-2">
            <Field label="Description" value={certificate.description} />
          </div>
        )}
        {certificate.status === "REVOKED" && (
          <div className="col-span-2">
            <Field
              label="Revoked"
              value={`${
                certificate.revokedAt
                  ? new Date(certificate.revokedAt).toLocaleString()
                  : ""
              } — ${certificate.revokedReason ?? ""}`}
            />
          </div>
        )}
        <div className="col-span-2">
          <Field label="Verification URL" value={certificate.verificationUrl} />
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <a
          href={`/api/certificates/${certificate.certificateId}/pdf`}
          className="rounded-full bg-blue px-4 py-2 text-sm font-medium text-white hover:bg-blue-deep"
        >
          Download Certificate PDF
        </a>
        <Link
          href={certificate.verificationUrl.replace(
            /^https?:\/\/[^/]+/,
            ""
          )}
          target="_blank"
          className="rounded-full border border-white/15 px-4 py-2 text-sm font-medium text-cream hover:bg-white/5"
        >
          View Public Verification Page
        </Link>
        {certificate.status === "ISSUED" && (
          <RevokeCertificateDialog certificateId={certificate.certificateId} />
        )}
      </div>
    </div>
  );
}
