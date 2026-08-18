import Link from "next/link";
import { getDashboardStats, getRecentActivity } from "@/lib/dashboard";

const ACTION_LABELS: Record<string, string> = {
  CERTIFICATE_ISSUED: "issued a certificate",
  CERTIFICATE_REVOKED: "revoked a certificate",
  CERTIFICATE_DOWNLOADED: "downloaded a certificate",
  BULK_ISSUE_COMPLETED: "completed a bulk issue batch",
  ADMIN_LOGIN: "signed in",
  ADMIN_LOGOUT: "signed out",
};

export default async function AdminDashboardPage() {
  const [stats, activity] = await Promise.all([
    getDashboardStats(),
    getRecentActivity(),
  ]);

  const cards = [
    { label: "Total Certificates", value: stats.totalCertificates },
    { label: "Certificates Issued", value: stats.issuedCertificates },
    { label: "Valid Certificates", value: stats.validCertificates, accent: "text-lime" },
    { label: "Revoked Certificates", value: stats.revokedCertificates, accent: "text-danger" },
    { label: "Total Recipients", value: stats.totalRecipients },
  ];

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-cream">Dashboard</h1>
          <p className="mt-1 text-sm text-cream/50">
            Overview of certificate activity
          </p>
        </div>
        <Link
          href="/admin/certificates/new"
          className="rounded-full bg-blue px-4 py-2 text-sm font-medium text-white hover:bg-blue-deep"
        >
          Issue Certificate
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {cards.map((card) => (
          <div
            key={card.label}
            className="rounded-2xl border border-white/10 bg-navy-soft p-5"
          >
            <p className="text-sm text-cream/50">{card.label}</p>
            <p className={`mt-2 text-3xl font-semibold ${card.accent ?? "text-cream"}`}>
              {card.value}
            </p>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-white/10 bg-navy-soft">
        <div className="border-b border-white/10 px-5 py-4">
          <h2 className="text-sm font-semibold text-cream">Recent Activity</h2>
        </div>
        {activity.length === 0 ? (
          <p className="px-5 py-8 text-center text-sm text-cream/50">
            No activity yet. Issue your first certificate to get started.
          </p>
        ) : (
          <ul className="divide-y divide-white/5">
            {activity.map((item) => (
              <li
                key={item.id}
                className="flex items-center justify-between px-5 py-3 text-sm"
              >
                <span className="text-cream/80">
                  <span className="font-medium text-cream">
                    {item.adminName ?? "System"}
                  </span>{" "}
                  {ACTION_LABELS[item.action] ?? item.action.toLowerCase()}
                </span>
                <span className="text-xs text-cream/40">
                  {item.createdAt.toLocaleString()}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
