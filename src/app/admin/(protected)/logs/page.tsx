import { prisma } from "@/lib/db/prisma";

const RESULT_STYLES: Record<string, string> = {
  VALID: "bg-lime/15 text-lime",
  REVOKED: "bg-danger/15 text-danger",
  NOT_FOUND: "bg-white/10 text-cream/50",
};

export default async function VerificationLogsPage() {
  const logs = await prisma.certificateVerificationLog.findMany({
    orderBy: { verifiedAt: "desc" },
    take: 50,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-cream">
          Verification Logs
        </h1>
        <p className="mt-1 text-sm text-cream/50">
          Most recent public verification attempts.
        </p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-white/10 bg-navy-soft">
        {logs.length === 0 ? (
          <p className="px-5 py-10 text-center text-sm text-cream/50">
            No verification attempts yet.
          </p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 text-xs uppercase tracking-wide text-cream/40">
                <th className="px-5 py-3 font-medium">Certificate ID</th>
                <th className="px-5 py-3 font-medium">Result</th>
                <th className="px-5 py-3 font-medium">Verified At</th>
                <th className="px-5 py-3 font-medium">User Agent</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-white/[0.03]">
                  <td className="px-5 py-3 font-medium text-cream">
                    {log.lookupId}
                  </td>
                  <td className="px-5 py-3">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-medium ${RESULT_STYLES[log.result]}`}
                    >
                      {log.result}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-cream/70">
                    {log.verifiedAt.toLocaleString()}
                  </td>
                  <td className="max-w-xs truncate px-5 py-3 text-cream/50">
                    {log.userAgent ?? "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
