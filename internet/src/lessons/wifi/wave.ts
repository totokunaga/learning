export type Bit = 0 | 1;

/** What the radio changes to show a bit: how tall the wave is, or which way up it is. */
export type Keying = "amplitude" | "phase";

export const BANDS = ["2.4", "5"] as const;
export type Band = (typeof BANDS)[number];
export const BAND_GHZ: Record<Band, number> = { "2.4": 2.4, "5": 5 };

const LIGHT_M_PER_S = 299_792_458;

export function wavelengthCm(ghz: number): number {
  return (LIGHT_M_PER_S / (ghz * 1e9)) * 100;
}

/** The small height a 0 gets when the radio changes amplitude. */
const LOW = 0.3;

export type Sample = { t: number; y: number; ref: number };

/**
 * The carrier with one bit per symbol. `t` counts symbols. The drawing pretends each symbol lasts 1 nanosecond,
 * so a 2.4 GHz wave makes 2.4 wiggles per symbol. `ref` is the plain carrier the receiver compares against.
 */
export function waveform(bits: readonly Bit[], keying: Keying, ghz: number, perSymbol = 48): readonly Sample[] {
  const out: Sample[] = [];
  const n = bits.length * perSymbol;
  for (let k = 0; k <= n; k++) {
    const t = k / perSymbol;
    const bit = bits[Math.min(bits.length - 1, Math.floor(t))]!;
    const ref = Math.sin(2 * Math.PI * ghz * t);
    const y = keying === "phase" ? (bit ? ref : -ref) : (bit ? 1 : LOW) * ref;
    out.push({ t, y, ref });
  }
  return out;
}

/** The receiver's side: for each symbol, compare the wave with the plain carrier and decide 0 or 1. */
export function demodulate(samples: readonly Sample[], symbols: number, keying: Keying): readonly Bit[] {
  const sums = Array.from({ length: symbols }, () => ({ match: 0, power: 0 }));
  for (const s of samples) {
    const i = Math.min(symbols - 1, Math.floor(s.t));
    sums[i]!.match += s.y * s.ref;
    sums[i]!.power += s.ref * s.ref;
  }
  return sums.map(({ match, power }) => {
    const gain = match / power;
    return (keying === "phase" ? gain > 0 : gain > (1 + LOW) / 2) ? 1 : 0;
  });
}
