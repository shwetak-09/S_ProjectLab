import Link from "next/link";

import { AppShell } from "@/components/app-shell";
import { formatDocValue } from "@/lib/labs-data/format";
import { getDocsDataset } from "@/lib/labs-data/dataset";
import { widgetHref } from "@/lib/labs-data/slug";

function StatCard({
  label,
  value,
  detail,
}: {
  label: string;
  value: string | number;
  detail: string;
}) {
  return (
    <div className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-panel)] p-5 shadow-[0_18px_60px_rgba(15,23,42,0.05)]">
      <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--color-muted)]">
        {label}
      </div>
      <div className="mt-3 text-3xl font-semibold tracking-[-0.04em]">{value}</div>
      <p className="mt-2 text-sm leading-6 text-[var(--color-soft)]">{detail}</p>
    </div>
  );
}

export default async function Home() {
  const dataset = await getDocsDataset();
  const dataLayer = dataset.layers.find((layer) => layer.id === "data-structure");
  const appLayer = dataset.layers.find((layer) => layer.id === "app-structure");
  const portfolioLayer = dataset.layers.find((layer) => layer.id === "portfolio-structure");
  const featuredWidgets = dataset.widgets.filter((widget) => widget.layer !== "data-structure").slice(0, 4);
  const featuredKeys = dataset.keys.slice(0, 5);

  return (
    <AppShell>
      <div className="space-y-8 py-4 sm:py-6">
        <section className="overflow-hidden rounded-[32px] border border-[var(--color-line)] bg-[var(--color-panel)] shadow-[0_24px_80px_rgba(15,23,42,0.08)]">
          <div className="grid gap-8 p-6 sm:p-8 xl:grid-cols-[1.35fr_0.9fr]">
            <div className="space-y-6">
              <div className="inline-flex rounded-full border border-[var(--color-line)] bg-[var(--color-panel-strong)] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.24em] text-[var(--color-muted)]">
                Swagger for SmartOrg templates
              </div>

              <div className="space-y-4">
                <h1 className="max-w-4xl text-4xl font-semibold tracking-[-0.05em] sm:text-5xl xl:text-6xl">
                  Schema-driven documentation for keys, widgets, values, and JSON layers.
                </h1>
                <p className="max-w-3xl text-base leading-8 text-[var(--color-soft)] sm:text-lg">
                  SmartOrg Labs now behaves like API documentation for SmartOrg templates.
                  The frontend renders only from the three documentation JSON files in{" "}
                  <span className="font-mono">relavent-data</span>, so documentation stays
                  structured, versionable, and free of hardcoded schema copy.
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <Link
                  href="/json-layers/data-structure"
                  className="rounded-full bg-[var(--color-accent)] px-5 py-3 text-sm font-semibold text-white shadow-[0_14px_30px_rgba(14,116,144,0.22)] transition-transform hover:-translate-y-0.5"
                >
                  Explore JSON layers
                </Link>
                <Link
                  href="/widgets"
                  className="rounded-full border border-[var(--color-line)] bg-[var(--color-panel-strong)] px-5 py-3 text-sm font-semibold text-[var(--color-ink)] transition-transform hover:-translate-y-0.5"
                >
                  Browse widget library
                </Link>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-1">
              <StatCard
                label="Template"
                value={dataset.templateId ?? "Unknown"}
                detail="Current template identifier loaded from the generated docs dataset."
              />
              <StatCard
                label="Keys"
                value={dataset.keys.length}
                detail={`${dataLayer?.fieldCount ?? 0} data-structure fields are documented across inputs and outputs.`}
              />
              <StatCard
                label="Widgets"
                value={dataset.widgets.filter((widget) => widget.layer !== "data-structure").length}
                detail={`${appLayer?.widgetCount ?? 0} app widgets plus ${portfolioLayer?.widgetCount ?? 0} portfolio widgets.`}
              />
            </div>
          </div>
        </section>

        <section className="grid gap-4 lg:grid-cols-3">
          {dataset.layers.map((layer) => (
            <Link
              key={layer.id}
              href={`/json-layers/${layer.slug}`}
              className="rounded-[28px] border border-[var(--color-line)] bg-[var(--color-panel)] p-6 shadow-[0_18px_60px_rgba(15,23,42,0.05)] transition-transform hover:-translate-y-1"
            >
              <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--color-muted)]">
                {layer.name}
              </div>
              <p className="mt-3 text-sm leading-7 text-[var(--color-soft)]">
                {layer.description}
              </p>
              <div className="mt-5 flex flex-wrap gap-2 text-xs">
                {layer.id === "data-structure" ? (
                  <span className="rounded-full bg-[var(--color-accent-soft)] px-3 py-1 text-[var(--color-accent)]">
                    {layer.fieldCount} fields
                  </span>
                ) : null}
                {layer.widgetCount ? (
                  <span className="rounded-full bg-[rgba(199,107,49,0.12)] px-3 py-1 text-[var(--color-warm)]">
                    {layer.widgetCount} widgets
                  </span>
                ) : null}
                <span className="rounded-full border border-[var(--color-line)] px-3 py-1 font-mono text-[var(--color-soft)]">
                  {layer.sourceFile}
                </span>
              </div>
            </Link>
          ))}
        </section>

        <section className="grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
          <div className="rounded-[28px] border border-[var(--color-line)] bg-[var(--color-panel)] p-6 shadow-[0_18px_60px_rgba(15,23,42,0.05)]">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--color-muted)]">
                  Featured Widgets
                </div>
                <h2 className="mt-2 text-2xl font-semibold tracking-[-0.04em]">
                  Command documentation at a glance
                </h2>
              </div>
              <Link href="/widgets" className="text-sm font-semibold text-[var(--color-accent)]">
                Full library
              </Link>
            </div>

            <div className="mt-6 space-y-4">
              {featuredWidgets.map((widget) => (
                <div
                  key={widget.id}
                  className="rounded-[22px] border border-[var(--color-line)] bg-[rgba(255,255,255,0.55)] p-5"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[var(--color-accent-soft)] px-3 py-1 text-xs font-semibold text-[var(--color-accent)]">
                      {widget.layer}
                    </span>
                    {widget.command ? (
                      <span className="font-mono text-sm font-medium">{widget.command}</span>
                    ) : null}
                    <span className="font-mono text-xs text-[var(--color-soft)]">
                      {widget.identifier}
                    </span>
                  </div>
                  <div className="mt-3 text-lg font-semibold">
                    <Link href={widgetHref(widget)} className="hover:text-[var(--color-accent)]">
                      {widget.name}
                    </Link>
                  </div>
                  <p className="mt-2 text-sm leading-7 text-[var(--color-soft)]">
                    {widget.description}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2 text-xs">
                    <span className="rounded-full border border-[var(--color-line)] px-3 py-1">
                      {widget.fields.length} fields
                    </span>
                    <span className="rounded-full border border-[var(--color-line)] px-3 py-1">
                      {widget.relatedKeys.length} related keys
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[28px] border border-[var(--color-line)] bg-[var(--color-panel)] p-6 shadow-[0_18px_60px_rgba(15,23,42,0.05)]">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--color-muted)]">
                  Featured Keys
                </div>
                <h2 className="mt-2 text-2xl font-semibold tracking-[-0.04em]">
                  Field-level schema reference
                </h2>
              </div>
              <Link href="/keys" className="text-sm font-semibold text-[var(--color-accent)]">
                Full reference
              </Link>
            </div>

            <div className="mt-6 overflow-hidden rounded-[22px] border border-[var(--color-line)]">
              <div className="grid grid-cols-[1.1fr_0.7fr_1fr] gap-3 bg-[var(--color-panel-strong)] px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--color-muted)]">
                <div>Key</div>
                <div>Type</div>
                <div>Default</div>
              </div>
              <div className="divide-y divide-[var(--color-line)]">
                {featuredKeys.map((key) => (
                  <div
                    key={key.id}
                    className="grid grid-cols-[1.1fr_0.7fr_1fr] gap-3 px-4 py-4 text-sm"
                  >
                    <div>
                      <div className="font-mono font-medium">{key.name}</div>
                      <div className="mt-1 text-xs text-[var(--color-soft)]">
                        {key.description}
                      </div>
                    </div>
                    <div className="text-[var(--color-soft)]">{key.type ?? "—"}</div>
                    <div className="font-mono text-[var(--color-soft)]">
                      {formatDocValue(key.default)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
