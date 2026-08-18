import { VerifyForm } from "./VerifyForm";

export default function VerifyPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-navy px-4">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-navy-soft p-8 text-center shadow-xl">
        <h1 className="text-xl font-semibold text-cream">
          Verify a Certificate
        </h1>
        <p className="mt-1 text-sm text-cream/50">
          Enter the Certificate ID printed on the certificate to check its
          validity.
        </p>
        <VerifyForm />
      </div>
    </main>
  );
}
