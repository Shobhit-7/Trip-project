"use client";

import { useState } from "react";
import { TRIP_STATUSES, formatCurrency, formatDate } from "@/lib/constants";

const EMPTY = {
  name: "",
  destination: "",
  start_date: "",
  end_date: "",
  price: "",
  total_seats: "",
  status: "DRAFT",
  description: ""
};

function statusBadgeClass(status) {
  if (status === "OPEN") return "bg-olive-100 text-olive-700";
  if (status === "CLOSED") return "bg-ink-100 text-ink-600";
  return "bg-sand-100 text-sand-700";
}

export default function TripsManager({ trips }) {
  const [list, setList] = useState(trips);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(null);

  function openCreate() {
    setEditing({ ...EMPTY });
    setError("");
  }

  function openEdit(trip) {
    setEditing({
      ...trip,
      start_date: trip.start_date || "",
      end_date: trip.end_date || "",
      price: trip.price ?? "",
      total_seats: trip.total_seats ?? ""
    });
    setError("");
  }

  function closeEditor() {
    setEditing(null);
    setError("");
  }

  async function saveTrip(e) {
    e.preventDefault();
    if (saving) return;

    const isNew = !editing.id;
    const payload = {
      name: editing.name.trim(),
      destination: editing.destination.trim(),
      start_date: editing.start_date || null,
      end_date: editing.end_date || null,
      price: Number(editing.price) || 0,
      total_seats: Number(editing.total_seats) || 0,
      status: editing.status,
      description: (editing.description || "").trim()
    };

    if (!payload.name || !payload.destination) {
      setError("Name and destination are required.");
      return;
    }
    if (payload.start_date && payload.end_date && new Date(payload.end_date) < new Date(payload.start_date)) {
      setError("End date cannot be before start date.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const url = isNew ? "/api/trips" : `/api/trips/${editing.id}`;
      const method = isNew ? "POST" : "PATCH";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "Could not save trip");

      setList((prev) =>
        isNew ? [{ ...json.trip }, ...prev] : prev.map((t) => (t.id === json.trip.id ? { ...json.trip } : t))
      );
      setEditing(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function deleteTrip(trip) {
    setSaving(true);
    setError("");
    try {
      const res = await fetch(`/api/trips/${trip.id}`, { method: "DELETE" });
      if (!res.ok) {
        const json = await res.json().catch(() => ({}));
        throw new Error(json.error || "Could not delete trip");
      }
      setList((prev) => prev.filter((t) => t.id !== trip.id));
      setConfirmDelete(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  function onField(e) {
    const { name, value } = e.target;
    setEditing((prev) => ({ ...prev, [name]: value }));
  }

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-rust-500">Catalogue</p>
          <h1 className="font-display text-3xl font-semibold text-ink-500 sm:text-4xl">Trips</h1>
          <p className="mt-1 text-sm text-ink-300">
            {list.length} {list.length === 1 ? "trip" : "trips"} · open trips appear on the public site
          </p>
        </div>
        <button type="button" onClick={openCreate} className="btn-primary text-xs">+ New trip</button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      )}

      <div className="card overflow-hidden">
        {list.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <p className="font-display text-lg text-ink-500">No trips yet</p>
            <p className="mt-1 text-sm text-ink-300">Create your first trip to start receiving enquiries.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-sm">
              <thead>
                <tr className="border-b border-ink-100 bg-cream-50 text-left">
                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-ink-300">Name</th>
                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-ink-300">Destination</th>
                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-ink-300">Dates</th>
                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-ink-300">Price</th>
                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-ink-300">Seats</th>
                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-ink-300">Status</th>
                  <th className="px-5 py-3 text-right"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-100">
                {list.map((trip) => (
                  <tr key={trip.id} className="group transition-colors hover:bg-cream-50">
                    <td className="px-5 py-3 font-medium text-ink-500">{trip.name}</td>
                    <td className="px-5 py-3 text-ink-400">{trip.destination}</td>
                    <td className="px-5 py-3 text-ink-400">{formatDate(trip.start_date)} — {formatDate(trip.end_date)}</td>
                    <td className="px-5 py-3 text-ink-500">{formatCurrency(trip.price)}</td>
                    <td className="px-5 py-3 text-ink-400">{trip.total_seats}</td>
                    <td className="px-5 py-3">
                      <span className={`badge ${statusBadgeClass(trip.status)}`}>{trip.status}</span>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex justify-end gap-2">
                        <button type="button" onClick={() => openEdit(trip)} className="rounded-full px-3 py-1 text-xs font-medium text-rust-500 transition-colors hover:bg-rust-50">
                          Edit
                        </button>
                        <button type="button" onClick={() => setConfirmDelete(trip)} className="rounded-full px-3 py-1 text-xs font-medium text-red-600 transition-colors hover:bg-red-50">
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {editing && (
        <div
          className="fixed inset-0 z-40 flex items-end justify-center bg-ink-500/40 px-4 py-6 backdrop-blur-sm sm:items-center"
          role="dialog"
          aria-modal="true"
          onClick={(e) => { if (e.target === e.currentTarget) closeEditor(); }}
        >
          <div className="card animate-scale-in max-h-[90vh] w-full max-w-lg overflow-y-auto p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-xl font-semibold text-ink-500">{editing.id ? "Edit trip" : "New trip"}</h2>
              <button type="button" onClick={closeEditor} className="rounded-full p-1 text-ink-300 hover:bg-cream-200 hover:text-ink-500" aria-label="Close">
                <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                  <path d="M6.3 6.3a1 1 0 011.4 0L10 8.6l2.3-2.3a1 1 0 111.4 1.4L11.4 10l2.3 2.3a1 1 0 11-1.4 1.4L10 11.4l-2.3 2.3a1 1 0 11-1.4-1.4L8.6 10 6.3 7.7a1 1 0 010-1.4z" />
                </svg>
              </button>
            </div>

            <form onSubmit={saveTrip} className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="label">Name</label>
                <input name="name" value={editing.name} onChange={onField} className="input" required maxLength={160} placeholder="Goa Beach Escape" />
              </div>
              <div className="sm:col-span-2">
                <label className="label">Destination</label>
                <input name="destination" value={editing.destination} onChange={onField} className="input" required maxLength={160} placeholder="Goa, India" />
              </div>
              <div>
                <label className="label">Start date</label>
                <input name="start_date" type="date" value={editing.start_date} onChange={onField} className="input" />
              </div>
              <div>
                <label className="label">End date</label>
                <input name="end_date" type="date" value={editing.end_date} onChange={onField} className="input" />
              </div>
              <div>
                <label className="label">Price (incl. GST)</label>
                <input name="price" type="number" min="0" step="1" value={editing.price} onChange={onField} className="input" placeholder="18900" />
              </div>
              <div>
                <label className="label">Total seats</label>
                <input name="total_seats" type="number" min="0" step="1" value={editing.total_seats} onChange={onField} className="input" placeholder="18" />
              </div>
              <div className="sm:col-span-2">
                <label className="label">Status</label>
                <select name="status" value={editing.status} onChange={onField} className="input">
                  {TRIP_STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
                <p className="mt-1 text-xs text-ink-300">Only OPEN trips are shown on the public website.</p>
              </div>
              <div className="sm:col-span-2">
                <label className="label">Description</label>
                <textarea name="description" rows={4} maxLength={2000} value={editing.description} onChange={onField} className="input resize-none" placeholder="Highlight the itinerary, inclusions, and vibe…" />
              </div>

              <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
                <button type="button" onClick={closeEditor} className="btn-ghost text-xs">Cancel</button>
                <button type="submit" disabled={saving} className="btn-primary text-xs">
                  {saving ? "Saving…" : editing.id ? "Save changes" : "Create trip"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {confirmDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink-500/50 px-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={(e) => { if (e.target === e.currentTarget) setConfirmDelete(null); }}
        >
          <div className="card animate-scale-in w-full max-w-sm p-6 text-center">
            <h3 className="font-display text-lg font-semibold text-ink-500">Delete this trip?</h3>
            <p className="mt-2 text-sm text-ink-400">
              &ldquo;{confirmDelete.name}&rdquo; will be removed. Any leads linked to it will remain in your pipeline.
            </p>
            <div className="mt-5 flex justify-center gap-2">
              <button type="button" onClick={() => setConfirmDelete(null)} className="btn-ghost text-xs" disabled={saving}>Keep</button>
              <button type="button" onClick={() => deleteTrip(confirmDelete)} className="btn-danger text-xs" disabled={saving}>
                {saving ? "Deleting…" : "Delete trip"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
