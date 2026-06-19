import TripsManager from "@/components/TripsManager";
import { createServerClientFromCookies } from "@/lib/supabase-server";

export const metadata = { title: "Trips · Nomichi Trip Desk" };
export const dynamic = "force-dynamic";

async function getTrips() {
  const supabase = createServerClientFromCookies();
  const { data, error } = await supabase
    .from("trips")
    .select("*")
    .order("start_date", { ascending: true });

  if (error) {
    console.error("trips list error:", error.message);
    return [];
  }
  return data || [];
}

export default async function TripsPage() {
  const trips = await getTrips();
  return <TripsManager trips={trips} />;
}
