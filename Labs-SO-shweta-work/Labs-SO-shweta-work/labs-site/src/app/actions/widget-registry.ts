"use server";

import { revalidatePath } from "next/cache";
import { ZodError } from "zod";

import { saveAppStructureJson, saveWidgetJson } from "@/lib/widget-registry/store";
import type { WidgetRegistryWidget } from "@/lib/widget-registry/types";

export type SaveWidgetState = {
  widgetJson: string;
  mode?: "widget" | "app-structure";
  error?: string;
  message?: string;
  savedWidget?: WidgetRegistryWidget;
  newFieldCount?: number;
  existingWidget?: boolean;
  templateId?: string;
  widgetsProcessed?: number;
  newWidgetCount?: number;
  updatedWidgetCount?: number;
  touchedCommands?: string[];
};

export async function saveWidgetAction(
  _previousState: SaveWidgetState,
  formData: FormData,
): Promise<SaveWidgetState> {
  const widgetJson = String(formData.get("widgetJson") || "").trim();
  const mode = String(formData.get("mode") || "widget") as "widget" | "app-structure";

  if (!widgetJson) {
    return {
      widgetJson,
      mode,
      error: "Paste a widget JSON payload before saving.",
    };
  }

  try {
    if (mode === "app-structure") {
      const result = await saveAppStructureJson({
        appCwd: process.cwd(),
        appStructureJson: widgetJson,
      });

      revalidatePath("/");
      revalidatePath("/widgets");
      for (const command of result.touchedCommands) {
        revalidatePath(`/widgets/${encodeURIComponent(command)}`);
      }

      return {
        widgetJson: "",
        mode,
        message: `Saved template${result.templateId ? ` ${result.templateId}` : ""}. Processed ${result.widgetsProcessed} widget payloads, added ${result.newWidgetCount} new widget(s), and discovered ${result.newFieldCount} new key path(s).`,
        templateId: result.templateId,
        widgetsProcessed: result.widgetsProcessed,
        newWidgetCount: result.newWidgetCount,
        updatedWidgetCount: result.updatedWidgetCount,
        newFieldCount: result.newFieldCount,
        touchedCommands: result.touchedCommands,
      };
    }

    const result = await saveWidgetJson({
      appCwd: process.cwd(),
      widgetJson,
    });

    revalidatePath("/");
    revalidatePath("/widgets");
    revalidatePath(`/widgets/${encodeURIComponent(result.widget.command)}`);

    return {
      widgetJson: "",
      mode,
      message: result.existingWidget
        ? result.newFields.length > 0
          ? `Saved. Added ${result.newFields.length} new key path(s) to ${result.widget.command}.`
          : `Saved. No new keys were found for ${result.widget.command}.`
        : `Saved. Created a new widget entry for ${result.widget.command}.`,
      savedWidget: result.widget,
      newFieldCount: result.newFields.length,
      existingWidget: result.existingWidget,
    };
  } catch (error) {
    const message =
      error instanceof SyntaxError
        ? "The pasted content is not valid JSON."
        : error instanceof ZodError
          ? error.issues[0]?.message || "The pasted JSON does not look like a widget payload."
          : error instanceof Error
            ? error.message
            : "Unable to save the widget JSON.";

    return {
      widgetJson,
      mode,
      error: message,
    };
  }
}
