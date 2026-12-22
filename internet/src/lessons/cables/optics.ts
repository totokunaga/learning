/** Typical refractive indices of a glass fiber's core and cladding. */
export const CORE_N = 1.47;
export const CLADDING_N = 1.46;

const rad = (deg: number) => (deg * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;

/** The angle from the wall's normal beyond which light cannot leave (Snell's law with a 90° exit angle). */
export function criticalAngleDeg(n1 = CORE_N, n2 = CLADDING_N): number {
  return deg(Math.asin(n2 / n1));
}

/** The steepest angle to the fiber's axis that stays trapped. */
export function maxAxisAngleDeg(n1 = CORE_N, n2 = CLADDING_N): number {
  return 90 - criticalAngleDeg(n1, n2);
}

/** Snell's law, n1 sin θ1 = n2 sin θ2. Returns null when no light gets through: total internal reflection. */
export function refractDeg(incidenceDeg: number, n1 = CORE_N, n2 = CLADDING_N): number | null {
  const s = (n1 / n2) * Math.sin(rad(incidenceDeg));
  return s >= 1 ? null : deg(Math.asin(s));
}

/** The share of light that bounces back from the wall, from the Fresnel equations for unpolarized light. */
export function reflectance(incidenceDeg: number, n1 = CORE_N, n2 = CLADDING_N): number {
  const out = refractDeg(incidenceDeg, n1, n2);
  if (out === null) return 1;
  const ci = Math.cos(rad(incidenceDeg));
  const ct = Math.cos(rad(out));
  const rs = (n1 * ci - n2 * ct) / (n1 * ci + n2 * ct);
  const rp = (n2 * ci - n1 * ct) / (n2 * ci + n1 * ct);
  return (rs * rs + rp * rp) / 2;
}

export type Bounce = {
  x: number;
  /** +1 for the top wall, -1 for the bottom wall. */
  wall: 1 | -1;
  /** Share of the starting light still in the core after this bounce. */
  left: number;
  /** Share of the starting light that leaves the core here. */
  lost: number;
  /** Angle of the escaping light from the wall's normal, or null when nothing escapes. */
  outDeg: number | null;
};

/**
 * Follows a ray that starts on the axis at `axisDeg` to it, through a core of half-width `half`, for `length` units.
 * Light at this angle hits the wall at 90° minus `axisDeg` from the normal.
 */
export function trace(axisDeg: number, length: number, half: number): readonly Bounce[] {
  if (axisDeg <= 0) return [];
  const run = half / Math.tan(rad(axisDeg));
  const incidence = 90 - axisDeg;
  const r = reflectance(incidence);
  const outDeg = refractDeg(incidence);
  const out: Bounce[] = [];
  let left = 1;
  for (let k = 0, x = run; x <= length; k++, x += 2 * run) {
    const lost = left * (1 - r);
    left *= r;
    out.push({ x, wall: k % 2 === 0 ? 1 : -1, left, lost, outDeg });
  }
  return out;
}

const LIGHT_KM_PER_S = 299_792.458;
export const speedInGlassKmPerS = (n = CORE_N) => LIGHT_KM_PER_S / n;
