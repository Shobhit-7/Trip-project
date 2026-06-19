import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <p className="font-display text-6xl font-semibold text-rust-500">404</p>
      <h1 className="mt-2 font-display text-2xl font-semibold text-ink-500">Page not found</h1>
      <p className="mt-2 text-sm text-ink-300">The page you&apos;re looking for doesn&apos;t exist.</p>
      <Link href="/" className="btn-primary mt-6 text-xs">Back to home</Link>
    </main>
  );
}
