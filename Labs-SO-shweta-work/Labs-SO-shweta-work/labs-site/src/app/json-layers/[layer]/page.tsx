import Link from "next/link";
import { notFound } from "next/navigation";

import { AppShell } from "@/components/app-shell";
import { FieldsTable } from "@/components/fields-table";
import { getDocsDataset } from "@/lib/labs-data/dataset";
import { widgetHref } from "@/lib/labs-data/slug";
import type { SchemaLayerId } from "@/lib/labs-data/types";

const order: SchemaLayerId[] = [
  "data-structure",
  "app-structure",
  "portfolio-structure",
];

export async function generateStaticParams() {
  return order.map((layer) => ({ layer }));
}

export default async function JsonLayerPage({
  params,
}: {
  params: Promise<{ layer: string }>;
}) {
  const { layer } = await params;
  const dataset = await getDocsDataset();
  const meta = dataset.layers.find((item) => item.slug === layer);
  if (!meta) notFound();

  const widgets = dataset.widgets.filter((widget) => widget.layer === meta.id);
  const featuredWidget = widgets[0];

  return (
    <AppShell>
      <div className="space-y-6 py-4 sm:py-6">
        <section className="rounded-[28px] border border-[var(--color-line)] bg-[var(--color-panel)] p-6 shadow-[0_18px_60px_rgba(15,23,42,0.05)]">
          <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--color-muted)]">
            JSON Layer
          </div>
          <h1 className="mt-3 text-4xl font-semibold tracking-[-0.04em] text-[var(--color-ink)]">
            {meta.name}
          </h1>
          <p className="mt-3 max-w-3xl text-base leading-8 text-[var(--color-soft)]">
            {meta.description}
          </p>
          <div className="mt-5 flex flex-wrap gap-2 text-xs">
            <span className="rounded-full border border-[var(--color-line)] px-3 py-1 font-mono text-[var(--color-soft)]">
              {meta.sourceFile}
            </span>
            <span className="rounded-full bg-[var(--color-accent-soft)] px-3 py-1 text-[var(--color-accent)]">
              {meta.widgetCount} widgets
            </span>
            <span className="rounded-full bg-[rgba(199,107,49,0.12)] px-3 py-1 text-[var(--color-warm)]">
              {meta.fieldCount} fields
            </span>
          </div>
        </section>

        <section className="grid gap-4 lg:grid-cols-4">
          {meta.sections?.map((section) => (
            <div
              key={section.id}
              className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-panel)] p-5 shadow-[0_18px_60px_rgba(15,23,42,0.05)]"
            >
              <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--color-muted)]">
                {section.title}
              </div>
              <div className="mt-3 text-3xl font-semibold tracking-[-0.04em]">
                {section.count}
              </div>
              <p className="mt-2 text-sm leading-6 text-[var(--color-soft)]">
                {section.description}
              </p>
            </div>
          ))}

          {meta.stats?.visibleCount !== undefined ? (
            <div className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-panel)] p-5 shadow-[0_18px_60px_rgba(15,23,42,0.05)]">
              <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--color-muted)]">
                Visible Widgets
              </div>
              <div className="mt-3 text-3xl font-semibold tracking-[-0.04em]">
                {meta.stats.visibleCount}
              </div>
              <p className="mt-2 text-sm leading-6 text-[var(--color-soft)]">
                Widgets currently marked visible in this layer.
              </p>
            </div>
          ) : null}
        </section>

        <section className="grid gap-4 xl:grid-cols-[0.9fr_1.1fr]">
          <div className="rounded-[28px] border border-[var(--color-line)] bg-[var(--color-panel)] p-6 shadow-[0_18px_60px_rgba(15,23,42,0.05)]">
            <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--color-muted)]">
              Layer Stats
            </div>
            <div className="mt-5 space-y-5">
              {meta.stats?.fieldTypes?.length ? (
                <div>
                  <div className="text-sm font-semibold">Field types</div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {meta.stats.fieldTypes.map(([name, count]) => (
                      <span
                        key={`${meta.id}-type-${name}`}
                        className="rounded-full border border-[var(--color-line)] px-3 py-1 text-sm"
                      >
                        {name} ({count})
                      </span>
                    ))}
                  </div>
                </div>
              ) : null}

              {meta.stats?.statusCounts?.length ? (
                <div>
                  <div className="text-sm font-semibold">Field status distribution</div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {meta.stats.statusCounts.map(([name, count]) => (
                      <span
                        key={`${meta.id}-status-${name}`}
                        className="rounded-full border border-[var(--color-line)] px-3 py-1 text-sm"
                      >
                        {name} ({count})
                      </span>
                    ))}
                  </div>
                </div>
              ) : null}

              {meta.stats?.commandFamilies?.length ? (
                <div>
                  <div className="text-sm font-semibold">Command families</div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {meta.stats.commandFamilies.map(([name, count]) => (
                      <span
                        key={`${meta.id}-command-${name}`}
                        className="rounded-full border border-[var(--color-line)] px-3 py-1 text-sm"
                      >
                        {name} ({count})
                      </span>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          </div>

          <div className="rounded-[28px] border border-[var(--color-line)] bg-[var(--color-panel)] p-6 shadow-[0_18px_60px_rgba(15,23,42,0.05)]">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--color-muted)]">
                  Layer Preview
                </div>
                <h2 className="mt-2 text-2xl font-semibold tracking-[-0.04em]">
                  {featuredWidget ? featuredWidget.name : "No widget documented"}
                </h2>
              </div>
              {featuredWidget && featuredWidget.layer !== "data-structure" ? (
                <Link href={widgetHref(featuredWidget)} className="text-sm font-semibold text-[var(--color-accent)]">
                  Open detail page
                </Link>
              ) : null}
            </div>

            {featuredWidget ? (
              <FieldsTable
                fields={featuredWidget.fields.slice(0, 8)}
                emptyLabel="No fields documented for this layer preview."
              />
            ) : null}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
