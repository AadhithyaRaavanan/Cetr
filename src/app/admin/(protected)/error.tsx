"use client";

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-danger/30 bg-navy-soft p-10 text-center">
      <p className="text-sm font-semibold text-danger">Something went wrong</p>
      <p className="max-w-md text-sm text-cream/50">
        {error.message || "An unexpected error occurred."}
      </p>
      <button
        type="button"
        onClick={reset}
        className="rounded-full border border-white/15 px-4 py-2 text-sm font-medium text-cream hover:bg-white/5"
      >
        Try again
      </button>
    </div>
  );
}
