import { STATUS_STYLES } from "@/lib/constants";

export default function StatusBadge({ status }) {
  const styles = STATUS_STYLES[status] || "bg-ink-100 text-ink-600";
  return <span className={`badge ${styles}`}>{status}</span>;
}
