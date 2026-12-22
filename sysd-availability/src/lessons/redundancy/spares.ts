import type { Availability } from "../shared/availability";
import { seeded } from "../failures/chain";

/**
 * A made-up record of one machine over `hours` hours: true where it was down.
 * Exactly round((1 - a) * hours) hours are down, at places picked by the seed.
 */
export function downHours(a: Availability, hours: number, seed: number): readonly boolean[] {
  const rand = seeded(seed);
  const order = [...Array(hours).keys()];
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [order[i], order[j]] = [order[j]!, order[i]!];
  }
  const down = new Set(order.slice(0, Math.round((1 - a) * hours)));
  return order.map((_, h) => down.has(h));
}

/** Machine `i` always gets the same record for a given seed, so adding a machine leaves the others alone. */
export function fleet(n: number, a: Availability, hours: number, seed: number): readonly (readonly boolean[])[] {
  return Array.from({ length: n }, (_, i) => downHours(a, hours, seed * 31 + i));
}

/** Spares in parallel: the service is down only in the hours when every machine is down. */
export function allDown(rows: readonly (readonly boolean[])[]): readonly boolean[] {
  return rows[0]?.map((_, h) => rows.every((r) => r[h])) ?? [];
}
