/** The parts of Chambord a student can click, and where each idea came from. */
export type PartId = "towers" | "plan" | "staircase" | "roof" | "salamander";
export type Origin = "italian" | "french" | "both";

export const PARTS: readonly { readonly id: PartId; readonly origin: Origin }[] = [
  { id: "towers", origin: "french" },
  { id: "plan", origin: "italian" },
  { id: "staircase", origin: "italian" },
  { id: "roof", origin: "both" },
  { id: "salamander", origin: "french" },
];

/**
 * The double staircase as two helices around one core. Flight B starts half a turn after flight A, so at every
 * height the two flights sit on opposite sides of the core. Units are arbitrary but shared by radius and height.
 */
export const HELIX = { radius: 1, height: 6, turns: 2 } as const;

export type Flight = "a" | "b";
export type Point3 = { readonly x: number; readonly y: number; readonly z: number };

const pitch = HELIX.height / HELIX.turns;

/** A point on a flight at height `h`, from 0 at the ground floor to HELIX.height at the top. */
export function onFlight(flight: Flight, h: number): Point3 {
  const angle = (2 * Math.PI * h) / pitch + (flight === "b" ? Math.PI : 0);
  return { x: HELIX.radius * Math.cos(angle), y: HELIX.radius * Math.sin(angle), z: h };
}

/**
 * Two people on the staircase at time `t` in [0, 1]: one climbs flight A from the bottom, the other walks down
 * flight B from the top.
 */
export function climbers(t: number): { readonly up: Point3; readonly down: Point3 } {
  const s = Math.min(1, Math.max(0, t));
  return { up: onFlight("a", s * HELIX.height), down: onFlight("b", (1 - s) * HELIX.height) };
}

export const distance = (p: Point3, q: Point3) => Math.hypot(p.x - q.x, p.y - q.y, p.z - q.z);

