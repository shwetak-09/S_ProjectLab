import { AppShell } from "@/components/app-shell";
import { WidgetImporter } from "@/components/widget-importer";
import { WidgetRegistryList } from "@/components/widget-registry-list";
import { getWidgetRegistry } from "@/lib/widget-registry/store";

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
    <div className="border border-[var(--color-line)] bg-[var(--color-panel)] p-5 shadow-[var(--shadow-panel)]">
      <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--color-muted)]">
        {label}
      </div>
      <div className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-[var(--color-heading)]">
        {value}
      </div>
      <p className="mt-2 text-sm leading-6 text-[var(--color-soft)]">{detail}</p>
    </div>
  );
}

export default async function Home() {
  const registry = await getWidgetRegistry();
  const recentWidgets = [...registry.widgets]
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, 6);

  return (
    <AppShell>
      <div className="space-y-6">
        <section className="border border-[var(--color-line)] bg-[var(--color-panel)] shadow-[var(--shadow-panel)]">
          <div className="grid gap-8 p-6 xl:grid-cols-[1.25fr_0.75fr] xl:p-8">
            <div className="space-y-6">
              <div className="inline-flex border border-[var(--color-line)] bg-[var(--color-panel-muted)] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--color-muted)]">
                Workspace
              </div>

              <div className="space-y-4">
                <div className="text-sm font-semibold uppercase tracking-[0.1em] text-[var(--color-muted)]">
                  Widget Schema Builder
                </div>
                <h1 className="max-w-4xl text-4xl font-semibold tracking-[-0.05em] text-[var(--color-heading)] sm:text-5xl xl:text-6xl">
                  Paste widget JSON, save by command, and grow the docs over time.
                </h1>
                <p className="max-w-3xl text-base leading-8 text-[var(--color-soft)] sm:text-lg">
                  The command is treated as the widget identity. When you save the same
                  widget again with new keys, those key paths are appended into the saved
                  schema and immediately become visible in the frontend documentation.
                </p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-1">
              <StatCard
                label="Widgets"
                value={registry.widgets.length}
                detail="Unique commands currently documented in the repo-backed registry."
              />
              <StatCard
                label="Key Paths"
                value={registry.widgets.reduce((total, widget) => total + widget.fields.length, 0)}
                detail="Merged field paths discovered across every saved widget payload."
              />
              <StatCard
                label="Saved Samples"
                value={registry.widgets.reduce((total, widget) => total + widget.exampleCount, 0)}
                detail="Raw widget payloads saved into code so the schema can evolve over time."
              />
            </div>
          </div>
        </section>

        <section className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
          <WidgetImporter />

          <div className="border border-[var(--color-line)] bg-[var(--color-panel)] shadow-[var(--shadow-panel)]">
            <div className="border-b border-[var(--color-line)] px-6 py-4">
              <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--color-muted)]">
                Reference
              </div>
              <h2 className="mt-2 text-2xl font-semibold tracking-[-0.04em] text-[var(--color-heading)]">
                How it works
              </h2>
            </div>
            <div className="p-6">
              <h2 className="text-2xl font-semibold tracking-[-0.04em] text-[var(--color-heading)]">
                The two user experiences you asked for
              </h2>
              <div className="mt-5 space-y-4 text-sm leading-7 text-[var(--color-soft)]">
                <p>
                  Save a brand-new command and it becomes a new widget in the documentation UI.
                </p>
                <p>
                  Save that same command again with extra keys and only the newly observed key
                  paths are appended to the saved schema.
                </p>
                <p>
                  The raw JSON payload is also stored in the repo for now, so the code remains
                  the source of truth while we prove out the workflow.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="space-y-4">
          <div className="border border-[var(--color-line)] bg-[var(--color-panel)] px-6 py-5 shadow-[var(--shadow-panel)]">
            <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--color-muted)]">
              Current Widgets
            </div>
            <h2 className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-[var(--color-heading)]">
              Saved command registry
            </h2>
            <p className="mt-2 max-w-3xl text-sm leading-7 text-[var(--color-soft)]">
              Every card below represents one widget command. Open any widget to inspect the
              merged key paths that have been discovered so far.
            </p>
          </div>

          <WidgetRegistryList widgets={recentWidgets} />
        </section>
      </div>
    </AppShell>
  );
}
