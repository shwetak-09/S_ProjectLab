import Link from "next/link";

import type { WidgetRegistryWidget } from "@/lib/widget-registry/types";

export function WidgetRegistryList({
  widgets,
  emptyLabel = "No widgets have been saved yet.",
}: {
  widgets: WidgetRegistryWidget[];
  emptyLabel?: string;
}) {
  if (widgets.length === 0) {
    return (
      <div className="border border-dashed border-[var(--color-line-strong)] bg-[var(--color-panel)] px-5 py-10 text-sm text-[var(--color-soft)]">
        {emptyLabel}
      </div>
    );
  }

  return (
    <div className="grid gap-4">
      {widgets.map((widget) => (
        <div
          key={widget.command}
          className="border border-[var(--color-line)] bg-[var(--color-panel)] shadow-[var(--shadow-panel)]"
        >
          <div className="border-b border-[var(--color-line)] px-5 py-4">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0 flex-1">
                <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--color-muted)]">
                  Widget
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <span className="font-mono text-sm font-semibold text-[var(--color-primary-900)]">{widget.command}</span>
                  {widget.visible !== undefined ? (
                    <span className="border border-[var(--color-line)] bg-[var(--color-panel-muted)] px-2 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-soft)]">
                      visible: {widget.visible ? "true" : "false"}
                    </span>
                  ) : null}
                </div>
              </div>

              <div className="flex flex-wrap gap-2 text-xs">
                <span className="bg-[var(--color-selected)] px-3 py-1 font-semibold text-[var(--color-primary-900)]">
                  {widget.fields.length} key paths
                </span>
                <span className="border border-[var(--color-line)] px-3 py-1 text-[var(--color-soft)]">
                  {widget.exampleCount} saved payloads
                </span>
              </div>
            </div>
          </div>

          <div className="px-5 py-5">
            <div className="min-w-0 flex-1">
              <div className="text-xl font-semibold tracking-[-0.03em] text-[var(--color-heading)]">
                <Link
                  href={`/widgets/${encodeURIComponent(widget.command)}`}
                  className="hover:text-[var(--color-accent)]"
                >
                  {widget.command}
                </Link>
              </div>

              <p className="mt-2 text-sm leading-7 text-[var(--color-soft)]">
                Latest display: {widget.latestDisplay ?? "—"}. Latest ID: {widget.latestId ?? "—"}.
              </p>
            </div>

            <div className="mt-4 flex flex-wrap gap-2 text-xs">
              {widget.fields.slice(0, 6).map((field) => (
                <span
                  key={`${widget.command}-${field.path}`}
                  className="bg-[var(--color-panel-strong)] px-3 py-1 font-mono text-[var(--color-soft)]"
                >
                  {field.path}
                </span>
              ))}
              {widget.fields.length > 6 ? (
                <span className="border border-[var(--color-line)] px-3 py-1 text-[var(--color-soft)]">
                  +{widget.fields.length - 6} more
                </span>
              ) : null}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
