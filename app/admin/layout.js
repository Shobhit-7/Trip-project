import AdminHeader from "@/components/AdminHeader";
import { requireAdmin } from "@/lib/supabase-server";

export const metadata = { title: "Admin · Nomichi Trip Desk" };

export default async function AdminLayout({ children }) {
  const { user, redirect } = await requireAdmin();
  if (redirect) {
    return null;
  }

  return (
    <div className="min-h-screen bg-cream-100">
      <AdminHeader user={user} />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">{children}</main>
    </div>
  );
}
