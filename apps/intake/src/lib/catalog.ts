import fs from "node:fs";
import path from "node:path";
import { parse } from "yaml";
import type { FleetDefinition } from "./types";

let fleetsCache: FleetDefinition[] | null = null;

function catalogRoot() {
  return path.resolve(process.cwd(), "..", "..", "catalog");
}

export function getFleetCatalog(): FleetDefinition[] {
  if (fleetsCache) {
    return fleetsCache;
  }

  const filePath = path.join(catalogRoot(), "fleets.yaml");
  const raw = fs.readFileSync(filePath, "utf8");
  const parsed = parse(raw) as { fleets: FleetDefinition[] };
  fleetsCache = parsed.fleets;
  return fleetsCache;
}
