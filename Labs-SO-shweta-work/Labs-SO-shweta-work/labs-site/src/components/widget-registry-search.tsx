"use client";

import { useEffect, useMemo, useState } from "react";
import Fuse from "fuse.js";
import type { WidgetRegistryWidget } from "@/lib/widget-registry/types";

export function WidgetRegistrySearch({
  widgets,
  onFilteredWidgets,
}: {
  widgets: WidgetRegistryWidget[];
  onFilteredWidgets: (filtered: WidgetRegistryWidget[]) => void;
}) {
  const [query, setQuery] = useState("");

  const fuse = useMemo(
    () =>
      new Fuse(widgets, {
        includeScore: true,
        threshold: 0.28,
        keys: [
          { name: "command", weight: 3 },
          { name: "latestDisplay", weight: 2 },
          { name: "latestId", weight: 1.5 },
          { name: "fields.path", weight: 1.5 },
          { name: "fields.name", weight: 1 },
        ],
      }),
    [widgets],
  );

  const filteredWidgets = useMemo(() => {
    if (query.trim().length === 0) {
      return widgets;
    }
    return fuse.search(query.trim()).map((result) => result.item);
  }, [widgets, fuse, query]);

  // Update parent component with filtered widgets
  useEffect(() => {
    onFilteredWidgets(filteredWidgets);
  }, [filteredWidgets, onFilteredWidgets]);

  return (
    <div className="border border-[var(--color-line)] bg-[var(--color-panel)] px-6 py-4 shadow-[var(--shadow-panel)]">
      <div className="flex items-center gap-4">
        <div className="flex-1">
          <input
            type="text"
            placeholder="Search widgets by command, display, or field paths..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full border border-[var(--color-line)] bg-[var(--color-input)] px-3 py-2 text-sm text-[var(--color-text)] placeholder-[var(--color-muted)] focus:border-[var(--color-accent)] focus:outline-none"
          />
        </div>
        {query && (
          <div className="text-sm text-[var(--color-muted)]">
            {filteredWidgets.length} of {widgets.length} widgets
          </div>
        )}
      </div>
    </div>
  );
}