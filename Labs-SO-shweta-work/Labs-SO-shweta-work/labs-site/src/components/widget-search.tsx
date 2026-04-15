"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import Fuse from "fuse.js";

import { StatusBadge } from "@/components/status-badge";
import { widgetHref } from "@/lib/labs-data/slug";
import type { DocsWidget } from "@/lib/labs-data/types";

type LayerFilter = "all" | "app-structure" | "portfolio-structure";

export function WidgetSearch({ widgets }: { widgets: DocsWidget[] }) {
  const [query, setQuery] = useState("");
  const [layer, setLayer] = useState<LayerFilter>("all");
  const [onlyVisible, setOnlyVisible] = useState(false);

  const filteredWidgets = widgets.filter((widget) => widget.layer !== "data-structure");

  const fuse = useMemo(
    () =>
      new Fuse(filteredWidgets, {
        includeScore: true,
        threshold: 0.28,
        keys: [
          { name: "identifier", weight: 3 },
          { name: "name", weight: 2.5 },
          { name: "description", weight: 2 },
          { name: "fields.path", weight: 1.5 },
          { name: "fields.name", weight: 1.5 },
          { name: "cluster", weight: 1 },
          { name: "relatedKeys", weight: 1 },
        ],
      }),
    [filteredWidgets],
  );

  const filtered = useMemo(() => {
    const base =
      query.trim().length > 0
        ? fuse.search(query.trim()).map((result) => result.item)
        : filteredWidgets;

    return base.filter((widget) => {
      if (layer !== "all" && widget.layer !== layer) return false;
      if (onlyVisible && widget.visible !== true) return false;
      return true;
    });
  }, [filteredWidgets, fuse, layer, onlyVisible, query]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 rounded-[24px] border border-[var(--color-line)] bg-[var(--color-panel)] p-4 shadow-[0_18px_60px_rgba(15,23,42,0.05)] lg:flex-row lg:items-end">
        <label className="flex-1 space-y-2">
          <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--color-muted)]">
            Search widgets
          </div>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by widget, field path, status, or related key"
            className="h-11 w-full rounded-full border border-[var(--color-line)] bg-white/70 px-4 text-sm outline-none transition focus:border-[var(--color-accent)]"
          />
        </label>

        <label className="space-y-2">
          <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--color-muted)]">
            Layer
          </div>
          <select
            value={layer}
            onChange={(event) => setLayer(event.target.value as LayerFilter)}
            className="h-11 rounded-full border border-[var(--color-line)] bg-white/70 px-4 text-sm outline-none transition focus:border-[var(--color-accent)]"
          >
            <option value="all">All layers</option>
            <option value="app-structure">App structure</option>
            <option value="portfolio-structure">Portfolio structure</option>
          </select>
        </label>

        <label className="flex items-center gap-2 rounded-full border border-[var(--color-line)] px-4 py-3 text-sm text-[var(--color-soft)]">
          <input
            type="checkbox"
            checked={onlyVisible}
            onChange={(event) => setOnlyVisible(event.target.checked)}
            className="h-4 w-4 accent-[var(--color-accent)]"
          />
          Visible only
        </label>
      </div>

      <div className="rounded-[28px] border border-[var(--color-line)] bg-[var(--color-panel)] shadow-[0_18px_60px_rgba(15,23,42,0.05)]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-line)] px-5 py-4 text-sm text-[var(--color-soft)]">
          <div>
            Showing <span className="font-semibold text-[var(--color-ink)]">{filtered.length}</span>{" "}
            of {filteredWidgets.length} widgets
          </div>
          <div className="font-mono text-xs">Widget detail pages render directly from docs JSON</div>
        </div>

        <div className="space-y-4 p-4">
          {filtered.map((widget) => {
            const fieldStatuses = Array.from(new Set(widget.fields.map((field) => field.status)));

            return (
              <div
                key={widget.id}
                className="rounded-[24px] border border-[var(--color-line)] bg-white/55 p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-[var(--color-accent-soft)] px-3 py-1 text-xs font-semibold text-[var(--color-accent)]">
                        {widget.layer}
                      </span>
                      <span className="font-mono text-sm font-semibold">{widget.identifier}</span>
                      {widget.command ? (
                        <span className="rounded-full border border-[var(--color-line)] px-3 py-1 text-xs">
                          {widget.command}
                        </span>
                      ) : null}
                    </div>
                    <div className="mt-3 text-xl font-semibold tracking-[-0.03em]">
                      <Link href={widgetHref(widget)} className="hover:text-[var(--color-accent)]">
                        {widget.name}
                      </Link>
                    </div>
                    <p className="mt-2 max-w-4xl text-sm leading-7 text-[var(--color-soft)]">
                      {widget.description}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2 text-xs">
                    {widget.cluster ? (
                      <span className="rounded-full border border-[var(--color-line)] px-3 py-1">
                        {widget.cluster}
                      </span>
                    ) : null}
                    <span className="rounded-full border border-[var(--color-line)] px-3 py-1">
                      {widget.fields.length} fields
                    </span>
                    <span className="rounded-full border border-[var(--color-line)] px-3 py-1">
                      {widget.relatedKeys.length} related keys
                    </span>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {fieldStatuses.map((status) => (
                    <StatusBadge key={`${widget.id}-${status}`} status={status} />
                  ))}
                </div>

                <div className="mt-4 flex flex-wrap gap-2 text-xs">
                  {widget.fields.slice(0, 4).map((field) => (
                    <span
                      key={`${widget.id}-${field.path}`}
                      className="rounded-full bg-[var(--color-panel-strong)] px-3 py-1 font-mono text-[var(--color-soft)]"
                    >
                      {field.path}
                    </span>
                  ))}
                  {widget.fields.length > 4 ? (
                    <span className="rounded-full border border-[var(--color-line)] px-3 py-1 text-[var(--color-soft)]">
                      +{widget.fields.length - 4} more
                    </span>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
