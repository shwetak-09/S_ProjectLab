import { notFound } from "next/navigation";

import { AppShell } from "@/components/app-shell";
import { WidgetFieldTable } from "@/components/widget-field-table";
import { getWidgetRegistry } from "@/lib/widget-registry/store";

export async function generateStaticParams() {
  const registry = await getWidgetRegistry();
  return registry.widgets.map((widget) => ({
    command: widget.command,
  }));
}

export default async function WidgetDetailPage({
  params,
}: {
  params: Promise<{ command: string }>;
}) {
  const { command } = await params;
  const registry = await getWidgetRegistry();
  const widget = registry.widgets.find(
    (item) => item.command === decodeURIComponent(command),
  );

  if (!widget) {
    notFound();
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <section className="border border-[var(--color-line)] bg-[var(--color-panel)] shadow-[var(--shadow-panel)]">
          <div className="border-b border-[var(--color-line)] px-6 py-4">
            <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--color-muted)]">
              Workspace
            </div>
            <div className="mt-2 text-sm font-semibold uppercase tracking-[0.08em] text-[var(--color-muted)]">
              Widget Detail
            </div>
          </div>
          <div className="p-6">
            <h1 className="text-4xl font-semibold tracking-[-0.04em] text-[var(--color-heading)]">
              {widget.command}
            </h1>
            <p className="mt-3 max-w-4xl text-base leading-8 text-[var(--color-soft)]">
              This widget aggregates every observed key path from saved payloads whose
              <span className="mx-1 font-mono">Command</span>
              is <span className="font-mono">{widget.command}</span>.
            </p>
            <div className="mt-5 flex flex-wrap gap-2 text-xs">
              <span className="border border-[var(--color-line)] bg-[var(--color-panel-muted)] px-3 py-1">
                latest display: {widget.latestDisplay ?? "—"}
              </span>
              <span className="border border-[var(--color-line)] bg-[var(--color-panel-muted)] px-3 py-1">
                latest id: {widget.latestId ?? "—"}
              </span>
              <span className="bg-[var(--color-selected)] px-3 py-1 font-semibold text-[var(--color-primary-900)]">
                {widget.fields.length} key paths
              </span>
              <span className="border border-[var(--color-line)] px-3 py-1">
                {widget.exampleCount} saved payloads
              </span>
            </div>
          </div>
        </section>

        <section className="grid gap-4 xl:grid-cols-[1fr_0.95fr]">
          <div className="border border-[var(--color-line)] bg-[var(--color-panel)] p-6 shadow-[var(--shadow-panel)]">
            <div className="mb-4">
              <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--color-muted)]">
                Key Paths
              </div>
              <h2 className="mt-2 text-2xl font-semibold tracking-[-0.04em] text-[var(--color-heading)]">
                Merged schema for this widget
              </h2>
            </div>
            <WidgetFieldTable fields={widget.fields} />
          </div>

          <div className="border border-[var(--color-line)] bg-[var(--color-panel)] p-6 shadow-[var(--shadow-panel)]">
            <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--color-muted)]">
              Latest Saved JSON
            </div>
            <pre className="mt-4 overflow-x-auto border border-[var(--color-line)] bg-[var(--color-panel-muted)] p-4 text-xs leading-6 text-[var(--color-soft)]">
              {JSON.stringify(widget.examples[widget.examples.length - 1] ?? {}, null, 2)}
            </pre>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
