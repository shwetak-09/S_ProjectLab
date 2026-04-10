"use client";

import { useMemo, useState } from "react";

import Fuse from "fuse.js";

import { FieldsTable } from "@/components/fields-table";
import type { DocsKey } from "@/lib/labs-data/types";

type KeyKind = "all" | "inputs" | "outputs";

export function KeySearch({ keys }: { keys: DocsKey[] }) {
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState<KeyKind>("all");
  const [onlyInherited, setOnlyInherited] = useState(false);

  const fuse = useMemo(
    () =>
      new Fuse(keys, {
        includeScore: true,
        threshold: 0.28,
        keys: [
          { name: "name", weight: 3 },
          { name: "path", weight: 2 },
          { name: "description", weight: 1.5 },
          { name: "type", weight: 1 },
          { name: "notes", weight: 1 },
        ],
      }),
    [keys],
  );

  const filtered = useMemo(() => {
    const base =
      query.trim().length > 0 ? fuse.search(query.trim()).map((result) => result.item) : keys;

    return base.filter((key) => {
      if (kind !== "all" && key.kind !== kind) {
        return false;
      }
      if (onlyInherited && key.inherited !== true) {
        return false;
      }
      return true;
    });
  }, [fuse, keys, kind, onlyInherited, query]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 rounded-[24px] border border-[var(--color-line)] bg-[var(--color-panel)] p-4 shadow-[0_18px_60px_rgba(15,23,42,0.05)] lg:flex-row lg:items-end">
        <label className="flex-1 space-y-2">
          <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--color-muted)]">
            Search keys
          </div>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by key, path, description, or notes"
            className="h-11 w-full rounded-full border border-[var(--color-line)] bg-white/70 px-4 text-sm outline-none transition focus:border-[var(--color-accent)]"
          />
        </label>

        <label className="space-y-2">
          <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--color-muted)]">
            Kind
          </div>
          <select
            value={kind}
            onChange={(event) => setKind(event.target.value as KeyKind)}
            className="h-11 rounded-full border border-[var(--color-line)] bg-white/70 px-4 text-sm outline-none transition focus:border-[var(--color-accent)]"
          >
            <option value="all">All keys</option>
            <option value="inputs">Inputs</option>
            <option value="outputs">Outputs</option>
          </select>
        </label>

        <label className="flex items-center gap-2 rounded-full border border-[var(--color-line)] px-4 py-3 text-sm text-[var(--color-soft)]">
          <input
            type="checkbox"
            checked={onlyInherited}
            onChange={(event) => setOnlyInherited(event.target.checked)}
            className="h-4 w-4 accent-[var(--color-accent)]"
          />
          Inherited only
        </label>
      </div>

      <div className="rounded-[28px] border border-[var(--color-line)] bg-[var(--color-panel)] p-5 shadow-[0_18px_60px_rgba(15,23,42,0.05)]">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-sm text-[var(--color-soft)]">
          <div>
            Showing <span className="font-semibold text-[var(--color-ink)]">{filtered.length}</span>{" "}
            of {keys.length} data fields
          </div>
          <div className="font-mono text-xs">Data structure keys are rendered as documented fields</div>
        </div>
        <FieldsTable
          fields={filtered}
          emptyLabel="No data fields match the current filters."
        />
      </div>
    </div>
  );
}
