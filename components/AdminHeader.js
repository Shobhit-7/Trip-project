import { signOut } from "@/lib/actions";

export default function AdminHeader({ user }) {
  const email = user?.email || "Admin";
  const initials = email.charAt(0).toUpperCase();
  return (
    <header className="sticky top-0 z-30 border-b border-ink-100 bg-cream-100/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <a href="/admin" className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-rust-500 text-sm font-bold text-white">
            N
          </span>
          <span className="font-display text-lg font-semibold text-ink-500">
            Nomichi <span className="text-rust-500">Desk</span>
          </span>
        </a>
        <div className="flex items-center gap-4">
          <nav className="hidden items-center gap-1 sm:flex">
            <a
              href="/admin"
              className="rounded-full px-3 py-1.5 text-sm font-medium text-ink-400 transition-colors hover:bg-cream-200 hover:text-ink-500"
            >
              Dashboard
            </a>
            <a
              href="/admin/leads"
              className="rounded-full px-3 py-1.5 text-sm font-medium text-ink-400 transition-colors hover:bg-cream-200 hover:text-ink-500"
            >
              Leads
            </a>
            <a
              href="/admin/trips"
              className="rounded-full px-3 py-1.5 text-sm font-medium text-ink-400 transition-colors hover:bg-cream-200 hover:text-ink-500"
            >
              Trips
            </a>
          </nav>
          <form action={signOut}>
            <button
              type="submit"
              className="flex items-center gap-2 rounded-full border border-ink-200 bg-cream-50 px-2.5 py-1.5 text-xs font-medium text-ink-500 transition-colors hover:bg-cream-200"
              title={`Signed in as ${email}`}
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-olive-500 text-[10px] font-bold text-cream-100">
                {initials}
              </span>
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
