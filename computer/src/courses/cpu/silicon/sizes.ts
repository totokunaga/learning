export type ThingId = "hair" | "cell" | "bacterium" | "virus" | "fin" | "atom";

export type Thing = { readonly id: ThingId; readonly sizeNm: number; readonly color: string };

/** Biggest first. Each smaller thing is drawn on the front of the one before it. */
export const THINGS: readonly Thing[] = [
  { id: "hair", sizeNm: 80_000, color: "#d6a77a" },
  { id: "cell", sizeNm: 7_000, color: "#c03c3c" },
  { id: "bacterium", sizeNm: 1_000, color: "#4ade80" },
  { id: "virus", sizeNm: 100, color: "#a78bfa" },
  { id: "fin", sizeNm: 5, color: "#5eead4" },
  { id: "atom", sizeNm: 0.2, color: "#38bdf8" },
];

export const MAX_VIEW_NM = 250_000;
export const MIN_VIEW_NM = 1;

/** How wide the view is at zoom `z`, from 0 (all the way out) to 1 (all the way in). Each step of `z` multiplies the zoom by the same factor. */
export const viewNm = (z: number) => MAX_VIEW_NM * (MIN_VIEW_NM / MAX_VIEW_NM) ** z;

export function formatNm(nm: number): string {
  const [value, unit] = nm >= 1e6 ? [nm / 1e6, "mm"] : nm >= 1e3 ? [nm / 1e3, "µm"] : [nm, "nm"];
  const shown = value >= 10 ? Math.round(value) : Number(value.toPrecision(2));
  return `${shown.toLocaleString("en-US")} ${unit}`;
}

/** The longest 1, 2 or 5 times a power of ten that is at most `max`. */
export function niceLength(max: number): number {
  const p = 10 ** Math.floor(Math.log10(max));
  return [5 * p, 2 * p, p].find((v) => v <= max) ?? p;
}
