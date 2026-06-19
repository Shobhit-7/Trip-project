"use client";

import { useEffect, useState } from "react";
import { formatCurrency, formatDate, isValidEmail, isValidPhone } from "@/lib/constants";

const GROUP_TYPES = ["Solo", "Couple", "Friends", "Family"];

export default function EnquiryForm({ trips }) {
  const [fields, setFields] = useState({
    name: "",
    phone: "",
    email: "",
    trip_id: "",
    group_type: "Solo",
    preferred_month: "",
    expectations: ""
  });
  const [state, setState] = useState("idle"); // idle | loading | success | error
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState({});

  // Pre-select trip when an "Enquire" button (.btn[data-trip-select]) is clicked.
  useEffect(() => {
    function onClick(e) {
      const btn = e.target.closest("[data-trip-select]");
      if (!btn) return;
      const id = btn.getAttribute("data-trip-select");
      const el = document.getElementById("enquiry");
      if (el) el.scrollIntoView({ behavior: "smooth" });
      setFields((f) => ({ ...f, trip_id: id }));
    }
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  function update(e) {
    const { name, value } = e.target;
    setFields((f) => ({ ...f, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  }

  function validate() {
    const next = {};
    if (!fields.name.trim() || fields.name.trim().length < 2) next.name = "Enter your full name.";
    if (!isValidPhone(fields.phone)) next.phone = "Enter a valid 10-digit mobile number.";
    if (!isValidEmail(fields.email)) next.email = "Enter a valid email address.";
    if (!fields.trip_id) next.trip_id = "Please choose a trip.";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (state === "loading") return;
    setMessage("");
    if (!validate()) {
      setState("error");
      return;
    }

    setState("loading");
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(fields)
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setState("error");
        setMessage(json?.error || "We couldn't submit your enquiry. Please try again.");
        return;
      }
      setState("success");
      setMessage(json?.message || "Thanks! Our team will reach out to you within 24 hours.");
      setFields({
        name: "",
        phone: "",
        email: "",
        trip_id: "",
        group_type: "Solo",
        preferred_month: "",
        expectations: ""
      });
    } catch (err) {
      setState("error");
      setMessage("Network error. Please check your connection and try again.");
    }
  }

  if (state === "success") {
    return (
      <div className="card animate-scale-in p-8 text-center" role="status">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-olive-100">
          <svg className="h-6 w-6 text-olive-600" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path fillRule="evenodd" d="M16.7 5.3a1 1 0 010 1.4l-7.5 7.5a1 1 0 01-1.4 0L3.3 9.7a1 1 0 011.4-1.4l3.3 3.3 6.8-6.8a1 1 0 011.9 0z" clipRule="evenodd" />
          </svg>
        </div>
        <h3 className="mt-4 font-display text-2xl font-semibold text-ink-500">Enquiry received</h3>
        <p className="mx-auto mt-2 max-w-sm text-sm text-ink-400">{message}</p>
        <button type="button" onClick={() => setState("idle")} className="btn-ghost mt-5">
          Submit another enquiry
        </button>
      </div>
    );
  }

  return (
    <div className="relative">
      <div className="pointer-events-none absolute -left-6 -top-6 hidden h-24 w-24 rounded-full bg-rust-200/40 blur-2xl lg:block" />
      <div className="pointer-events-none absolute -bottom-8 -right-8 hidden h-32 w-32 rounded-full bg-olive-200/30 blur-3xl lg:block" />

      <form id="enquiry" onSubmit={handleSubmit} className="card p-6 sm:p-8 scroll-mt-24">
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="name" className="label">Full name</label>
            <input
              id="name" name="name" type="text" required maxLength={120} autoComplete="name"
              value={fields.name} onChange={update}
              className={`input ${errors.name ? "border-red-400 focus:border-red-400 focus:ring-red-200" : ""}`}
              placeholder="e.g. Rahul Sharma"
            />
            {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name}</p>}
          </div>

          <div>
            <label htmlFor="phone" className="label">Phone number</label>
            <input
              id="phone" name="phone" type="tel" required inputMode="numeric" autoComplete="tel"
              value={fields.phone} onChange={update}
              className={`input ${errors.phone ? "border-red-400 focus:border-red-400 focus:ring-red-200" : ""}`}
              placeholder="10-digit mobile number"
            />
            {errors.phone && <p className="mt-1 text-xs text-red-600">{errors.phone}</p>}
          </div>

          <div>
            <label htmlFor="email" className="label">Email</label>
            <input
              id="email" name="email" type="email" required autoComplete="email"
              value={fields.email} onChange={update}
              className={`input ${errors.email ? "border-red-400 focus:border-red-400 focus:ring-red-200" : ""}`}
              placeholder="you@example.com"
            />
            {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="trip_id" className="label">Interested trip</label>
            <select
              id="trip_id" name="trip_id" required value={fields.trip_id} onChange={update}
              className={`input ${errors.trip_id ? "border-red-400 focus:border-red-400 focus:ring-red-200" : ""}`}
            >
              <option value="" disabled>— Select a trip —</option>
              {trips.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} — {t.destination} · {formatDate(t.start_date)} · {formatCurrency(t.price)}
                </option>
              ))}
            </select>
            {errors.trip_id && <p className="mt-1 text-xs text-red-600">{errors.trip_id}</p>}
          </div>

          <div>
            <label htmlFor="group_type" className="label">Group type</label>
            <select
              id="group_type" name="group_type" required value={fields.group_type} onChange={update}
              className="input"
            >
              {GROUP_TYPES.map((g) => (
                <option key={g} value={g}>{g}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="preferred_month" className="label">Preferred month</label>
            <input
              id="preferred_month" name="preferred_month" type="text" maxLength={40}
              value={fields.preferred_month} onChange={update}
              className="input"
              placeholder="e.g. July 2026"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="expectations" className="label">Expectations</label>
            <textarea
              id="expectations" name="expectations" rows={4} maxLength={2000}
              value={fields.expectations} onChange={update}
              className="input resize-none"
              placeholder="Tell us what you're hoping for from this trip…"
            />
          </div>
        </div>

        {state === "error" && message && (
          <div className="animate-fade-in mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
            {message}
          </div>
        )}

        <div className="mt-6 flex justify-end">
          <button type="submit" disabled={state === "loading"} className="btn-primary w-full sm:w-auto">
            {state === "loading" ? "Sending…" : "Send my enquiry"}
          </button>
        </div>
      </form>
    </div>
  );
}
