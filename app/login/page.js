import Link from "next/link";
import LoginForm from "@/components/LoginForm";

export const metadata = { title: "Sign in · Nomichi Trip Desk" };

export default async function LoginPage({ searchParams }) {
  const redirectParam = typeof searchParams?.redirect === "string" ? searchParams.redirect : null;
  const safeRedirect = redirectParam && redirectParam.startsWith("/admin") ? redirectParam : "/admin";

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-12">
      <div className="absolute inset-0 bg-gradient-to-br from-ink-500 via-olive-500 to-ink-600" aria-hidden="true" />
      <div
        className="absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            "radial-gradient(circle at 20% 25%, rgba(213,93,39,0.5) 0, transparent 40%), radial-gradient(circle at 80% 75%, rgba(255,254,0,0.15) 0, transparent 45%)"
        }}
        aria-hidden="true"
      />

      <div className="relative w-full max-w-sm">
        <div className="mb-6 text-center">
          <Link href="/" className="inline-flex items-center gap-2">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-rust-500 text-lg font-bold text-white shadow-card">N</span>
            <span className="font-display text-2xl font-semibold text-cream-100">Nomichi</span>
          </Link>
          <p className="mt-2 text-sm text-cream-200">Sign in to the Trip Desk</p>
        </div>

        <LoginForm redirectPath={safeRedirect} />

        <p className="mt-4 text-center text-xs text-cream-200/70">
          <Link href="/" className="underline-offset-2 hover:underline">← Back to the website</Link>
        </p>
      </div>
    </main>
  );
}
