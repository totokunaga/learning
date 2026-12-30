import type { Field } from "../shared/contour";
import type { V2 } from "../linear-algebra/plane";

/** Two round hills. Places are in kilometers and heights in meters. */
const HILLS = [
  { x: 0.9, y: 0.6, height: 300, width: 1.5 },
  { x: -1.7, y: -1.3, height: 170, width: 1 },
] as const;

export const SPAN = [-3, 3] as const;
export const LEVELS = [30, 60, 90, 120, 150, 180, 210, 240, 270] as const;

const bump = (h: (typeof HILLS)[number], x: number, y: number) => h.height * Math.exp(-((x - h.x) ** 2 + (y - h.y) ** 2) / (2 * h.width ** 2));

export const height: Field = (x, y) => HILLS.reduce((s, h) => s + bump(h, x, y), 0);

/** The two partial derivatives, in meters of climb per kilometer walked east or north. */
export const gradient = (x: number, y: number): V2 =>
  HILLS.reduce<V2>(([gx, gy], h) => {
    const b = bump(h, x, y) / h.width ** 2;
    return [gx + (h.x - x) * b, gy + (h.y - y) * b];
  }, [0, 0]);

export const unit = (degrees: number): V2 => [Math.cos((degrees * Math.PI) / 180), Math.sin((degrees * Math.PI) / 180)];

export type Walk = "flat-top" | "steepest-up" | "steepest-down" | "level" | "up" | "down";

/** How a walk in one direction compares with the steepest climb from the same place. */
export function walk([gx, gy]: V2, degrees: number): { slope: number; steepest: number; kind: Walk } {
  const [ux, uy] = unit(degrees);
  const slope = gx * ux + gy * uy;
  const steepest = Math.hypot(gx, gy);
  const share = slope / steepest;
  const kind =
    steepest < 6 ? "flat-top" : share > 0.995 ? "steepest-up" : share < -0.995 ? "steepest-down" : Math.abs(share) < 0.06 ? "level" : share > 0 ? "up" : "down";
  return { slope, steepest, kind };
}
