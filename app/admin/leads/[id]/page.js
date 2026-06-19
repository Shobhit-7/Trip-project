import Link from "next/link";
import { notFound } from "next/navigation";

import LeadDetailClient from "@/components/LeadDetailClient";
import { createServerClientFromCookies } from "@/lib/supabase-server";

export const metadata = { title: "Lead · Nomichi Trip Desk" };
export const dynamic = "force-dynamic";

async function getLead(id) {
  const supabase = createServerClientFromCookies();
  const { data: lead, error } = await supabase
    .from("leads")
    .select(
      "id, name, phone, email, group_type, preferred_month, expectations, status, owner_id, created_at, trip_id, trips(id, name, destination, start_date, end_date, price, total_seats, status)"
    )
    .eq("id", id)
    .maybeSingle();

  if (error) {
    console.error("lead detail error:", error.message);
    return null;
  }
  if (!lead) return null;

  const { data: notes, error: noteErr } = await supabase
    .from("lead_notes")
    .select("id, note, created_at")
    .eq("lead_id", id)
    .order("created_at", { ascending: false });

  if (noteErr) console.error("lead notes error:", noteErr.message);

  return { lead, notes: notes || [] };
}

export default async function LeadDetailPage({ params }) {
  const supabase = createServerClientFromCookies();
  const { data: { user } } = await supabase.auth.getUser();

  const result = await getLead(params.id);
  if (!result) notFound();

  const { lead, notes } = result;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/admin/leads" className="text-sm font-medium text-ink-400 transition-colors hover:text-rust-500">
          ← Back to leads
        </Link>
      </div>
      <LeadDetailClient lead={lead} notes={notes} currentUserId={user?.id} />
    </div>
  );
}
