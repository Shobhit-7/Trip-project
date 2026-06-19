export const LEAD_STATUSES = [
  "NEW",
  "CONTACTED",
  "QUALIFIED",
  "VIBE_CHECK",
  "SENT",
  "CONFIRMED",
  "NOT_A_FIT"
];

export const TRIP_STATUSES = ["OPEN", "CLOSED", "DRAFT"];

export const GROUP_TYPES = ["Solo", "Couple", "Friends", "Family"];

export const STATUS_STYLES = {
  NEW: "bg-rust-100 text-rust-700",
  CONTACTED: "bg-sand-100 text-sand-700",
  QUALIFIED: "bg-olive-100 text-olive-700",
  VIBE_CHECK: "bg-cream-200 text-olive-600",
  SENT: "bg-ink-100 text-ink-600",
  CONFIRMED: "bg-olive-100 text-olive-700",
  NOT_A_FIT: "bg-red-100 text-red-700"
};

export function formatDate(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
}

export function formatDateTime(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

export function formatCurrency(value) {
  const num = Number(value ?? 0);
  return num.toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  });
}

export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || "").trim());
}

export function isValidPhone(phone) {
  const digits = String(phone || "").replace(/[\s-()+]/g, "");
  return /^[6-9]\d{9}$/.test(digits) && digits.length === 10;
}
