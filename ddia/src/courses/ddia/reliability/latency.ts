import { mulberry32 } from "./random";

/**
 * Response times of a backend service, in milliseconds. Most calls take about 30 ms.
 * One call in 100 hits a pause (a garbage collection, a lost packet, a disk read) and takes 300 to 1,000 ms.
 * The shape is made up. Real services have their own, so measure yours.
 */
export const SLOW_SHARE = 0.01;

function gaussian(rng: () => number): number {
  return Math.sqrt(-2 * Math.log(1 - rng())) * Math.cos(2 * Math.PI * rng());
}

export function backendCall(rng: () => number): number {
  if (rng() < SLOW_SHARE) return 300 + rng() * 700;
  return Math.min(250, 30 * Math.exp(0.35 * gaussian(rng)));
}

/** A page waits for the slowest of its `calls` backend calls, made in parallel. */
export function pageLoads(calls: number, pages: number, seed = 11): number[] {
  const rng = mulberry32(seed);
  const out: number[] = [];
  for (let i = 0; i < pages; i++) {
    let slowest = 0;
    for (let c = 0; c < calls; c++) slowest = Math.max(slowest, backendCall(rng));
    out.push(slowest);
  }
  return out;
}

/** Nearest-rank percentile: sort, then take the value that `p` percent of samples are at or below. */
export function percentile(sorted: readonly number[], p: number): number {
  const rank = Math.ceil((p / 100) * sorted.length);
  return sorted[Math.min(sorted.length, Math.max(1, rank)) - 1]!;
}

/** The chance that a page with `calls` backend calls meets at least one slow call. */
export const slowPageShare = (calls: number, slowShare = SLOW_SHARE) => 1 - (1 - slowShare) ** calls;

export const SLOW_MS = 250;

export type Summary = { readonly sorted: readonly number[]; readonly p50: number; readonly p99: number; readonly p999: number; readonly mean: number; readonly slow: number };

export function summarize(times: readonly number[]): Summary {
  const sorted = [...times].sort((a, b) => a - b);
  const mean = sorted.reduce((s, x) => s + x, 0) / sorted.length;
  return {
    sorted,
    p50: percentile(sorted, 50),
    p99: percentile(sorted, 99),
    p999: percentile(sorted, 99.9),
    mean,
    slow: sorted.filter((x) => x > SLOW_MS).length / sorted.length,
  };
}
