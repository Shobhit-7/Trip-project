"use client";

import { useState } from "react";
import { LEAD_STATUSES } from "@/lib/constants";

export default function LeadsFilters({ trips, initialQ, initialTrip, initialStatus, initialOwner }) {
  const [q, setQ] = useState(initialQ || "");
  const [trip, setTrip] = useState(initialTrip || "");
  const [status, setStatus] = useState(initialStatus || "");
  const [owner, setOwner] = useState(initialOwner || "");

  function submit() {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (trip) params.set("trip", trip);
    if (status) params.set("status", status);
    if (owner) params.set("owner", owner);
    window.location.search = params.toString();
  }

  function reset() {
    setQ("");
    setTrip("");
    setStatus("");
    setOwner("");
    window.location.search = "";
  }

  const hasFilters = q || trip || status || owner;

  return (
    <div className="card p-4 sm:p-5">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <label htmlFor="filter-q" className="label">Search</label>
          <div className="relative">
            <input
              id="filter-q"
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") submit(); }}
              placeholder="Search by name, phone, or email…"
              className="input pl-9"
            />
            <svg className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-300" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path fillRule="evenodd" d="M9 3a6 6 0 105.3 8.8l3 3a1 1 0 001.4-1.4l-3-3A6 6 0 009 3zm-4 6a4 4 0 118 0 4 4 0 01-8 0z" clipRule="evenodd" />
            </svg>
          </div>
        </div>

        <div className="lg:col-span-3">
          <label htmlFor="filter-trip" className="label">Trip</label>
          <select id="filter-trip" value={trip} onChange={(e) => setTrip(e.target.value)} className="input">
            <option value="">All trips</option>
            {trips.map((t) => (
              <option key={t.id} value={t.id}>{t.name}</option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-2">
          <label htmlFor="filter-status" className="label">Status</label>
          <select id="filter-status" value={status} onChange={(e) => setStatus(e.target.value)} className="input">
            <option value="">All</option>
            {LEAD_STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-2">
          <label htmlFor="filter-owner" className="label">Owner</label>
          <select id="filter-owner" value={owner} onChange={(e) => setOwner(e.target.value)} className="input">
            <option value="">All</option>
            <option value="unassigned">Unassigned</option>
            <option value="assigned">Assigned</option>
          </select>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-end gap-2">
        {hasFilters ? (
          <button type="button" onClick={reset} className="btn-ghost text-xs">Clear</button>
        ) : null}
        <button type="button" onClick={submit} className="btn-primary text-xs">Apply</button>
      </div>
    </div>
  );
}
