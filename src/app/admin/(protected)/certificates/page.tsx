import Link from "next/link";
import { listCertificates } from "@/lib/certificates/service";

function StatusBadge({ status }: { status: "ISSUED" | "REVOKED" }) {
  return status === "REVOKED" ? (
    <span className="rounded-full bg-danger/15 px-2.5 py-1 text-xs font-medium text-danger">
      Revoked
    </span>
  ) : (
    <span className="rounded-full bg-lime/15 px-2.5 py-1 text-xs font-medium text-lime">
      Issued
    </span>
  );
}

export default async function CertificatesPage({
  searchParams,
}: PageProps<"/admin/certificates">) {
  const sp = await searchParams;
  const search = typeof sp.search === "string" ? sp.search : undefined;
  const status =
    sp.status === "ISSUED" || sp.status === "REVOKED" ? sp.status : undefined;
  const page = sp.page ? Number(sp.page) : 1;

  const { items, total, totalPages } = await listCertificates({
    search,
    status,
    page,
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-cream">Certificates</h1>
          <p className="mt-1 text-sm text-cream/50">{total} total</p>
        </div>
        <div className="flex gap-3">
          <Link
            href="/admin/certificates/bulk"
            className="rounded-full border border-white/15 px-4 py-2 text-sm font-medium text-cream hover:bg-white/5"
          >
            Bulk Issue
          </Link>
          <Link
            href="/admin/certificates/new"
            className="rounded-full bg-blue px-4 py-2 text-sm font-medium text-white hover:bg-blue-deep"
          >
            Issue Certificate
          </Link>
        </div>
      </div>

      <form
        method="GET"
        className="flex flex-wrap items-center gap-3 rounded-2xl border border-white/10 bg-navy-soft p-4"
      >
        <input
          type="text"
          name="search"
          defaultValue={search}
          placeholder="Search by recipient name or certificate ID"
          className="min-w-64 flex-1 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-cream outline-none placeholder:text-cream/30 focus:border-blue"
        />
        <select
          name="status"
          defaultValue={status ?? ""}
          className="rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-cream outline-none focus:border-blue"
        >
          <option value="" className="bg-navy">
            All statuses
          </option>
          <option value="ISSUED" className="bg-navy">
            Issued
          </option>
          <option value="REVOKED" className="bg-navy">
            Revoked
          </option>
        </select>
        <button
          type="submit"
          className="rounded-full border border-white/15 px-4 py-2 text-sm font-medium text-cream hover:bg-white/5"
        >
          Filter
        </button>
      </form>

      <div className="overflow-hidden rounded-2xl border border-white/10 bg-navy-soft">
        {items.length === 0 ? (
          <p className="px-5 py-10 text-center text-sm text-cream/50">
            No certificates match your filters.
          </p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 text-xs uppercase tracking-wide text-cream/40">
                <th className="px-5 py-3 font-medium">Certificate ID</th>
                <th className="px-5 py-3 font-medium">Recipient</th>
                <th className="px-5 py-3 font-medium">Program</th>
                <th className="px-5 py-3 font-medium">Issue Date</th>
                <th className="px-5 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {items.map((cert) => (
                <tr key={cert.id} className="hover:bg-white/[0.03]">
                  <td className="px-5 py-3">
                    <Link
                      href={`/admin/certificates/${cert.certificateId}`}
                      className="font-medium text-blue hover:text-blue-bright"
                    >
                      {cert.certificateId}
                    </Link>
                  </td>
                  <td className="px-5 py-3 text-cream">{cert.recipientName}</td>
                  <td className="px-5 py-3 text-cream/70">{cert.programName}</td>
                  <td className="px-5 py-3 text-cream/70">
                    {new Date(cert.issueDate).toLocaleDateString()}
                  </td>
                  <td className="px-5 py-3">
                    <StatusBadge status={cert.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex justify-center gap-2 text-sm text-cream/60">
          Page {page} of {totalPages}
        </div>
      )}
    </div>
  );
}
