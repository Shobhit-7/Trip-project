"use client";

import { useState } from "react";
import StatusBadge from "@/components/StatusBadge";
import { LEAD_STATUSES, formatDateTime } from "@/lib/constants";

function Spinner() {
  return (
    <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.4 0 0 5.4 0 12h4z" />
    </svg>
  );
}

export default function LeadDetailClient({ lead, notes, currentUserId }) {
  const [status, setStatus] = useState(lead.status);
  const [ownerId, setOwnerId] = useState(lead.owner_id || "");
  const [statusSaving, setStatusSaving] = useState(false);
  const [ownerSaving, setOwnerSaving] = useState(false);
  const [statusError, setStatusError] = useState("");
  const [ownerError, setOwnerError] = useState("");

  const [noteText, setNoteText] = useState("");
  const [noteSaving, setNoteSaving] = useState(false);
  const [noteError, setNoteError] = useState("");
  const [noteList, setNoteList] = useState(notes);

  const [aiLoading, setAiLoading] = useState(false);
  const [aiMessage, setAiMessage] = useState("");
  const [aiError, setAiError] = useState("");
  const [aiFallback, setAiFallback] = useState(false);

  async function onStatusChange(e) {
    const next = e.target.value;
    setStatus(next);
    setStatusSaving(true);
    setStatusError("");
    try {
      const res = await fetch(`/api/leads/${lead.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: next })
      });
      if (!res.ok) {
        const json = await res.json().catch(() => ({}));
        throw new Error(json.error || "Update failed");
      }
    } catch (err) {
      setStatusError(err.message);
      setStatus(lead.status);
    } finally {
      setStatusSaving(false);
    }
  }

  async function onOwnerToggle() {
    const nextAssigned = !!ownerId;
    const newOwnerId = nextAssigned ? null : currentUserId;
    setOwnerId(newOwnerId || "");
    setOwnerSaving(true);
    setOwnerError("");
    try {
      const res = await fetch(`/api/leads/${lead.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ owner_id: newOwnerId })
      });
      if (!res.ok) {
        const json = await res.json().catch(() => ({}));
        throw new Error(json.error || "Update failed");
      }
    } catch (err) {
      setOwnerError(err.message);
      setOwnerId(lead.owner_id || "");
    } finally {
      setOwnerSaving(false);
    }
  }

  async function onAddNote(e) {
    e.preventDefault();
    if (!noteText.trim() || noteSaving) return;
    setNoteSaving(true);
    setNoteError("");
    try {
      const res = await fetch(`/api/leads/${lead.id}/notes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ note: noteText })
      });
      if (!res.ok) {
        const json = await res.json().catch(() => ({}));
        throw new Error(json.error || "Could not add note");
      }
      const { note } = await res.json();
      setNoteList((prev) => [note, ...prev]);
      setNoteText("");
    } catch (err) {
      setNoteError(err.message);
    } finally {
      setNoteSaving(false);
    }
  }

  async function onGenerateIntro() {
    if (aiLoading) return;
    setAiLoading(true);
    setAiError("");
    setAiMessage("");
    setAiFallback(false);
    try {
      const res = await fetch(`/api/leads/${lead.id}/whatsapp-intro`, { method: "POST" });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "Could not generate message");
      setAiMessage(json.message);
      setAiFallback(!!json.fallback);
    } catch (err) {
      setAiError(err.message);
    } finally {
      setAiLoading(false);
    }
  }

  async function copyIntro() {
    if (!aiMessage) return;
    try {
      await navigator.clipboard.writeText(aiMessage);
    } catch {
      // Clipboard may be blocked; silently ignore.
    }
  }

  const isAssigned = !!ownerId;

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="lg:col-span-2 space-y-6">
        <div className="card p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h2 className="font-display text-2xl font-semibold text-ink-500">{lead.name}</h2>
              <p className="mt-1 text-sm text-ink-300">Lead received {formatDateTime(lead.created_at)}</p>
            </div>
            <StatusBadge status={status} />
          </div>

          <dl className="mt-6 grid gap-4 sm:grid-cols-2">
            <div>
              <dt className="label">Phone</dt>
              <dd className="text-sm text-ink-500">
                <a href={`tel:${lead.phone}`} className="hover:text-rust-500">{lead.phone}</a>
              </dd>
            </div>
            <div>
              <dt className="label">Email</dt>
              <dd className="text-sm text-ink-500 break-all">
                <a href={`mailto:${lead.email}`} className="hover:text-rust-500">{lead.email}</a>
              </dd>
            </div>
            <div>
              <dt className="label">Trip</dt>
              <dd className="text-sm text-ink-500">
                {lead.trips?.name || "—"}
                <p className="text-xs text-ink-300">{lead.trips?.destination}</p>
              </dd>
            </div>
            <div>
              <dt className="label">Group type</dt>
              <dd className="text-sm text-ink-500">{lead.group_type}</dd>
            </div>
            <div>
              <dt className="label">Preferred month</dt>
              <dd className="text-sm text-ink-500">{lead.preferred_month || "—"}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="label">Expectations</dt>
              <dd className="rounded-xl bg-cream-50 p-4 text-sm leading-relaxed text-ink-500">
                {lead.expectations || "No expectations shared."}
              </dd>
            </div>
          </dl>
        </div>

        <div className="card p-6">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h3 className="font-display text-lg font-semibold text-ink-500">Call notes</h3>
              <p className="text-xs text-ink-300">Log every conversation. Visible to the whole team.</p>
            </div>
            <span className="text-xs text-ink-300">{noteList.length} {noteList.length === 1 ? "note" : "notes"}</span>
          </div>

          <form onSubmit={onAddNote} className="space-y-3">
            <textarea
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              rows={3}
              maxLength={5000}
              className="input resize-none"
              placeholder="What did you discuss?"
            />
            {noteError && <p className="text-sm text-red-600">{noteError}</p>}
            <div className="flex justify-end">
              <button type="submit" disabled={noteSaving || !noteText.trim()} className="btn-primary text-xs">
                {noteSaving ? "Adding…" : "Add note"}
              </button>
            </div>
          </form>

          {noteList.length === 0 ? (
            <p className="mt-6 pb-2 text-center text-sm text-ink-300">No notes yet. Add the first one above.</p>
          ) : (
            <ol className="mt-6 space-y-3">
              {noteList.map((note) => (
                <li key={note.id} className="rounded-xl border border-ink-100 bg-cream-50 p-4">
                  <p className="whitespace-pre-wrap text-sm leading-relaxed text-ink-500">{note.note}</p>
                  <p className="mt-2 text-xs text-ink-300">{formatDateTime(note.created_at)}</p>
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>

      <aside className="space-y-4">
        <div className="card p-5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-300">Lead status</h3>
          <div className="mt-2 relative">
            <select value={status} onChange={onStatusChange} disabled={statusSaving} className="input appearance-none pr-9">
              {LEAD_STATUSES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            {statusSaving && (
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-300"><Spinner /></span>
            )}
          </div>
          {statusError && <p className="mt-2 text-sm text-red-600">{statusError}</p>}
        </div>

        <div className="card p-5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-300">Owner</h3>
          {ownerSaving ? (
            <div className="mt-2 flex items-center gap-2 text-sm text-ink-300"><Spinner /> Updating…</div>
          ) : isAssigned ? (
            <div className="mt-2">
              <p className="text-sm text-ink-500">Owned by <span className="font-medium">you</span></p>
              <button type="button" onClick={onOwnerToggle} className="btn-ghost mt-2 text-xs">Unassign</button>
            </div>
          ) : (
            <div className="mt-2">
              <p className="text-sm text-ink-400">Unassigned</p>
              <button type="button" onClick={onOwnerToggle} className="btn-primary mt-2 text-xs">Assign to me</button>
            </div>
          )}
          {ownerError && <p className="mt-2 text-sm text-red-600">{ownerError}</p>}
        </div>

        <div className="card p-5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-300">AI assistant</h3>
          <p className="mt-1 text-sm text-ink-400">Generate a warm WhatsApp intro for this lead.</p>
          <button type="button" onClick={onGenerateIntro} disabled={aiLoading} className="btn-primary mt-3 w-full text-xs">
            {aiLoading ? (<span className="flex items-center gap-2"><Spinner /> Generating…</span>) : "Generate WhatsApp intro"}
          </button>

          {aiError && <p className="mt-3 text-sm text-red-600">{aiError}</p>}

          {aiMessage && (
            <div className="mt-4 animate-fade-in">
              {aiFallback && <p className="mb-2 text-xs text-ink-300">Using a template (AI key not configured).</p>}
              <div className="rounded-xl border border-olive-200 bg-olive-50 p-4">
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-ink-500">{aiMessage}</p>
              </div>
              <button type="button" onClick={copyIntro} className="btn-ghost mt-3 w-full text-xs">Copy to clipboard</button>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
