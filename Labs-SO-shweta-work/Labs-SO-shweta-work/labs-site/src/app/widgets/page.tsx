"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { WidgetRegistryList } from "@/components/widget-registry-list";
import { WidgetRegistrySearch } from "@/components/widget-registry-search";
import type { WidgetRegistryData, WidgetRegistryWidget } from "@/lib/widget-registry/types";

export default function WidgetsPage() {
  const [registry, setRegistry] = useState<WidgetRegistryData | null>(null);
  const [filteredWidgets, setFilteredWidgets] = useState<WidgetRegistryWidget[]>([]);

  useEffect(() => {
    fetch("/api/widget-registry")
      .then((res) => res.json())
      .then(setRegistry);
  }, []);

  useEffect(() => {
    if (registry) {
      setFilteredWidgets(registry.widgets);
    }
  }, [registry]);

  if (!registry) {
    return (
      <AppShell>
        <div className="flex items-center justify-center py-12">
          <div className="text-sm text-[var(--color-muted)]">Loading widgets...</div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="border border-[var(--color-line)] bg-[var(--color-panel)] px-6 py-5 shadow-[var(--shadow-panel)]">
          <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--color-muted)]">
            Widget Library
          </div>
          <div className="mt-2 text-sm font-semibold uppercase tracking-[0.08em] text-[var(--color-muted)]">
            Workspace
          </div>
          <h1 className="mt-3 text-4xl font-semibold tracking-[-0.04em] text-[var(--color-heading)]">
            Command-based widget documentation
          </h1>
          <p className="mt-3 max-w-3xl text-base leading-8 text-[var(--color-soft)]">
            Widgets are grouped by their <span className="font-mono">Command</span> value.
            Save the same command again with new keys and this library grows automatically.
          </p>
        </div>

        <WidgetRegistrySearch
          widgets={registry.widgets}
          onFilteredWidgets={setFilteredWidgets}
        />

        <WidgetRegistryList
          widgets={filteredWidgets}
          emptyLabel="No widgets have been saved yet. Start from the overview page and save your first widget JSON."
        />
      </div>
    </AppShell>
  );
}
