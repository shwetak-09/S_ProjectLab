import { readFile, writeFile } from "node:fs/promises";
import { cache } from "react";

import { z } from "zod";

import { getWidgetRegistryPath } from "@/lib/labs-data/paths";
import type {
  WidgetRegistryData,
  WidgetRegistryField,
  WidgetRegistryWidget,
} from "@/lib/widget-registry/types";

const rawWidgetSchema = z
  .object({
    Command: z.string(),
  })
  .catchall(z.unknown());

const appStructureSchema = z.object({
  ID: z.string().optional(),
  MENU: z.array(rawWidgetSchema),
});

function inferType(value: unknown): string {
  if (value === null) return "null";
  if (Array.isArray(value)) return "array";
  if (typeof value === "boolean") return "boolean";
  if (typeof value === "number") return Number.isInteger(value) ? "integer" : "number";
  if (typeof value === "string") return "string";
  if (typeof value === "object") return "object";
  return typeof value;
}

function fieldNameFromPath(path: string): string {
  const segments = path.split(".");
  return segments[segments.length - 1] ?? path;
}

function toExampleValue(value: unknown): unknown {
  if (value === null) return null;
  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
    return value;
  }
  return null;
}

function dedupeUnknown(values: unknown[]): unknown[] {
  const seen = new Set<string>();
  const result: unknown[] = [];

  for (const value of values) {
    const key = JSON.stringify(value);
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(value);
  }

  return result;
}

function sortFields(fields: WidgetRegistryField[]) {
  return [...fields].sort((a, b) => a.path.localeCompare(b.path));
}

function collectObservedFields(input: Record<string, unknown>): WidgetRegistryField[] {
  const fields = new Map<string, WidgetRegistryField>();
  const now = new Date().toISOString();

  const upsert = (path: string, value: unknown) => {
    const type = inferType(value);
    const exampleValue = toExampleValue(value);
    const existing = fields.get(path);

    if (!existing) {
      fields.set(path, {
        path,
        name: fieldNameFromPath(path),
        types: [type],
        examples: exampleValue === null ? [] : [exampleValue],
        source: path.startsWith("Parameters") ? "parameters" : "top-level",
        seenCount: 1,
        addedAt: now,
        updatedAt: now,
        status: "new",
      });
      return;
    }

    existing.types = Array.from(new Set([...existing.types, type])).sort((a, b) =>
      a.localeCompare(b),
    );
    existing.examples = dedupeUnknown([
      ...existing.examples,
      ...(exampleValue === null ? [] : [exampleValue]),
    ]).slice(0, 5);
    existing.seenCount += 1;
    existing.updatedAt = now;
  };

  const visit = (value: unknown, path: string) => {
    upsert(path, value);

    if (Array.isArray(value)) {
      for (const item of value) {
        visit(item, `${path}[]`);
      }
      return;
    }

    if (!value || typeof value !== "object") return;

    for (const [key, nested] of Object.entries(value)) {
      visit(nested, `${path}.${key}`);
    }
  };

  for (const [key, value] of Object.entries(input)) {
    if (key === "Command") continue;
    visit(value, key);
  }

  return sortFields(Array.from(fields.values()));
}

function mergeField(existing: WidgetRegistryField, incoming: WidgetRegistryField): WidgetRegistryField {
  return {
    ...existing,
    name: existing.name || incoming.name,
    types: Array.from(new Set([...existing.types, ...incoming.types])).sort((a, b) =>
      a.localeCompare(b),
    ),
    examples: dedupeUnknown([...existing.examples, ...incoming.examples]).slice(0, 5),
    source: existing.source,
    seenCount: existing.seenCount + 1,
    updatedAt: new Date().toISOString(),
    status: "stable",
  };
}

