"use client";

import Link from "next/link";
import { useActionState } from "react";

import { saveWidgetAction, type SaveWidgetState } from "@/app/actions/widget-registry";

const initialState: SaveWidgetState = {
  widgetJson: "",
  mode: "widget",
};

export function WidgetImporter() {
  const [state, action] = useActionState(saveWidgetAction, initialState);

  return (
    <section className="border border-[var(--color-line)] bg-[var(--color-panel)] shadow-[var(--shadow-panel)]">
      <div className="border-b border-[var(--color-line)] px-6 py-4">
        <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--color-muted)]">
          Action
        </div>
        <div className="mt-1 text-sm font-semibold uppercase tracking-[0.08em] text-[var(--color-heading)]">
          Save Widget JSON
        </div>
      </div>
      <div className="p-6">
        <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--color-muted)]">
          Workspace
        </div>
        <h2 className="mt-3 text-4xl font-semibold tracking-[-0.04em] text-[var(--color-heading)]">
          Paste a widget or a full app structure and press save
        </h2>
        <p className="mt-3 max-w-3xl text-[15px] leading-7 text-[var(--color-soft)]">
          The app groups widgets by <span className="font-mono">Command</span>. You can paste one
          widget payload or an entire app structure with a <span className="font-mono">MENU</span>
          array. Existing widgets are checked automatically, new keys are appended, and new widgets
          are added to the library when needed.
        </p>

        <form action={action} className="mt-6 space-y-4">
          <div className="flex flex-wrap gap-3">
            <label className="inline-flex items-center gap-2 border border-[var(--color-line)] bg-[var(--color-panel-muted)] px-3 py-2 text-sm text-[var(--color-heading)]">
              <input
                type="radio"
                name="mode"
                value="widget"
                defaultChecked={(state.mode ?? "widget") === "widget"}
                className="accent-[var(--color-accent)]"
              />
              Single widget
            </label>
            <label className="inline-flex items-center gap-2 border border-[var(--color-line)] bg-[var(--color-panel-muted)] px-3 py-2 text-sm text-[var(--color-heading)]">
              <input
                type="radio"
                name="mode"
                value="app-structure"
                defaultChecked={state.mode === "app-structure"}
                className="accent-[var(--color-accent)]"
              />
              Full app structure
            </label>
          </div>

          <textarea
            name="widgetJson"
            defaultValue={state.widgetJson}
            placeholder='{"ID":"EliLillyTemplateCohort3","MENU":[{"ID":"Description","Command":"DESCRIPTION","Parameters":{},"Visible":false}]}'
            className="min-h-[360px] w-full border border-[var(--color-line)] bg-[var(--color-panel-muted)] px-4 py-4 font-mono text-sm leading-7 text-[var(--color-heading)] outline-none transition focus:border-[var(--color-primary-600)] focus:bg-white"
          />

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              className="bg-[var(--color-accent)] px-5 py-3 text-sm font-semibold uppercase tracking-[0.08em] text-white transition-colors hover:bg-[#8f1619]"
            >
              Save Widget
            </button>
            {state.savedWidget ? (
              <Link
                href={`/widgets/${encodeURIComponent(state.savedWidget.command)}`}
                className="border border-[var(--color-line)] bg-[var(--color-panel-muted)] px-5 py-3 text-sm font-semibold uppercase tracking-[0.08em] text-[var(--color-heading)] transition-colors hover:bg-[var(--color-selected)]"
              >
                Open {state.savedWidget.command}
              </Link>
            ) : null}
          </div>

          {state.widgetsProcessed !== undefined ? (
            <div className="border border-[var(--color-line)] bg-[var(--color-panel-muted)] px-4 py-3 text-sm text-[var(--color-soft)]">
              Processed {state.widgetsProcessed} widget payloads. New widgets: {state.newWidgetCount ?? 0}. Updated widgets: {state.updatedWidgetCount ?? 0}. New key paths: {state.newFieldCount ?? 0}.
            </div>
          ) : null}

          {state.error ? (
            <div className="border border-[var(--color-danger)] bg-[var(--color-danger-soft)] px-4 py-3 text-sm text-[var(--color-danger)]">
              {state.error}
            </div>
          ) : null}

          {state.message ? (
            <div className="border border-[var(--color-line)] bg-[var(--color-panel-muted)] px-4 py-3 text-sm text-[var(--color-soft)]">
              {state.message}
            </div>
          ) : null}
        </form>
      </div>
    </section>
  );
}
