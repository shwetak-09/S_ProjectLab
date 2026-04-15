export type SchemaLayerId = "data-structure" | "app-structure" | "portfolio-structure";

export type FieldStatus = "new" | "updated" | "deprecated" | "stable";

export type DocsAllowedValue = {
  value: unknown;
  label?: string;
  meaning?: string;
};

export type DocsField = {
  name: string;
  path: string;
  type: string;
  required: boolean;
  default?: unknown;
  allowedValues: DocsAllowedValue[];
  description: string;
  example?: unknown;
  notes: string;
  introducedIn: string;
  status: FieldStatus;
  changeNote?: string;
  units?: string;
  sourceKey?: string;
  inherited?: boolean;
  minimum?: number | null;
  maximum?: number | null;
  increment?: number | null;
  cellLink?: string;
};

export type DocsWidget = {
  id: string;
  name: string;
  identifier: string;
  description: string;
  layer: SchemaLayerId;
  fields: DocsField[];
  command?: string;
  cluster?: string;
  visible?: boolean;
  sourcePath: string;
  relatedKeys: string[];
};

export type DocsKey = DocsField & {
  id: string;
  layer: "data-structure";
  widgetIdentifier: string;
  widgetName: string;
  kind: "inputs" | "outputs";
  sourcePath: string;
};

export type DocsSchemaLayer = {
  id: SchemaLayerId;
  name: string;
  slug: string;
  description: string;
  sourceFile: string;
  widgetCount: number;
  fieldCount: number;
  sections?: Array<{
    id: string;
    title: string;
    description: string;
    count: number;
  }>;
  stats?: {
    fieldTypes?: Array<[string, number]>;
    statusCounts?: Array<[FieldStatus, number]>;
    commandFamilies?: Array<[string, number]>;
    clusters?: Array<[string, number]>;
    visibleCount?: number;
  };
};

export type DocsDataset = {
  templateId?: string;
  layers: DocsSchemaLayer[];
  widgets: DocsWidget[];
  keys: DocsKey[];
};
