import { formatDocValue } from "@/lib/labs-data/format";
import type { DocsField } from "@/lib/labs-data/types";
import { StatusBadge } from "@/components/status-badge";

export function FieldsTable({
  fields,
  emptyLabel = "No fields documented.",
}: {
  fields: DocsField[];
  emptyLabel?: string;
}) {
  return (
    <div className="overflow-hidden rounded-[18px] border border-[var(--color-line)]">
      <div className="grid grid-cols-[160px_220px_120px_110px_1fr] gap-3 bg-[var(--color-panel-strong)] px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--color-muted)]">
        <div>Field</div>
        <div>Path</div>
        <div>Type</div>
        <div>Status</div>
        <div>Description</div>
      </div>
      <div className="divide-y divide-[var(--color-line)]">
        {fields.length > 0 ? (
          fields.map((field) => (
            <div
              key={`${field.path}-${field.name}`}
              className="grid grid-cols-[160px_220px_120px_110px_1fr] gap-3 px-4 py-4 text-sm"
            >
              <div className="min-w-0">
                <div className="font-mono font-medium">{field.name}</div>
                <div className="mt-1 text-xs text-[var(--color-soft)]">
                  required: {field.required ? "true" : "false"}
                </div>
              </div>
              <div className="font-mono text-xs leading-6 text-[var(--color-soft)]">
                {field.path}
              </div>
              <div className="text-[var(--color-soft)]">{field.type}</div>
              <div>
                <StatusBadge status={field.status} />
              </div>
              <div className="space-y-2">
                <p className="leading-6 text-[var(--color-soft)]">{field.description}</p>
                <div className="flex flex-wrap gap-2 text-xs">
                  <span className="rounded-full border border-[var(--color-line)] px-3 py-1">
                    default: {formatDocValue(field.default)}
                  </span>
                  <span className="rounded-full border border-[var(--color-line)] px-3 py-1">
                    introduced: {field.introducedIn}
                  </span>
                  {field.allowedValues.length > 0 ? (
                    <span className="rounded-full border border-[var(--color-line)] px-3 py-1">
                      {field.allowedValues.length} allowed values
                    </span>
                  ) : null}
                </div>
                <div className="text-xs leading-6 text-[var(--color-soft)]">
                  <span className="font-semibold text-[var(--color-ink)]">Example:</span>{" "}
                  {formatDocValue(field.example)}
                </div>
                <div className="text-xs leading-6 text-[var(--color-soft)]">
                  <span className="font-semibold text-[var(--color-ink)]">Notes:</span> {field.notes}
                </div>
                {field.changeNote ? (
                  <div className="text-xs leading-6 text-[var(--color-soft)]">
                    <span className="font-semibold text-[var(--color-ink)]">Change note:</span>{" "}
                    {field.changeNote}
                  </div>
                ) : null}
                {field.allowedValues.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {field.allowedValues.map((value, index) => (
                      <span
                        key={`${field.path}-allowed-${index}`}
                        className="rounded-full bg-white px-3 py-1 text-xs text-[var(--color-soft)]"
                      >
                        {formatDocValue(value.value)}
                        {value.label ? ` · ${value.label}` : ""}
                      </span>
                    ))}
                  </div>
                ) : null}
              </div>
            </div>
          ))
        ) : (
          <div className="px-4 py-4 text-sm text-[var(--color-soft)]">{emptyLabel}</div>
        )}
      </div>
    </div>
  );
}
