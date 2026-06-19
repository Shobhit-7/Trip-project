import Link from "next/link";
import StatusBadge from "@/components/StatusBadge";
import { LEAD_STATUSES } from "@/lib/constants";
import { createServerClientFromCookies } from "@/lib/supabase-server";

export const metadata = { title: "Dashboard · Nomichi Trip Desk" };
export const dynamic = "force-dynamic";

async function getDashboardData() {
  const supabase = createServerClientFromCookies();

  const [leadsRes, statusRes, tripLeadsRes] = await Promise.all([
    supabase.from("leads").select("id", { count: "exact", head: true }),
    supabase.from("leads").select("status"),
    supabase.from("leads").select("trip_id, trips(id, name, destination)")
  ]);

  const totalLeads = leadsRes.count || 0;

  const byStatus = LEAD_STATUSES.map((status) => ({
    status,
    count: (statusRes.data || []).filter((l) => l.status === status).length
  }));

  const perTripMap = new Map();
  for (const row of tripLeadsRes.data || []) {
    const trip = row.trips;
    if (!trip) continue;
    const current = perTripMap.get(trip.id) || {
      trip_id: trip.id,
      trip_name: trip.name,
      destination: trip.destination,
      count: 0
    };
    current.count += 1;
    perTripMap.set(trip.id, current);
  }
  const perTrip = [...perTripMap.values()].sort((a, b) => b.count - a.count);

  return { totalLeads, byStatus, perTrip };
}

export default async function DashboardPage() {
  const { totalLeads, byStatus, perTrip } = await getDashboardData();
  const activeStatuses = byStatus.filter((b) => b.count > 0);
  const maxStatusCount = Math.max(1, ...byStatus.map((b) => b.count));
  const maxTripCount = Math.max(1, ...perTrip.map((t) => t.count));

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-rust-500">Overview</p>
          <h1 className="font-display text-3xl font-semibold text-ink-500 sm:text-4xl">Dashboard</h1>
        </div>
        <div className="flex gap-2">
          <Link href="/admin/leads" className="btn-ghost text-xs">View leads</Link>
          <Link href="/admin/trips" className="btn-primary text-xs">Manage trips</Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="card animate-fade-up p-6">
          <p className="text-xs font-semibold uppercase tracking-widest text-ink-300">Total leads</p>
          <p className="mt-2 font-display text-5xl font-semibold text-ink-500">{totalLeads}</p>
          <p className="mt-2 text-sm text-ink-300">All-time enquiries across every trip</p>
        </div>

        <div className="card animate-fade-up p-6 sm:col-span-2">
          <p className="text-xs font-semibold uppercase tracking-widest text-ink-300">Leads by status</p>
          {activeStatuses.length === 0 ? (
            <p className="mt-4 text-sm text-ink-300">No leads yet.</p>
          ) : (
            <ul className="mt-4 space-y-2.5">
              {byStatus.map((row) => (
                <li key={row.status} className="flex items-center gap-3">
                  <span className="w-28 shrink-0">
                    <StatusBadge status={row.status} />
                  </span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-cream-200">
                    <div
                      className="h-full rounded-full bg-rust-400 transition-all"
                      style={{ width: `${(row.count / maxStatusCount) * 100}%` }}
                    />
                  </div>
                  <span className="w-8 text-right text-sm font-semibold text-ink-500">{row.count}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="card p-6">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-ink-300">Leads per trip</p>
            <h2 className="font-display text-xl font-semibold text-ink-500">Where interest is concentrated</h2>
          </div>
          <Link href="/admin/leads" className="text-xs font-semibold text-rust-500 hover:underline">
            See all leads →
          </Link>
        </div>

        {perTrip.length === 0 ? (
          <p className="py-8 text-center text-sm text-ink-300">No leads linked to trips yet.</p>
        ) : (
          <ul className="divide-y divide-ink-100">
            {perTrip.map((row) => (
              <li key={row.trip_id} className="flex items-center gap-4 py-3">
                <div className="min-w-0 flex-1">
                  <Link href="/admin/trips" className="truncate font-medium text-ink-500 hover:text-rust-500">
                    {row.trip_name}
                  </Link>
                  <p className="truncate text-xs text-ink-300">{row.destination}</p>
                </div>
                <div className="hidden w-40 sm:block">
                  <div className="h-2 overflow-hidden rounded-full bg-cream-200">
                    <div
                      className="h-full rounded-full bg-olive-400"
                      style={{ width: `${(row.count / maxTripCount) * 100}%` }}
                    />
                  </div>
                </div>
                <span className="w-8 text-right font-display text-lg font-semibold text-ink-500">{row.count}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
