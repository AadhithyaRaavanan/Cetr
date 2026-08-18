"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db/prisma";
import { createSession, verifyPassword } from "@/lib/auth/session";
import { loginSchema } from "@/lib/validation/auth";
import { logAudit } from "@/lib/audit";

export interface LoginActionState {
  error?: string;
}

export async function loginAction(
  _prevState: LoginActionState,
  formData: FormData
): Promise<LoginActionState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: "Enter a valid email and password." };
  }

  const { email, password } = parsed.data;

  const admin = await prisma.admin.findUnique({ where: { email } });
  if (!admin || !admin.isActive) {
    return { error: "Invalid email or password." };
  }

  const isValid = await verifyPassword(admin.passwordHash, password);
  if (!isValid) {
    return { error: "Invalid email or password." };
  }

  const headersList = await headers();
  const userAgent = headersList.get("user-agent");
  const ipAddress =
    headersList.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null;

  await createSession(admin.id, { userAgent, ipAddress });
  await logAudit({
    adminId: admin.id,
    action: "ADMIN_LOGIN",
    entityType: "Admin",
    entityId: admin.id,
    ipAddress,
  });

  redirect("/admin/dashboard");
}
