import { AppShell } from "@/components/app-shell";
import { KeySearch } from "@/components/key-search";
import { getDocsDataset } from "@/lib/labs-data/dataset";

export const metadata = {
  title: "Key Reference",
};

export default async function KeysPage() {
  const dataset = await getDocsDataset();
  return (
    <AppShell>
      <div className="space-y-6 py-4 sm:py-6">
        <div className="rounded-[28px] border border-[var(--color-line)] bg-[var(--color-panel)] p-6 shadow-[0_18px_60px_rgba(15,23,42,0.05)]">
          <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--color-muted)]">
            Key Reference
          </div>
          <h1 className="mt-3 text-4xl font-semibold tracking-[-0.04em] text-[var(--color-ink)]">
            Field-level schema docs
          </h1>
          <p className="mt-3 max-w-3xl text-base leading-8 text-[var(--color-soft)]">
            This page flattens the data-structure docs JSON into a searchable
            field reference. Each row is rendered from documented field metadata,
            including defaults, constraints, notes, and lifecycle status.
          </p>
        </div>

        <KeySearch keys={dataset.keys} />
      </div>
    </AppShell>
  );
}
