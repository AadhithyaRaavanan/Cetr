import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { getSessionAdmin } from "@/lib/auth/session";

export interface CurrentAdmin {
  id: string;
  email: string;
  name: string;
  role: "SUPER_ADMIN" | "ADMIN";
}

export const getCurrentAdmin = cache(async (): Promise<CurrentAdmin | null> => {
  const admin = await getSessionAdmin();
  if (!admin) return null;
  return {
    id: admin.id,
    email: admin.email,
    name: admin.name,
    role: admin.role,
  };
});

export async function requireAdmin(): Promise<CurrentAdmin> {
  const admin = await getCurrentAdmin();
  if (!admin) {
    redirect("/admin/login");
  }
  return admin;
}
