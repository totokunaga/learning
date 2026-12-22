import type { LonLat } from "../../components/geo";
import type { Year } from "../era";
import { coast } from "../gaul/polygon";

/** Areas of late Roman and early Frankish Gaul, simplified. They tile today's mainland, and some reach past its borders. */
export type RegionId =
  | "north" | "rhine" | "seine" | "armorica" | "aquitaine" | "central" | "septimania" | "provence" | "burgundy" | "alsace"
  | "hispania";

/** Who rules an area. */
export type Power =
  | "rome" | "syagrius" | "franks" | "rhineFranks" | "visigoths" | "burgundians" | "alamanni" | "bretons" | "ostrogoths";

export const POWERS: readonly Power[] = [
  "rome", "syagrius", "franks", "rhineFranks", "visigoths", "burgundians", "alamanni", "bretons", "ostrogoths",
];

const LOIRE: readonly LonLat[] = [[-1.55, 47.22], [-0.55, 47.45], [0.69, 47.43], [1.1, 47.45]];
const UPPER_LOIRE: readonly LonLat[] = [[1.1, 47.45], [1.33, 47.56], [1.9, 47.85], [2.9, 47.5], [3.3, 47.6]];
const SOMME: readonly LonLat[] = [[4.9, 49.9], [3.2, 49.9], [2.3, 49.95]];
const MEUSE: readonly LonLat[] = [[5.3, 48.4], [5.0, 49.5], [4.9, 49.9]];
const ARDENNES: readonly LonLat[] = [[4.9, 49.9], [5.4, 50.2], [5.7, 50.6], [5.7, 51.7]];
const BURGUNDY_NORTH: readonly LonLat[] = [[3.3, 47.6], [4.6, 48.1], [5.3, 48.4], [6.85, 47.8]];
const VOSGES: readonly LonLat[] = [[6.85, 47.8], [7.0, 48.2], [7.2, 48.6], [7.4, 49.0]];
const MASSIF_EAST: readonly LonLat[] = [[3.3, 47.6], [3.5, 46.9], [3.9, 46.2], [4.0, 45.5], [4.3, 44.4]];
const CEVENNES: readonly LonLat[] = [[4.3, 44.4], [3.5, 44.1], [2.7, 43.75]];
const MASSIF_WEST: readonly LonLat[] = [[2.7, 43.75], [1.9, 44.3], [1.3, 45.2], [0.9, 45.9], [1.0, 46.6], [1.1, 47.45]];
const CORBIERES: readonly LonLat[] = [[2.0, 42.4], [2.1, 43.0], [2.6, 43.4], [2.7, 43.75]];
const DURANCE: readonly LonLat[] = [[7.0, 44.25], [6.2, 44.35], [5.2, 44.25], [4.75, 44.15]];
const LOWER_RHONE: readonly LonLat[] = [[4.3, 44.4], [4.75, 44.15], [4.58, 43.85], [4.6, 43.4]];
const RHINE: readonly LonLat[] = [[5.7, 51.7], [6.6, 51.7], [7.0, 50.94], [7.6, 50.36], [8.27, 50.0], [8.4, 49.5], [8.2, 48.97]];
const BRITTANY_MARCH: readonly LonLat[] = [[-2.3, 47.6], [-1.9, 48.1]];
const rev = (line: readonly LonLat[]) => [...line].reverse();

export const REGIONS: Record<RegionId, readonly LonLat[]> = {
  north: [...coast(4, 0), [3.4, 51.4], [4.3, 51.7], ...rev(ARDENNES), ...SOMME.slice(1)],
  seine: [
    ...coast(4, 14), ...rev(BRITTANY_MARCH), ...coast(24, 25), ...LOIRE, ...UPPER_LOIRE.slice(1), ...BURGUNDY_NORTH.slice(1, 3),
    ...MEUSE.slice(1), ...SOMME.slice(1),
  ],
  armorica: [...coast(14, 24), ...BRITTANY_MARCH],
  aquitaine: [...coast(25, 41), ...CORBIERES.slice(1), ...MASSIF_WEST.slice(1), ...rev(LOIRE).slice(1)],
  central: [...UPPER_LOIRE, ...MASSIF_EAST.slice(1), ...CEVENNES.slice(1), ...MASSIF_WEST.slice(1, -1)],
  septimania: [...coast(41, 48), ...rev(LOWER_RHONE).slice(1), ...CEVENNES.slice(1), ...rev(CORBIERES).slice(1, -1)],
  provence: [...coast(48, 57), ...DURANCE.slice(1), [4.58, 43.85]],
  burgundy: [...BURGUNDY_NORTH, ...coast(66, 57), ...DURANCE.slice(1), [4.3, 44.4], ...rev(MASSIF_EAST).slice(1, -1)],
  alsace: [...coast(70, 66), ...VOSGES],
  rhine: [...RHINE, ...rev(VOSGES), ...BURGUNDY_NORTH.slice(2, 3), ...MEUSE.slice(1), ...ARDENNES.slice(1, -1)],
  hispania: [[-5.6, 43.55], ...coast(35, 43), [3.2, 41.95], [2.2, 41.35], [1.4, 41.1], [-5.6, 41.1]],
};

export const REGION_IDS = Object.keys(REGIONS) as RegionId[];

/** Gaul around AD 400: Roman everywhere. */
const START: Record<RegionId, Power> = Object.fromEntries(REGION_IDS.map((r) => [r, "rome"])) as Record<RegionId, Power>;

export type Change = { readonly year: Year; readonly region: RegionId; readonly to: Power };

/** Who took each area, and by about when. Sorted by year. */
export const CHANGES: readonly Change[] = [
  { year: 418, region: "aquitaine", to: "visigoths" },
  { year: 443, region: "burgundy", to: "burgundians" },
  { year: 445, region: "north", to: "franks" },
  { year: 455, region: "alsace", to: "alamanni" },
  { year: 460, region: "rhine", to: "rhineFranks" },
  { year: 460, region: "armorica", to: "bretons" },
  { year: 461, region: "seine", to: "syagrius" },
  { year: 462, region: "septimania", to: "visigoths" },
  { year: 475, region: "central", to: "visigoths" },
  { year: 476, region: "provence", to: "visigoths" },
  { year: 476, region: "hispania", to: "visigoths" },
  { year: 486, region: "seine", to: "franks" },
  { year: 506, region: "alsace", to: "franks" },
  { year: 507, region: "aquitaine", to: "franks" },
  { year: 507, region: "central", to: "franks" },
  { year: 508, region: "provence", to: "ostrogoths" },
  { year: 509, region: "rhine", to: "franks" },
  { year: 534, region: "burgundy", to: "franks" },
  { year: 536, region: "provence", to: "franks" },
];

/** Who holds every area in a given year. */
export function mapAt(year: Year): Record<RegionId, Power> {
  const out = { ...START };
  for (const c of CHANGES) if (c.year <= year) out[c.region] = c.to;
  return out;
}

export const holderAt = (region: RegionId, year: Year): Power => mapAt(year)[region];

/** The powers that hold land in a given year, in legend order. */
export const powersAt = (year: Year): readonly Power[] => {
  const held = new Set(Object.values(mapAt(year)));
  return POWERS.filter((p) => held.has(p));
};

/** How many areas a power holds. */
export const countAt = (power: Power, year: Year) => Object.values(mapAt(year)).filter((p) => p === power).length;
