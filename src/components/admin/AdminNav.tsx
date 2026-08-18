"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { logoutAction } from "@/app/admin/actions";
import type { CurrentAdmin } from "@/lib/auth/dal";

const NAV_ITEMS = [
  { href: "/admin/dashboard", label: "Dashboard" },
  { href: "/admin/certificates", label: "Certificates" },
  { href: "/admin/recipients", label: "Recipients" },
  { href: "/admin/templates", label: "Templates" },
  { href: "/admin/logs", label: "Verification Logs" },
  { href: "/admin/settings", label: "Settings" },
] as const;

export function AdminNav({ admin }: { admin: CurrentAdmin }) {
  const pathname = usePathname();

  return (
    <aside className="flex h-screen w-60 shrink-0 flex-col border-r border-white/10 bg-navy-soft">
      <div className="border-b border-white/10 px-5 py-4">
        <p className="text-sm font-semibold text-cream">E-Certificate</p>
        <p className="text-xs text-cream/50">Admin console</p>
      </div>
      <nav className="flex-1 space-y-1 px-3 py-4">
        {NAV_ITEMS.map((item) => {
          const isActive =
            pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`block rounded-full px-3 py-2 text-sm font-medium transition ${
                isActive
                  ? "bg-blue text-white"
                  : "text-cream/70 hover:bg-white/5 hover:text-cream"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-white/10 px-5 py-4">
        <p className="truncate text-sm font-medium text-cream">
          {admin.name}
        </p>
        <p className="truncate text-xs text-cream/50">{admin.email}</p>
        <form action={logoutAction} className="mt-3">
          <button
            type="submit"
            className="text-xs font-medium text-cream/50 hover:text-cream"
          >
            Sign out
          </button>
        </form>
      </div>
    </aside>
  );
}
