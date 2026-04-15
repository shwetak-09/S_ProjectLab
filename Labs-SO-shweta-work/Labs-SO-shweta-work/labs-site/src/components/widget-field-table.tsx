import { formatDocValue } from "@/lib/labs-data/format";
import type { WidgetRegistryField } from "@/lib/widget-registry/types";

export function WidgetFieldTable({
  fields,
  emptyLabel = "No keys documented yet.",
}: {
  fields: WidgetRegistryField[];
  emptyLabel?: string;
}) {
  return (
    <div className="overflow-hidden border border-[var(--color-line)] bg-[var(--color-panel)]">
      <div className="grid grid-cols-[minmax(200px,1fr)_140px_1fr_120px] gap-3 border-b border-[var(--color-line)] bg-[var(--color-panel-muted)] px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--color-muted)]">
        <div>Path</div>
        <div>Type</div>
        <div>Examples</div>
        <div>Seen In Saves</div>
      </div>
      <div className="divide-y divide-[var(--color-line)]">
        {fields.length > 0 ? (
          fields.map((field) => (
            <div
              key={field.path}
              className="grid grid-cols-[minmax(200px,1fr)_140px_1fr_120px] gap-3 px-4 py-4 text-sm"
            >
              <div className="min-w-0">
                <div className="font-mono font-medium text-[var(--color-primary-900)] break-words">{field.path}</div>
                <div className="mt-1 text-xs text-[var(--color-soft)]">
                  {field.source === "parameters" ? "Parameters" : "Top level"}
                </div>
              </div>
              <div className="text-[var(--color-soft)]">{field.types.join(" | ")}</div>
              <div className="flex flex-wrap gap-2">
                {field.examples.length > 0 ? (
                  field.examples.map((example, index) => (
                    <span
                      key={`${field.path}-${index}`}
                      className="border border-[var(--color-line)] bg-[var(--color-panel-muted)] px-3 py-1 text-xs text-[var(--color-soft)]"
                    >
                      {formatDocValue(example)}
                    </span>
                  ))
                ) : (
                  <span className="text-[var(--color-soft)]">—</span>
                )}
              </div>
              <div className="text-[var(--color-soft)]">{field.seenCount}</div>
            </div>
          ))
        ) : (
          <div className="px-4 py-4 text-sm text-[var(--color-soft)]">{emptyLabel}</div>
        )}
      </div>
    </div>
  );
}
