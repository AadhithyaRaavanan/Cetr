"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

export function VerifyForm() {
  const router = useRouter();
  const [certificateId, setCertificateId] = useState("");

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const trimmed = certificateId.trim();
    if (!trimmed) return;
    router.push(`/verify/${encodeURIComponent(trimmed)}`);
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 space-y-4">
      <input
        value={certificateId}
        onChange={(e) => setCertificateId(e.target.value)}
        placeholder="EG-CERT-2026-000001"
        required
        className="w-full rounded-lg border border-white/15 bg-white/5 px-4 py-2.5 text-center text-sm text-cream outline-none placeholder:text-cream/30 focus:border-blue"
      />
      <button
        type="submit"
        className="w-full rounded-full bg-blue px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-deep"
      >
        Verify
      </button>
    </form>
  );
}
