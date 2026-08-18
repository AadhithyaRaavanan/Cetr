import { requireAdmin } from "@/lib/auth/dal";
import { logoutAction } from "@/app/admin/actions";

export default async function SettingsPage() {
  const admin = await requireAdmin();

  return (
    <div className="max-w-lg space-y-6">
      <h1 className="text-2xl font-semibold text-cream">Settings</h1>

      <div className="rounded-2xl border border-white/10 bg-navy-soft p-6">
        <p className="text-xs uppercase tracking-wide text-cream/40">
          Signed in as
        </p>
        <p className="mt-1 text-sm font-medium text-cream">{admin.name}</p>
        <p className="text-sm text-cream/60">{admin.email}</p>
        <p className="mt-1 text-xs text-cream/40">Role: {admin.role}</p>

        <form action={logoutAction} className="mt-4">
          <button
            type="submit"
            className="rounded-full border border-white/15 px-4 py-2 text-sm font-medium text-cream hover:bg-white/5"
          >
            Sign out
          </button>
        </form>
      </div>
    </div>
  );
}
