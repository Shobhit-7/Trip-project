import TripCard from "./TripCard";

export default function TripGrid({ trips }) {
  if (!trips || trips.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-ink-200 bg-cream-50 px-6 py-16 text-center">
        <p className="font-display text-xl text-ink-500">No open trips right now.</p>
        <p className="mt-2 text-sm text-ink-300">
          New Nomichi journeys are on the way. Drop your details below and we&apos;ll reach out.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {trips.map((trip) => (
        <TripCard key={trip.id} trip={trip} />
      ))}
    </div>
  );
}
