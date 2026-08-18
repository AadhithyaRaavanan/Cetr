import { redirect } from "next/navigation";
import { getCurrentAdmin } from "@/lib/auth/dal";
import { LoginForm } from "./LoginForm";

export default async function AdminLoginPage() {
  const admin = await getCurrentAdmin();
  if (admin) {
    redirect("/admin/dashboard");
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-navy px-4">
      <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-navy-soft p-8 shadow-xl">
        <h1 className="text-xl font-semibold text-cream">Admin sign in</h1>
        <p className="mt-1 text-sm text-cream/50">
          E-Certificate Management Platform
        </p>
        <LoginForm />
      </div>
    </div>
  );
}
