"use server";

import { redirect } from "next/navigation";
import { getCurrentAdmin } from "@/lib/auth/dal";
import { destroySession } from "@/lib/auth/session";
import { logAudit } from "@/lib/audit";

export async function logoutAction(): Promise<void> {
  const admin = await getCurrentAdmin();
  await destroySession();
  if (admin) {
    await logAudit({
      adminId: admin.id,
      action: "ADMIN_LOGOUT",
      entityType: "Admin",
      entityId: admin.id,
    });
  }
  redirect("/admin/login");
}
