import type { DocsWidget } from "@/lib/labs-data/types";

export function widgetHref(widget: Pick<DocsWidget, "layer" | "identifier">) {
  return `/widgets/${widget.layer}/${encodeURIComponent(widget.identifier)}`;
}
