import Link from "next/link";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-8 bg-navy px-4 text-center">
      <div className="space-y-3">
        <h1 className="text-3xl font-semibold text-cream">
          E-Certificate Verification Platform
        </h1>
        <p className="mx-auto max-w-md text-sm text-cream/60">
          Issue, manage, and verify digital certificates with unique IDs and
          QR codes.
        </p>
      </div>
      <div className="flex gap-3">
        <Link
          href="/verify"
          className="rounded-full bg-blue px-6 py-2.5 text-sm font-medium text-white transition hover:bg-blue-deep"
        >
          Verify a Certificate
        </Link>
        <Link
          href="/admin/login"
          className="rounded-full border border-white/15 px-6 py-2.5 text-sm font-medium text-cream transition hover:bg-white/5"
        >
          Admin Sign In
        </Link>
      </div>
    </main>
  );
}
