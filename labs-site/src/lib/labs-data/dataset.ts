import { readFile } from "node:fs/promises";
import { cache } from "react";

import { z } from "zod";

import {
  getAppStructureDocsPath,
  getDataStructureDocsPath,
  getPortfolioStructureDocsPath,
} from "@/lib/labs-data/paths";
import type {
  DocsAllowedValue,
  DocsDataset,
  DocsField,
  DocsKey,
  DocsSchemaLayer,
  DocsWidget,
  FieldStatus,
  SchemaLayerId,
} from "@/lib/labs-data/types";

const fieldStatusSchema = z.enum(["new", "updated", "deprecated", "stable"]);

const allowedValueSchema = z.object({
  value: z.unknown(),
  label: z.string().optional().nullable(),
  meaning: z.string().optional().nullable(),
});

const fieldSchema = z.object({
  name: z.string(),
  path: z.string(),
  type: z.string(),
  required: z.boolean(),
  default: z.unknown().optional(),
  allowedValues: z.array(allowedValueSchema),
  description: z.string(),
  example: z.unknown().optional(),
  notes: z.string(),
  introducedIn: z.string(),
  status: fieldStatusSchema,
  changeNote: z.string().optional(),
  units: z.string().optional(),
  sourceKey: z.string().optional(),
  inherited: z.boolean().optional(),
  minimum: z.number().nullable().optional(),
  maximum: z.number().nullable().optional(),
  increment: z.number().nullable().optional(),
  cellLink: z.string().optional(),
});

const widgetSchema = z.object({
  id: z.string(),
  name: z.string(),
  identifier: z.string(),
  description: z.string(),
  layer: z.enum(["data-structure", "app-structure", "portfolio-structure"]),
  fields: z.array(fieldSchema),
  command: z.string().optional(),
  cluster: z.string().optional().nullable(),
  visible: z.boolean().optional(),
  sourcePath: z.string(),
  relatedKeys: z.array(z.string()),
});

const statsSchema = z.object({
  widgetCount: z.number(),
  fieldCount: z.number(),
  fieldTypes: z.array(z.tuple([z.string(), z.number()])).optional(),
  statusCounts: z.array(z.tuple([fieldStatusSchema, z.number()])).optional(),
  commandFamilies: z.array(z.tuple([z.string(), z.number()])).optional(),
  clusters: z.array(z.tuple([z.string(), z.number()])).optional(),
  visibleCount: z.number().optional(),
});

const sectionSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  count: z.number(),
});

const docsFileSchema = z.object({
  layer: z.enum(["data-structure", "app-structure", "portfolio-structure"]),
  title: z.string(),
  description: z.string(),
  templateId: z.string().optional(),
  sourceFile: z.string(),
  sections: z.array(sectionSchema).optional(),
  stats: statsSchema,
  widgets: z.array(widgetSchema),
});

async function readJson<T>(path: string): Promise<T> {
  const raw = await readFile(path, "utf-8");
  return JSON.parse(raw) as T;
}

function toAllowedValue(record: z.infer<typeof allowedValueSchema>): DocsAllowedValue {
  return {
    value: record.value,
    label: record.label ?? undefined,
    meaning: record.meaning ?? undefined,
  };
}

function toField(record: z.infer<typeof fieldSchema>): DocsField {
  return {
    name: record.name,
    path: record.path,
    type: record.type,
    required: record.required,
    default: record.default,
    allowedValues: record.allowedValues.map(toAllowedValue),
    description: record.description,
    example: record.example,
    notes: record.notes,
    introducedIn: record.introducedIn,
    status: record.status,
    changeNote: record.changeNote,
    units: record.units,
    sourceKey: record.sourceKey,
    inherited: record.inherited,
    minimum: record.minimum ?? undefined,
    maximum: record.maximum ?? undefined,
    increment: record.increment ?? undefined,
    cellLink: record.cellLink,
  };
}

function toWidget(record: z.infer<typeof widgetSchema>): DocsWidget {
  return {
    id: record.id,
    name: record.name,
    identifier: record.identifier,
    description: record.description,
    layer: record.layer,
    fields: record.fields.map(toField),
    command: record.command,
    cluster: record.cluster ?? undefined,
    visible: record.visible,
    sourcePath: record.sourcePath,
    relatedKeys: record.relatedKeys,
  };
}

function toLayerMeta(
  id: SchemaLayerId,
  doc: z.infer<typeof docsFileSchema>,
): DocsSchemaLayer {
  return {
    id,
    name: doc.title,
    slug: id,
    description: doc.description,
    sourceFile: doc.sourceFile,
    widgetCount: doc.stats.widgetCount,
    fieldCount: doc.stats.fieldCount,
    sections: doc.sections,
    stats: {
      fieldTypes: doc.stats.fieldTypes,
      statusCounts: doc.stats.statusCounts as Array<[FieldStatus, number]> | undefined,
      commandFamilies: doc.stats.commandFamilies,
      clusters: doc.stats.clusters,
      visibleCount: doc.stats.visibleCount,
    },
  };
}

function flattenDataKeys(widget: DocsWidget): DocsKey[] {
  const kind = widget.identifier.toLowerCase() === "inputs" ? "inputs" : "outputs";

  return widget.fields.map((field) => ({
    ...field,
    id: `${widget.id}:${field.path}`,
    layer: "data-structure",
    widgetIdentifier: widget.identifier,
    widgetName: widget.name,
    kind,
    sourcePath: widget.sourcePath,
  }));
}

export const getDocsDataset = cache(async (): Promise<DocsDataset> => {
  const appCwd = process.cwd();

  const [dataRaw, appRaw, portfolioRaw] = await Promise.all([
    readJson<unknown>(getDataStructureDocsPath(appCwd)),
    readJson<unknown>(getAppStructureDocsPath(appCwd)),
    readJson<unknown>(getPortfolioStructureDocsPath(appCwd)),
  ]);

  const dataDocs = docsFileSchema.parse(dataRaw);
  const appDocs = docsFileSchema.parse(appRaw);
  const portfolioDocs = docsFileSchema.parse(portfolioRaw);

  const dataWidgets = dataDocs.widgets.map(toWidget);
  const appWidgets = appDocs.widgets.map(toWidget);
  const portfolioWidgets = portfolioDocs.widgets.map(toWidget);

  return {
    templateId: dataDocs.templateId,
    layers: [
      toLayerMeta("data-structure", dataDocs),
      toLayerMeta("app-structure", appDocs),
      toLayerMeta("portfolio-structure", portfolioDocs),
    ],
    widgets: [...dataWidgets, ...appWidgets, ...portfolioWidgets],
    keys: dataWidgets.flatMap(flattenDataKeys),
  };
});
