import { AppShell } from "@/components/app-shell";
import { getDocsDataset } from "@/lib/labs-data/dataset";

export const metadata = {
  title: "Deliverables",
};

export default async function DeliverablesPage() {
  const dataset = await getDocsDataset();
  const appWidgets = dataset.widgets.filter((widget) => widget.layer === "app-structure");
  const portfolioWidgets = dataset.widgets.filter((widget) => widget.layer === "portfolio-structure");

  return (
    <AppShell>
      <div className="space-y-6 py-4 sm:py-6">
        <section className="rounded-[28px] border border-[var(--color-line)] bg-[var(--color-panel)] p-6 shadow-[0_18px_60px_rgba(15,23,42,0.05)]">
          <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--color-muted)]">
            Deliverables
          </div>
          <h1 className="mt-3 text-4xl font-semibold tracking-[-0.04em] text-[var(--color-ink)]">
            Current implementation against the engineering spec
          </h1>
          <p className="mt-3 max-w-3xl text-base leading-8 text-[var(--color-soft)]">
            This project now follows the rewritten SmartOrg Labs instructions:
            JSON-only documentation sources, generic renderers, widget detail
            pages, and field-level schema metadata with lifecycle status.
          </p>
        </section>

        <section className="grid gap-4 lg:grid-cols-2">
          {[
            {
              title: "JSON-only documentation layer",
              body:
                "The frontend reads data-structure-docs.json, app-structure-docs.json, and portfolio-structure-docs.json as the documentation source of truth.",
            },
            {
              title: "Generic widget and field rendering",
              body:
                "Widget library, layer pages, key reference, and detail pages render the same widget/fields schema instead of hardcoded documentation blocks.",
            },
            {
              title: "Schema evolution support",
              body:
                "Each field includes introducedIn and status metadata, and the UI surfaces status badges so new, updated, deprecated, and stable states can be rendered consistently.",
            },
            {
              title: "Canonical examples included",
              body:
                "The documentation model now includes the required INPUT_SCREEN showRange example and IMPACT_MAPPING maxPopupLineCount example in the app docs JSON.",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-panel)] p-5 shadow-[0_18px_60px_rgba(15,23,42,0.05)]"
            >
              <h2 className="text-xl font-semibold tracking-[-0.03em]">{item.title}</h2>
              <p className="mt-3 text-sm leading-7 text-[var(--color-soft)]">{item.body}</p>
            </div>
          ))}
        </section>

        <section className="rounded-[28px] border border-[var(--color-line)] bg-[var(--color-panel)] p-6 shadow-[0_18px_60px_rgba(15,23,42,0.05)]">
          <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--color-muted)]">
            Coverage Snapshot
          </div>
          <div className="mt-5 grid gap-4 lg:grid-cols-3">
            <div className="rounded-[18px] bg-[var(--color-panel-strong)] p-5">
              <div className="text-sm font-semibold">Data structure fields</div>
              <div className="mt-3 text-3xl font-semibold tracking-[-0.04em]">
                {dataset.keys.length}
              </div>
            </div>
            <div className="rounded-[18px] bg-[var(--color-panel-strong)] p-5">
              <div className="text-sm font-semibold">App widgets</div>
              <div className="mt-3 text-3xl font-semibold tracking-[-0.04em]">
                {appWidgets.length}
              </div>
            </div>
            <div className="rounded-[18px] bg-[var(--color-panel-strong)] p-5">
              <div className="text-sm font-semibold">Portfolio widgets</div>
              <div className="mt-3 text-3xl font-semibold tracking-[-0.04em]">
                {portfolioWidgets.length}
              </div>
            </div>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
