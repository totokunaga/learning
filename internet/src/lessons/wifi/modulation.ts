export const MODS = ["bpsk", "qpsk", "qam16", "qam64", "qam256", "qam1024"] as const;
export type Mod = (typeof MODS)[number];

export const POINTS: Record<Mod, number> = { bpsk: 2, qpsk: 4, qam16: 16, qam64: 64, qam256: 256, qam1024: 1024 };

export const bitsPerSymbol = (mod: Mod) => Math.log2(POINTS[mod]);

export type Point = { i: number; q: number };

/** The ideal points of a modulation, scaled so the average point has energy 1. */
export function constellation(mod: Mod): readonly Point[] {
  if (mod === "bpsk") return [{ i: -1, q: 0 }, { i: 1, q: 0 }];
  const side = Math.sqrt(POINTS[mod]);
  const scale = 1 / Math.sqrt((2 * (POINTS[mod] - 1)) / 3);
  const out: Point[] = [];
  for (let r = 0; r < side; r++)
    for (let c = 0; c < side; c++) out.push({ i: (2 * c - side + 1) * scale, q: (side - 1 - 2 * r) * scale });
  return out;
}

/** The ideal point closest to a received point, found one axis at a time. */
function decide(mod: Mod, p: Point): number {
  if (mod === "bpsk") return p.i >= 0 ? 1 : 0;
  const side = Math.sqrt(POINTS[mod]);
  const scale = 1 / Math.sqrt((2 * (POINTS[mod] - 1)) / 3);
  const level = (x: number) => Math.max(0, Math.min(side - 1, Math.round((x / scale + side - 1) / 2)));
  const c = level(p.i);
  const r = side - 1 - level(p.q);
  return r * side + c;
}

/** Q(x), the chance that standard Gaussian noise is larger than x. Abramowitz and Stegun 7.1.26. */
function q(x: number): number {
  const z = x / Math.SQRT2;
  const t = 1 / (1 + 0.3275911 * z);
  const erfc = t * (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429)))) * Math.exp(-z * z);
  return erfc / 2;
}

/** Textbook symbol error rate with no error-correcting code, for a signal-to-noise ratio per symbol. */
export function symbolErrorRate(mod: Mod, snrDb: number): number {
  const snr = 10 ** (snrDb / 10);
  if (mod === "bpsk") return q(Math.sqrt(2 * snr));
  const m = POINTS[mod];
  const axis = 2 * (1 - 1 / Math.sqrt(m)) * q(Math.sqrt((3 * snr) / (m - 1)));
  return 1 - (1 - axis) ** 2;
}

/** A link counts as usable when about 1 symbol in 100 or fewer comes out wrong. */
export const MAX_ERROR_RATE = 0.01;

/** The lowest SNR at which a modulation keeps its error rate at MAX_ERROR_RATE. */
export function minSnrDb(mod: Mod): number {
  let lo = -10;
  let hi = 60;
  for (let k = 0; k < 60; k++) {
    const mid = (lo + hi) / 2;
    if (symbolErrorRate(mod, mid) > MAX_ERROR_RATE) lo = mid;
    else hi = mid;
  }
  return hi;
}

const MIN_SNR: Record<Mod, number> = Object.fromEntries(MODS.map((m) => [m, minSnrDb(m)])) as Record<Mod, number>;
export const requiredSnrDb = (mod: Mod) => MIN_SNR[mod];

/** What the radios do: the modulation with the most bits per symbol that the signal can still carry. */
export function pickModulation(snrDb: number): Mod | null {
  return [...MODS].reverse().find((m) => MIN_SNR[m] <= snrDb) ?? null;
}

/**
 * A simple indoor model for 5 GHz: 20 dBm from the router, free-space loss over the first meter,
 * then loss that grows with distance as it does through walls (exponent 3.5), against a noise floor of -90 dBm.
 */
export function snrAtDistance(meters: number, ghz = 5): number {
  const firstMeter = 20 * Math.log10((4 * Math.PI * ghz * 1e9) / 299_792_458);
  return 20 - firstMeter - 35 * Math.log10(Math.max(1, meters)) + 90;
}

export type Received = { sent: number; got: Point; wrong: boolean };

/** `count` random symbols plus Gaussian noise. The same seed gives the same symbols and the same noise directions. */
export function noisyPoints(mod: Mod, snrDb: number, seed: number, count = 400): readonly Received[] {
  const ideal = constellation(mod);
  const sigma = Math.sqrt(1 / (2 * 10 ** (snrDb / 10)));
  let s = seed >>> 0 || 1;
  const rand = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let x = s;
    x = Math.imul(x ^ (x >>> 15), x | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 2 ** 32;
  };
  const out: Received[] = [];
  for (let k = 0; k < count; k++) {
    const sent = Math.floor(rand() * ideal.length);
    const r = Math.sqrt(-2 * Math.log(1 - rand()));
    const a = 2 * Math.PI * rand();
    const p = ideal[sent]!;
    const got = { i: p.i + sigma * r * Math.cos(a), q: p.q + sigma * r * Math.sin(a) };
    out.push({ sent, got, wrong: decide(mod, got) !== sent });
  }
  return out;
}
