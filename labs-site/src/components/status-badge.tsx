import type { FieldStatus } from "@/lib/labs-data/types";

const statusClasses: Record<FieldStatus, string> = {
  new: "bg-[rgba(14,116,144,0.12)] text-[var(--color-accent)]",
  updated: "bg-[rgba(199,107,49,0.14)] text-[var(--color-warm)]",
  deprecated: "bg-[rgba(163,33,33,0.14)] text-[rgb(163,33,33)]",
  stable: "bg-[rgba(34,110,74,0.14)] text-[rgb(34,110,74)]",
};

export function StatusBadge({ status }: { status: FieldStatus }) {
  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] ${statusClasses[status]}`}
    >
      {status}
    </span>
  );
}
