import { CORSICA, type LonLat } from "../../components/geo";
import type { Year } from "../era";

export type RegionId =
  | "alsace"
  | "strasbourg"
  | "artois"
  | "roussillon"
  | "flanders"
  | "franche-comte"
  | "lorraine"
  | "savoy"
  | "nice"
  | "avignon"
  | "corsica";

/**
 * Lands inside today's border that were not part of the kingdom when Louis XIV became king in 1643, with the
 * year each one became French. Outlines are rough, and small enclaves are left out.
 */
export type Region = { readonly id: RegionId; readonly joined: Year; readonly outline: readonly LonLat[] };

export const REGIONS: readonly Region[] = [
  { id: "alsace", joined: 1648, outline: [[7.0, 47.5], [7.58, 47.58], [7.55, 48.1], [7.8, 48.6], [8.2, 48.97], [7.65, 49.08], [7.3, 48.95], [7.2, 48.5], [7.05, 48.1], [6.85, 47.75]] },
  { id: "strasbourg", joined: 1681, outline: [[7.62, 48.5], [7.9, 48.5], [7.9, 48.68], [7.62, 48.68]] },
  { id: "artois", joined: 1659, outline: [[1.95, 50.72], [2.45, 50.78], [2.75, 50.62], [3.05, 50.45], [3.1, 50.2], [2.75, 50.05], [2.2, 50.1], [1.9, 50.3]] },
  { id: "roussillon", joined: 1659, outline: [[1.72, 42.5], [2.0, 42.4], [2.5, 42.35], [3.17, 42.44], [3.05, 42.8], [2.4, 42.85], [1.95, 42.75]] },
  { id: "flanders", joined: 1668, outline: [[2.1, 51.0], [2.55, 51.09], [3.1, 50.78], [4.15, 49.95], [3.55, 50.02], [3.1, 50.2], [3.05, 50.45], [2.75, 50.62], [2.45, 50.78], [2.05, 50.85]] },
  { id: "franche-comte", joined: 1678, outline: [[5.4, 47.85], [6.0, 47.95], [6.6, 47.75], [6.95, 47.45], [6.45, 46.95], [6.1, 46.45], [5.85, 46.3], [5.3, 46.5], [5.25, 47.1]] },
  { id: "lorraine", joined: 1766, outline: [[5.45, 48.3], [5.75, 48.95], [6.4, 49.2], [7.0, 49.1], [7.3, 48.95], [7.2, 48.5], [7.05, 48.1], [6.6, 47.85], [6.0, 47.95], [5.6, 48.0]] },
  { id: "savoy", joined: 1860, outline: [[5.75, 45.3], [5.62, 45.65], [5.85, 46.05], [6.1, 46.2], [6.8, 46.42], [6.85, 45.83], [7.1, 45.25], [6.6, 45.1], [6.15, 45.2]] },
  { id: "nice", joined: 1860, outline: [[7.2, 43.66], [7.27, 43.7], [7.5, 43.78], [7.65, 44.15], [7.0, 44.25], [6.9, 44.05], [7.1, 43.85]] },
  { id: "avignon", joined: 1791, outline: [[4.78, 43.92], [5.05, 43.9], [5.3, 44.05], [5.35, 44.35], [4.95, 44.4], [4.8, 44.2]] },
  { id: "corsica", joined: 1768, outline: CORSICA },
];

export const isFrench = (r: Region, year: Year) => year >= r.joined;

export type StepId = "accession" | "westphalia" | "pyrenees" | "aix" | "nijmegen" | "strasbourg" | "ryswick" | "utrecht";

/** The stops on the map, in date order. A step gains the regions whose `joined` year it shares. */
export const STEPS: readonly { readonly id: StepId; readonly year: Year }[] = [
  { id: "accession", year: 1643 },
  { id: "westphalia", year: 1648 },
  { id: "pyrenees", year: 1659 },
  { id: "aix", year: 1668 },
  { id: "nijmegen", year: 1678 },
  { id: "strasbourg", year: 1681 },
  { id: "ryswick", year: 1697 },
  { id: "utrecht", year: 1713 },
];

export const gainsAt = (year: Year): readonly Region[] => REGIONS.filter((r) => r.joined === year);

/** The center of a region's outline, for its label and for the army's route from Paris. */
export function centerOf(r: Region): LonLat {
  const n = r.outline.length;
  return [r.outline.reduce((s, p) => s + p[0], 0) / n, r.outline.reduce((s, p) => s + p[1], 0) / n];
}

export type WarId = "thirty-years" | "spain" | "devolution" | "dutch" | "reunions" | "nine-years" | "spanish-succession";

/** France's wars during Louis XIV's reign. `to` is the year the war ended. */
export const WARS: readonly { readonly id: WarId; readonly from: Year; readonly to: Year }[] = [
  { id: "thirty-years", from: 1635, to: 1648 },
  { id: "spain", from: 1635, to: 1659 },
  { id: "devolution", from: 1667, to: 1668 },
  { id: "dutch", from: 1672, to: 1678 },
  { id: "reunions", from: 1683, to: 1684 },
  { id: "nine-years", from: 1688, to: 1697 },
  { id: "spanish-succession", from: 1701, to: 1714 },
];

/** Years between `from` and `to` that France spent at war, with overlapping wars counted once. */
export function yearsAtWar(from: Year, to: Year): number {
  let total = 0;
  for (let y = from; y < to; y++) if (WARS.some((w) => w.from <= y && y < w.to)) total++;
  return total;
}
