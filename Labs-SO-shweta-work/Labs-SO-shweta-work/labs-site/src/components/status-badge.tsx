import type { FieldStatus } from "@/lib/labs-data/types";

const statusClasses: Record<FieldStatus, string> = {
  new: "bg-[var(--color-info-soft)] text-[var(--color-info)]",
  updated: "bg-[var(--color-warning-soft)] text-[var(--color-warning)]",
  deprecated: "bg-[var(--color-danger-soft)] text-[var(--color-danger)]",
  stable: "bg-[var(--color-success-soft)] text-[var(--color-success)]",
};

export function StatusBadge({ status }: { status: FieldStatus }) {
  return (
    <span
      className={`px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] ${statusClasses[status]}`}
    >
      {status}
    </span>
  );
}
