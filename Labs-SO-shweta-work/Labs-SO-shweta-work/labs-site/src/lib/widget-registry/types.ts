export type WidgetRegistryField = {
  path: string;
  name: string;
  types: string[];
  examples: unknown[];
  source: "top-level" | "parameters";
  seenCount: number;
  addedAt: string;
  updatedAt: string;
  status: "new" | "stable";
};

export type WidgetRegistryWidget = {
  command: string;
  latestId?: string;
  latestMenuId?: string;
  latestDisplay?: string;
  visible?: boolean;
  exampleCount: number;
  createdAt: string;
  updatedAt: string;
  fields: WidgetRegistryField[];
  examples: unknown[];
};

export type WidgetRegistryData = {
  widgets: WidgetRegistryWidget[];
  updatedAt: string | null;
};
