const rad = (deg: number) => (deg * Math.PI) / 180;

export const polar = (cx: number, cy: number, r: number, deg: number) => ({ x: cx + r * Math.cos(rad(deg)), y: cy + r * Math.sin(rad(deg)) });

/** An annular wedge between radii `r0` and `r1`, from angle `a0` to `a1` clockwise. */
export function wedge(cx: number, cy: number, r0: number, r1: number, a0: number, a1: number): string {
  const large = a1 - a0 > 180 ? 1 : 0;
  const p = (r: number, a: number) => {
    const { x, y } = polar(cx, cy, r, a);
    return `${x.toFixed(2)} ${y.toFixed(2)}`;
  };
  return `M${p(r1, a0)} A${r1} ${r1} 0 ${large} 1 ${p(r1, a1)} L${p(r0, a1)} A${r0} ${r0} 0 ${large} 0 ${p(r0, a0)} Z`;
}

/** An arc of radius `r` from angle `a0` to `a1` clockwise. */
export function arc(cx: number, cy: number, r: number, a0: number, a1: number): string {
  const large = a1 - a0 > 180 ? 1 : 0;
  const s = polar(cx, cy, r, a0);
  const e = polar(cx, cy, r, a1);
  return `M${s.x.toFixed(2)} ${s.y.toFixed(2)} A${r} ${r} 0 ${large} 1 ${e.x.toFixed(2)} ${e.y.toFixed(2)}`;
}

/** Real milliseconds per simulated millisecond. One turn at 7200 RPM takes about 3.3 s on screen. */
export const SLOW = 400;

export const fmtMs = (ms: number) => `${ms.toFixed(2)} ms`;
