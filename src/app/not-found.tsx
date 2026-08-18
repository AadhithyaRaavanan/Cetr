import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-navy px-4 text-center">
      <p className="text-sm font-semibold text-cream/50">404</p>
      <h1 className="text-xl font-semibold text-cream">Page not found</h1>
      <Link
        href="/"
        className="mt-2 rounded-full bg-blue px-5 py-2 text-sm font-medium text-white hover:bg-blue-deep"
      >
        Go home
      </Link>
    </main>
  );
}
