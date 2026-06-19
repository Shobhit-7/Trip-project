import EnquiryForm from "@/components/public/EnquiryForm";
import TripGrid from "@/components/public/TripGrid";
import { createAnonServerClient } from "@/lib/supabase-server";

export const revalidate = 60;

async function getOpenTrips() {
  const supabase = createAnonServerClient();
  const { data, error } = await supabase
    .from("trips")
    .select("*")
    .eq("status", "OPEN")
    .order("start_date", { ascending: true });

  if (error) {
    console.error("home: failed to load open trips", error.message);
    return [];
  }
  return data || [];
}

export default async function HomePage() {
  const trips = await getOpenTrips();
  const count = trips.length;

  return (
    <main>
      <section className="relative overflow-hidden border-b border-ink-100">
        <div className="absolute inset-0 bg-gradient-to-br from-olive-500 via-ink-500 to-ink-600" aria-hidden="true" />
        <div
          className="absolute inset-0 opacity-40"
          style={{
            backgroundImage:
              "radial-gradient(circle at 15% 20%, rgba(213,93,39,0.45) 0, transparent 35%), radial-gradient(circle at 85% 80%, rgba(255,254,0,0.18) 0, transparent 40%)"
          }}
          aria-hidden="true"
        />

        <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-20 sm:px-6 sm:pb-20 sm:pt-24">
          <span className="badge bg-nomyellow-200 text-ink-500">Nomichi · Handcrafted journeys</span>
          <h1 className="mt-4 max-w-3xl font-display text-4xl font-semibold leading-tight text-cream-100 sm:text-5xl lg:text-6xl text-balance">
            Small-group trips, big-deal memories.
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-cream-200 sm:text-lg">
            Pick an open journey that sparks something, drop your details, and we&apos;ll take it from there.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-rust-500">Open trips</p>
            <h2 className="mt-1 font-display text-3xl font-semibold text-ink-500 sm:text-4xl">
              Where are you headed next?
            </h2>
          </div>
          <p className="hidden text-sm text-ink-300 sm:block">
            {count} {count === 1 ? "journey" : "journeys"} open for booking
          </p>
        </div>

        <div className="animate-fade-up">
          <TripGrid trips={trips} />
        </div>
      </section>

      <section className="border-t border-ink-100 bg-cream-50">
        <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 sm:py-24">
          <div className="mb-8 text-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-rust-500">Plan your trip</p>
            <h2 className="mt-1 font-display text-3xl font-semibold text-ink-500 sm:text-4xl">Tell us about you</h2>
            <p className="mx-auto mt-3 max-w-md text-sm text-ink-400">
              Share a few details and our team will craft a personal plan and reach out.
            </p>
          </div>

          <EnquiryForm trips={trips} />
        </div>
      </section>

      <footer className="border-t border-ink-100 bg-cream-100">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 py-8 sm:flex-row sm:items-center sm:px-6">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-rust-500 text-xs font-bold text-white">N</span>
            <span className="font-display font-semibold text-ink-500">Nomichi</span>
          </div>
          <p className="text-xs text-ink-300">
            © {new Date().getFullYear()} Nomichi. Crafted with care for travellers.
          </p>
        </div>
      </footer>
    </main>
  );
}
