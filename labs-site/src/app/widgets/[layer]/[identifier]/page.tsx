import Link from "next/link";
import { notFound } from "next/navigation";

import { AppShell } from "@/components/app-shell";
import { FieldsTable } from "@/components/fields-table";
import { StatusBadge } from "@/components/status-badge";
import { getDocsDataset } from "@/lib/labs-data/dataset";
import type { SchemaLayerId } from "@/lib/labs-data/types";

const supportedLayers: SchemaLayerId[] = ["app-structure", "portfolio-structure"];

export async function generateStaticParams() {
  const dataset = await getDocsDataset();

  return dataset.widgets
    .filter((widget) => supportedLayers.includes(widget.layer))
    .map((widget) => ({
      layer: widget.layer,
      identifier: widget.identifier,
    }));
}

export default async function WidgetDetailPage({
  params,
}: {
  params: Promise<{ layer: string; identifier: string }>;
}) {
  const { layer, identifier } = await params;
  if (!supportedLayers.includes(layer as SchemaLayerId)) {
    notFound();
  }

  const dataset = await getDocsDataset();
  const widget = dataset.widgets.find(
    (item) => item.layer === layer && item.identifier === decodeURIComponent(identifier),
  );

  if (!widget) {
    notFound();
  }

  const statuses = Array.from(new Set(widget.fields.map((field) => field.status)));

  return (
    <AppShell>
      <div className="space-y-6 py-4 sm:py-6">
        <section className="rounded-[28px] border border-[var(--color-line)] bg-[var(--color-panel)] p-6 shadow-[0_18px_60px_rgba(15,23,42,0.05)]">
          <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--color-muted)]">
            Widget Detail
          </div>
          <h1 className="mt-3 text-4xl font-semibold tracking-[-0.04em] text-[var(--color-ink)]">
            {widget.name}
          </h1>
          <p className="mt-3 max-w-4xl text-base leading-8 text-[var(--color-soft)]">
            {widget.description}
          </p>
          <div className="mt-5 flex flex-wrap gap-2 text-xs">
            <span className="rounded-full bg-[var(--color-accent-soft)] px-3 py-1 text-[var(--color-accent)]">
              {widget.layer}
            </span>
            <span className="rounded-full border border-[var(--color-line)] px-3 py-1 font-mono">
              {widget.identifier}
            </span>
            {widget.command ? (
              <span className="rounded-full border border-[var(--color-line)] px-3 py-1">
                {widget.command}
              </span>
            ) : null}
            {widget.cluster ? (
              <span className="rounded-full border border-[var(--color-line)] px-3 py-1">
                {widget.cluster}
              </span>
            ) : null}
            <span className="rounded-full border border-[var(--color-line)] px-3 py-1">
              {widget.fields.length} fields
            </span>
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            {statuses.map((status) => (
              <StatusBadge key={`${widget.id}-${status}`} status={status} />
            ))}
          </div>
        </section>

        <section className="grid gap-4 xl:grid-cols-[0.8fr_1.2fr]">
          <div className="rounded-[28px] border border-[var(--color-line)] bg-[var(--color-panel)] p-6 shadow-[0_18px_60px_rgba(15,23,42,0.05)]">
            <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--color-muted)]">
              Documentation Metadata
            </div>
            <div className="mt-5 space-y-4 text-sm leading-7 text-[var(--color-soft)]">
              <div>
                <span className="font-semibold text-[var(--color-ink)]">Source path:</span>{" "}
                <span className="font-mono">{widget.sourcePath}</span>
              </div>
              <div>
                <span className="font-semibold text-[var(--color-ink)]">Related keys:</span>{" "}
                {widget.relatedKeys.length > 0 ? widget.relatedKeys.join(", ") : "None documented"}
              </div>
              <div>
                <span className="font-semibold text-[var(--color-ink)]">Visibility:</span>{" "}
                {widget.visible === true ? "Visible" : "Not visible / unspecified"}
              </div>
            </div>
            <div className="mt-6">
              <Link href="/widgets" className="text-sm font-semibold text-[var(--color-accent)]">
                Back to widget library
              </Link>
            </div>
          </div>

          <div className="rounded-[28px] border border-[var(--color-line)] bg-[var(--color-panel)] p-6 shadow-[0_18px_60px_rgba(15,23,42,0.05)]">
            <div className="mb-4">
              <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--color-muted)]">
                Fields Table
              </div>
              <h2 className="mt-2 text-2xl font-semibold tracking-[-0.04em]">
                API-style field reference
              </h2>
            </div>
            <FieldsTable fields={widget.fields} />
          </div>
        </section>
      </div>
    </AppShell>
  );
}