function mergeWidget(
  existing: WidgetRegistryWidget | undefined,
  rawWidget: Record<string, unknown>,
): {
  widget: WidgetRegistryWidget;
  newFields: WidgetRegistryField[];
  existing: boolean;
} {
  const now = new Date().toISOString();
  const command = String(rawWidget.Command);
  const observedFields = collectObservedFields(rawWidget);

  if (!existing) {
    return {
      widget: {
        command,
        latestId: typeof rawWidget.ID === "string" ? rawWidget.ID : undefined,
        latestMenuId: typeof rawWidget.menuID === "string" ? rawWidget.menuID : undefined,
        latestDisplay: typeof rawWidget.Display === "string" ? rawWidget.Display : undefined,
        visible: typeof rawWidget.Visible === "boolean" ? rawWidget.Visible : undefined,
        exampleCount: 1,
        createdAt: now,
        updatedAt: now,
        fields: observedFields,
        examples: [rawWidget],
      },
      newFields: observedFields,
      existing: false,
    };
  }

  const existingFieldMap = new Map(existing.fields.map((field) => [field.path, field]));
  const newFields: WidgetRegistryField[] = [];
  const mergedFields: WidgetRegistryField[] = [];

  for (const field of observedFields) {
    const current = existingFieldMap.get(field.path);
    if (!current) {
      newFields.push(field);
      mergedFields.push(field);
      continue;
    }

    mergedFields.push(mergeField(current, field));
    existingFieldMap.delete(field.path);
  }

  for (const field of existingFieldMap.values()) {
    mergedFields.push(field);
  }

  return {
    widget: {
      ...existing,
      latestId: typeof rawWidget.ID === "string" ? rawWidget.ID : existing.latestId,
      latestMenuId: typeof rawWidget.menuID === "string" ? rawWidget.menuID : existing.latestMenuId,
      latestDisplay:
        typeof rawWidget.Display === "string" ? rawWidget.Display : existing.latestDisplay,
      visible: typeof rawWidget.Visible === "boolean" ? rawWidget.Visible : existing.visible,
      exampleCount: existing.exampleCount + 1,
      updatedAt: now,
      fields: sortFields(mergedFields),
      examples: dedupeUnknown([...existing.examples, rawWidget]).slice(-10),
    },
    newFields,
    existing: true,
  };
}

function buildNextRegistry(
  widgets: WidgetRegistryWidget[],
): WidgetRegistryData {
  return {
    widgets: widgets.sort((a, b) => a.command.localeCompare(b.command)),
    updatedAt: new Date().toISOString(),
  };
}

async function readRegistryFile(appCwd: string): Promise<WidgetRegistryData> {
  const path = getWidgetRegistryPath(appCwd);
  const raw = await readFile(path, "utf-8");
  return JSON.parse(raw) as WidgetRegistryData;
}

export const getWidgetRegistry = cache(async (): Promise<WidgetRegistryData> => {
  const registry = await readRegistryFile(process.cwd());
  return {
    ...registry,
    widgets: [...registry.widgets].sort((a, b) => a.command.localeCompare(b.command)),
  };
});

export async function saveWidgetJson(input: { appCwd: string; widgetJson: string }) {
  const parsed = rawWidgetSchema.parse(JSON.parse(input.widgetJson)) as Record<string, unknown>;
  const filePath = getWidgetRegistryPath(input.appCwd);
  const registry = await readRegistryFile(input.appCwd);
  const currentWidget = registry.widgets.find((widget) => widget.command === parsed.Command);
  const merged = mergeWidget(currentWidget, parsed);

  const widgets = currentWidget
    ? registry.widgets.map((widget) =>
        widget.command === merged.widget.command ? merged.widget : widget,
      )
    : [...registry.widgets, merged.widget];

  const nextRegistry = buildNextRegistry(widgets);

  await writeFile(filePath, `${JSON.stringify(nextRegistry, null, 2)}\n`, "utf-8");

  return {
    widget: merged.widget,
    newFields: merged.newFields,
    existingWidget: merged.existing,
  };
}

export async function saveAppStructureJson(input: {
  appCwd: string;
  appStructureJson: string;
}) {
  const parsed = appStructureSchema.parse(
    JSON.parse(input.appStructureJson),
  ) as z.infer<typeof appStructureSchema>;
  const filePath = getWidgetRegistryPath(input.appCwd);
  const registry = await readRegistryFile(input.appCwd);

  let widgets = [...registry.widgets];
  let newWidgetCount = 0;
  let updatedWidgetCount = 0;
  let newFieldCount = 0;
  const touchedCommands = new Set<string>();

  for (const menuWidget of parsed.MENU) {
    const currentWidget = widgets.find((widget) => widget.command === menuWidget.Command);
    const merged = mergeWidget(
      currentWidget,
      menuWidget as Record<string, unknown>,
    );

    touchedCommands.add(merged.widget.command);
    newFieldCount += merged.newFields.length;

    if (merged.existing) {
      updatedWidgetCount += 1;
      widgets = widgets.map((widget) =>
        widget.command === merged.widget.command ? merged.widget : widget,
      );
    } else {
      newWidgetCount += 1;
      widgets = [...widgets, merged.widget];
    }
  }

  const nextRegistry = buildNextRegistry(widgets);
  await writeFile(filePath, `${JSON.stringify(nextRegistry, null, 2)}\n`, "utf-8");

  return {
    templateId: parsed.ID,
    widgetsProcessed: parsed.MENU.length,
    newWidgetCount,
    updatedWidgetCount,
    newFieldCount,
    touchedCommands: Array.from(touchedCommands).sort((a, b) => a.localeCompare(b)),
  };
}
