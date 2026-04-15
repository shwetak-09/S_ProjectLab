import path from "node:path";

export function getRepoRootFromAppCwd(appCwd: string) {
  return path.resolve(appCwd, "..");
}

export function getRelevantDataDir(appCwd: string) {
  return path.join(getRepoRootFromAppCwd(appCwd), "relavent-data");
}

export function getDataStructurePath(appCwd: string) {
  return path.join(getRelevantDataDir(appCwd), "data-structure.json");
}

export function getAppStructurePath(appCwd: string) {
  return path.join(getRelevantDataDir(appCwd), "app-structure.json");
}

export function getPortfolioStructurePath(appCwd: string) {
  return path.join(getRelevantDataDir(appCwd), "portfolio-structure.json");
}

export function getDataStructureDocsPath(appCwd: string) {
  return path.join(getRelevantDataDir(appCwd), "data-structure-docs.json");
}

export function getAppStructureDocsPath(appCwd: string) {
  return path.join(getRelevantDataDir(appCwd), "app-structure-docs.json");
}

export function getPortfolioStructureDocsPath(appCwd: string) {
  return path.join(getRelevantDataDir(appCwd), "portfolio-structure-docs.json");
}

export function getWidgetRegistryPath(appCwd: string) {
  return path.join(getRelevantDataDir(appCwd), "widget-registry.json");
}
