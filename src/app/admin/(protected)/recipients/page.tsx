import { listRecipients } from "@/lib/recipients";

export default async function RecipientsPage() {
  const recipients = await listRecipients();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-cream">Recipients</h1>
        <p className="mt-1 text-sm text-cream/50">{recipients.length} total</p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-white/10 bg-navy-soft">
        {recipients.length === 0 ? (
          <p className="px-5 py-10 text-center text-sm text-cream/50">
            No recipients yet. They&apos;re created automatically when you
            issue a certificate.
          </p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 text-xs uppercase tracking-wide text-cream/40">
                <th className="px-5 py-3 font-medium">Name</th>
                <th className="px-5 py-3 font-medium">Email</th>
                <th className="px-5 py-3 font-medium">Phone</th>
                <th className="px-5 py-3 font-medium">Certificates</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {recipients.map((r) => (
                <tr key={r.id} className="hover:bg-white/[0.03]">
                  <td className="px-5 py-3 font-medium text-cream">
                    {r.fullName}
                  </td>
                  <td className="px-5 py-3 text-cream/70">{r.email}</td>
                  <td className="px-5 py-3 text-cream/70">{r.phone ?? "—"}</td>
                  <td className="px-5 py-3 text-cream/70">
                    {r.certificateCount}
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
