export type ScaleKind = "linear" | "log";
export type Domain = readonly [number, number];

/** Maps a data value to a pixel, and back. */
export function scale(domain: Domain, pixels: Domain, kind: ScaleKind = "linear") {
  const f = kind === "log" ? Math.log10 : (v: number) => v;
  const g = kind === "log" ? (v: number) => 10 ** v : (v: number) => v;
  const [a, b] = [f(domain[0]), f(domain[1])];
  const [p, q] = pixels;
  return {
    to: (v: number) => p + ((f(v) - a) / (b - a)) * (q - p),
    from: (px: number) => g(a + ((px - p) / (q - p)) * (b - a)),
  };
}

/** Round numbers that cover the domain: about `n` of them on a linear scale, or powers of ten on a log scale. */
export function ticks([a, b]: Domain, n = 5, kind: ScaleKind = "linear"): number[] {
  if (kind === "log") {
    const [lo, hi] = [Math.ceil(Math.log10(a) - 1e-9), Math.floor(Math.log10(b) + 1e-9)];
    const every = Math.max(1, Math.ceil((hi - lo + 1) / n));
    const out: number[] = [];
    for (let e = lo; e <= hi; e += every) out.push(10 ** e);
    return out;
  }
  const raw = (b - a) / n;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 5, 10].map((m) => m * mag).find((s) => s >= raw * 0.999)!;
  const out: number[] = [];
  for (let k = Math.ceil(a / step - 1e-9); k * step <= b + step * 1e-9; k++) out.push(Number((k * step).toPrecision(12)));
  return out;
}

const SUPER = "⁰¹²³⁴⁵⁶⁷⁸⁹";
export const powerOfTen = (v: number) => {
  const e = Math.round(Math.log10(v));
  return `10${e < 0 ? "⁻" : ""}${[...String(Math.abs(e))].map((d) => SUPER[Number(d)]).join("")}`;
};
/** A share as a percent: a whole one such as 42%, or 4.2% with `digits` 1. */
export const percent = (v: number, digits = 0) => `${digits ? (v * 100).toFixed(digits) : Math.round(v * 100)}%`;
/** A probability with more detail near 0: 100%, 42%, 4.2%, <0.1%, or 0%. */
export const finePercent = (p: number) => (p >= 0.995 ? "100%" : p >= 0.1 ? percent(p) : p >= 0.001 ? percent(p, 1) : p > 0 ? "<0.1%" : "0%");
/** A short axis number, such as 0.5, 1,200, or −3. */
export const plain = (v: number) => v.toLocaleString("en-US", { maximumFractionDigits: 3 }).replace("-", "−");
/** Like `plain`, rounded to at most two decimals, such as 0.25 or −1.5. */
export const twoDecimals = (v: number) => plain(Number(v.toFixed(2)));
/** A positive amount for prose: one decimal below 100, such as 1.7 or 45.3, and a whole number from there, such as 124,097. */
export const amount = (v: number) => (v >= 100 ? plain(Math.round(v)) : v.toFixed(1));
/** The English words for a count: `one` for 1, else `many`, such as "word" and "words" or "is" and "are". `many` defaults to `one` plus s. Japanese needs none. */
export const plural = (n: number, one: string, many = `${one}s`) => (n === 1 ? one : many);
