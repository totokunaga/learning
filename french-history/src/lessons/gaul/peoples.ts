import type { LonLat } from "../../components/geo";
import { coast } from "./polygon";

/** Caesar's three parts of Gaul, plus the Roman province he does not count among them. */
export type Part = "belgae" | "celtae" | "aquitani" | "province";
export const PARTS: readonly Part[] = ["belgae", "celtae", "aquitani", "province"];

/** Caesar's dividing lines (Gallic War 1.1), simplified, west to east or south to north. */
const SEINE_MARNE: readonly LonLat[] = [
  [1.1, 49.44], [1.7, 49.05], [2.3, 48.95], [2.9, 48.96], [3.95, 49.04], [4.36, 48.96], [4.95, 48.64], [5.14, 48.11],
  [5.33, 47.86], [6.0, 48.2], [7.0, 48.5],
];
const GARONNE: readonly LonLat[] = [[-0.7, 45.3], [-0.55, 44.85], [0.0, 44.45], [0.62, 44.2], [1.1, 44.05]];
const PROVINCE_NORTH: readonly LonLat[] = [
  [1.9, 44.1], [2.6, 43.85], [3.4, 44.1], [4.0, 44.7], [4.4, 45.1], [4.75, 45.5], [4.9, 45.8], [5.7, 45.9],
];
const PROVINCE_WEST: readonly LonLat[] = [[0.9, 43.1], [1.2, 43.5]];
const rev = (line: readonly LonLat[]) => [...line].reverse();

/** Each part as a simplified polygon. Coastal edges follow today's coastline so the parts tile the map. */
export const PART_AREAS: Record<Part, readonly LonLat[]> = {
  belgae: [
    ...coast(6, 0),
    [3.4, 51.4], [4.3, 51.7], [6.6, 51.7], [7.0, 50.94], [7.6, 50.36], [8.27, 50.0], [8.4, 49.5],
    ...coast(70, 69),
    ...rev(SEINE_MARNE),
  ],
  celtae: [...coast(6, 30), ...GARONNE, ...PROVINCE_NORTH, ...coast(62, 69), ...rev(SEINE_MARNE)],
  aquitani: [...coast(30, 39), ...PROVINCE_WEST, ...rev(GARONNE)],
  province: [...coast(39, 62), ...rev(PROVINCE_NORTH), [1.1, 44.05], ...rev(PROVINCE_WEST)],
};

export type PeopleId =
  | "parisii" | "arverni" | "aedui" | "mandubii" | "carnutes" | "bituriges" | "senones" | "sequani" | "veneti"
  | "remi" | "bellovaci" | "nervii" | "treveri" | "tarbelli" | "tectosages" | "allobroges";

/** A people of Gaul in 58 BC, placed at its main town. */
export type People = { readonly id: PeopleId; readonly part: Part; readonly town: LonLat };

export const PEOPLES: readonly People[] = [
  { id: "parisii", part: "celtae", town: [2.35, 48.85] },
  { id: "arverni", part: "celtae", town: [3.12, 45.71] },
  { id: "aedui", part: "celtae", town: [4.04, 46.92] },
  { id: "mandubii", part: "celtae", town: [4.5, 47.54] },
  { id: "carnutes", part: "celtae", town: [1.9, 47.9] },
  { id: "bituriges", part: "celtae", town: [2.4, 47.08] },
  { id: "senones", part: "celtae", town: [3.28, 48.2] },
  { id: "sequani", part: "celtae", town: [6.02, 47.24] },
  { id: "veneti", part: "celtae", town: [-2.76, 47.66] },
  { id: "remi", part: "belgae", town: [4.03, 49.26] },
  { id: "bellovaci", part: "belgae", town: [2.08, 49.43] },
  { id: "nervii", part: "belgae", town: [3.79, 50.3] },
  { id: "treveri", part: "belgae", town: [6.64, 49.75] },
  { id: "tarbelli", part: "aquitani", town: [-1.05, 43.71] },
  { id: "tectosages", part: "province", town: [1.44, 43.6] },
  { id: "allobroges", part: "province", town: [4.87, 45.53] },
];

export const MASSALIA: LonLat = [5.37, 43.3];
export const VIX: LonLat = [4.54, 47.9];

/** Massalia up the Rhône and the Saône to Vix, the way Greek wine and bronze reached Gaul around 500 BC. */
export const TRADE_ROUTE: readonly LonLat[] = [
  MASSALIA, [4.63, 43.68], [4.81, 43.95], [4.75, 44.56], [4.89, 44.93], [4.87, 45.53], [4.83, 45.76], [4.83, 46.31],
  [4.85, 46.78], VIX,
];

/** What the peoples map shows. */
export type MapView = "trade" | "peoples" | "parts";
export const MAP_VIEWS: readonly MapView[] = ["trade", "peoples", "parts"];
