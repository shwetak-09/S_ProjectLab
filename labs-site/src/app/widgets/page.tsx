import { AppShell } from "@/components/app-shell";
import { WidgetSearch } from "@/components/widget-search";
import { getDocsDataset } from "@/lib/labs-data/dataset";

export const metadata = {
  title: "Widget Library",
};

export default async function WidgetsPage() {
  const dataset = await getDocsDataset();
  return (
    <AppShell>
      <div className="space-y-6 py-4 sm:py-6">
        <div className="rounded-[28px] border border-[var(--color-line)] bg-[var(--color-panel)] p-6 shadow-[0_18px_60px_rgba(15,23,42,0.05)]">
          <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--color-muted)]">
            Widget Library
          </div>
          <h1 className="mt-3 text-4xl font-semibold tracking-[-0.04em] text-[var(--color-ink)]">
            Command and widget documentation
          </h1>
          <p className="mt-3 max-w-3xl text-base leading-8 text-[var(--color-soft)]">
            Every widget below comes from the app and portfolio docs JSON files.
            Use this page to find a widget, then open its detail page for the
            full API-style fields table.
          </p>
        </div>

        <WidgetSearch widgets={dataset.widgets} />
      </div>
    </AppShell>
  );
}
