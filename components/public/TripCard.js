import { formatCurrency, formatDate } from "@/lib/constants";

export default function TripCard({ trip }) {
  const seatsLeft = Number(trip.total_seats ?? 0);
  const lowSeats = seatsLeft > 0 && seatsLeft <= 4;

  return (
    <article className="card group flex flex-col overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-hover">
      <div className="relative h-40 overflow-hidden bg-olive-100">
        <div
          className="absolute inset-0 bg-gradient-to-br from-olive-300 via-olive-500 to-ink-500 transition-transform duration-500 group-hover:scale-105"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 30%, rgba(255,254,0,0.18) 0, transparent 40%), radial-gradient(circle at 80% 70%, rgba(213,93,39,0.25) 0, transparent 45%)"
          }}
          aria-hidden="true"
        />
        <span className="absolute left-4 top-4 badge bg-cream-50/95 text-ink-600 shadow-card">
          {trip.destination}
        </span>
        {seatsLeft > 0 && (
          <span
            className={`absolute right-4 top-4 badge shadow-card ${
              lowSeats ? "bg-rust-500 text-white" : "bg-ink-500/90 text-cream-100"
            }`}
          >
            {seatsLeft} seats left
          </span>
        )}
        <div className="absolute bottom-4 left-4 right-4">
          <h3 className="font-display text-2xl font-semibold text-cream-100 drop-shadow-sm">
            {trip.name}
          </h3>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-4 p-5">
        <div className="flex items-center justify-between text-sm">
          <span className="text-ink-400">
            {formatDate(trip.start_date)} — {formatDate(trip.end_date)}
          </span>
        </div>

        <p className="line-clamp-3 text-sm leading-relaxed text-ink-400">
          {trip.description}
        </p>

        <div className="mt-auto flex items-end justify-between border-t border-ink-100 pt-4">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-ink-300">
              Per person · incl. GST
            </p>
            <p className="font-display text-2xl font-semibold text-rust-500">
              {formatCurrency(trip.price)}
            </p>
          </div>
          <button
            type="button"
            className="btn-primary text-xs"
            data-trip-select={trip.id}
          >
            Enquire
          </button>
        </div>
      </div>
    </article>
  );
}
