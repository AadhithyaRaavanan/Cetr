import Link from "next/link";
import { headers } from "next/headers";
import { verifyCertificatePublic } from "@/lib/certificates/verification";
import { isRateLimited } from "@/lib/rate-limit";

const RATE_LIMIT = { max: 20, windowMs: 60_000 };

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between border-b border-white/10 py-3 text-sm last:border-0">
      <span className="text-cream/50">{label}</span>
      <span className="font-medium text-cream">{value}</span>
    </div>
  );
}

export default async function VerifyCertificatePage({
  params,
  searchParams,
}: PageProps<"/verify/[certificateId]">) {
  const { certificateId } = await params;
  const { t } = await searchParams;
  const token = typeof t === "string" ? t : undefined;

  const headersList = await headers();
  const ipAddress =
    headersList.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null;
  const userAgent = headersList.get("user-agent");

  const limited = ipAddress
    ? isRateLimited(ipAddress, RATE_LIMIT.max, RATE_LIMIT.windowMs)
    : false;

  const result = limited
    ? null
    : await verifyCertificatePublic(certificateId, {
        token,
        ipAddress,
        userAgent,
      });

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-navy px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-navy-soft p-8 shadow-xl">
        {limited ? (
          <div className="text-center">
            <p className="text-lg font-semibold text-cream">
              Too many requests
            </p>
            <p className="mt-2 text-sm text-cream/50">
              Please wait a moment before trying again.
            </p>
          </div>
        ) : !result ? (
          <div className="text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white/5 text-2xl">
              ✕
            </div>
            <p className="mt-4 text-lg font-semibold text-cream">
              Certificate Not Found
            </p>
            <p className="mt-2 text-sm text-cream/50">
              No certificate matches “{certificateId}”. Double-check the ID
              and try again.
            </p>
          </div>
        ) : result.status === "REVOKED" ? (
          <div>
            <div className="text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-danger/15 text-2xl text-danger">
                ✕
              </div>
              <p className="mt-4 text-lg font-semibold text-danger">
                Certificate Revoked
              </p>
            </div>
            <div className="mt-6">
              <InfoRow label="Certificate ID" value={result.certificateId} />
              <InfoRow label="Recipient" value={result.recipientName} />
              <InfoRow label="Certificate" value={result.title} />
              <InfoRow label="Program" value={result.programName} />
              <InfoRow label="Organization" value={result.organizationName} />
            </div>
          </div>
        ) : (
          <div>
            <div className="text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-lime/20 text-2xl text-lime">
                ✓
              </div>
              <p className="mt-4 text-lg font-semibold text-lime">
                Certificate Verified
              </p>
            </div>
            <div className="mt-6">
              <InfoRow label="Certificate ID" value={result.certificateId} />
              <InfoRow label="Recipient" value={result.recipientName} />
              <InfoRow label="Certificate" value={result.title} />
              <InfoRow label="Program" value={result.programName} />
              <InfoRow label="Organization" value={result.organizationName} />
              <InfoRow
                label="Issue Date"
                value={new Date(result.issueDate).toLocaleDateString("en-US", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              />
              <InfoRow label="Status" value="Valid" />
            </div>
          </div>
        )}

        <Link
          href="/verify"
          className="mt-6 block text-center text-xs font-medium text-cream/40 hover:text-cream/70"
        >
          Verify another certificate
        </Link>
      </div>
    </main>
  );
}
