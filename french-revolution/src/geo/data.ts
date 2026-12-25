import type { Bi } from "../i18n";
import type { ExclusionId, RiverId } from "./names";
import type { LonLat } from "./project";
import type { ViewId } from "./views";

/** A modern French department, cut to the view. `at` is its center, for a label. */
export type Department = { code: string; name: Bi; d: string; at: LonLat };

/**
 * One view's map, as `bun run geo` writes it to `generated/<view>.json`. Every path is in the
 * view's SVG units (see `projection`), so it draws without projecting anything at run time.
 * A layer the view does not cover is an empty string, an empty list, or null.
 */
export type ViewData = {
  land: string;
  lakes: string;
  /** `label` is where to write the river's name: x, y, and the angle of the text in degrees. */
  rivers: readonly { id: RiverId; d: string; label: readonly [x: number, y: number, angle: number] | null }[];
  /** Today's borders between countries, as open lines. */
  borders: string;
  departments: readonly Department[];
  /** France in 1789, approximated on modern department boundaries, and the lands inside today's France it did not include. */
  kingdom1789: { d: string; excluded: readonly { id: ExclusionId; d: string; at: LonLat }[] } | null;
  /** City views: today's Seine and Marne, drawn on top of the land. */
  water: string;
  /** City views: the Farmers-General wall, approximated by today's Métro lines 2 and 6. */
  wall: string;
};

/**
 * One chunk per view, so a lesson downloads only the maps it shows. Plain dynamic imports, not
 * import.meta.glob, so that Bun scripts such as scripts/shots.ts can load the lessons too.
 */
const FILES: Record<ViewId, () => Promise<{ default: unknown }>> = {
  france: () => import("./generated/france.json"),
  northeast: () => import("./generated/northeast.json"),
  europe: () => import("./generated/europe.json"),
  mediterranean: () => import("./generated/mediterranean.json"),
  caribbean: () => import("./generated/caribbean.json"),
  paris: () => import("./generated/paris.json"),
  "paris-versailles": () => import("./generated/paris-versailles.json"),
};
const loaded = new Map<ViewId, ViewData>();

/** A view's map once it has been loaded, or null before that. */
export const loadedView = (id: ViewId): ViewData | null => loaded.get(id) ?? null;

/** Loads a view's map. scripts/geo.ts writes each file from a ViewData, so the JSON needs no other check. */
export async function loadView(id: ViewId): Promise<ViewData> {
  const hit = loaded.get(id);
  if (hit) return hit;
  const data = (await FILES[id]()).default as ViewData;
  loaded.set(id, data);
  return data;
}
