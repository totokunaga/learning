import { hash16, hashRange } from "./hash";

export type IndexKind = "local" | "global";
export type Operation = "search" | "write";

export const PARTITION_STEPS = [1, 2, 5, 10, 20, 50, 100] as const;

/** Each partition is slow 1 time in 100, so its p99 is the slow time. The Tail at Scale (CACM, February 2013) uses this case. */
export const SLOW_CHANCE = 0.01;

/** The used-car site of DDIA p.206: the search is color:red, and the new listing is a red Honda. */
const SEARCH_TERM = "color:red";
const NEW_CAR = { id: "car:734", terms: ["color:red", "make:honda"] } as const;

const partitionOf = (key: string, partitions: number) => hashRange(hash16(key), partitions);

/** One partition an operation has to ask, and the keys it reads or writes there. */
export type Ask = { readonly partition: number; readonly keys: readonly string[] };

/**
 * The partitions one operation has to ask. A local index sits next to the cars it covers, so a search asks every
 * partition and a write asks one. A global index is split by term, so a search asks the term's partition and a
 * write asks the car's partition plus one per term (DDIA pp.206–209).
 */
export function asks(kind: IndexKind, op: Operation, partitions: number): readonly Ask[] {
  if (op === "search") {
    if (kind === "local") return Array.from({ length: partitions }, (_, partition) => ({ partition, keys: [SEARCH_TERM] }));
    return [{ partition: partitionOf(SEARCH_TERM, partitions), keys: [SEARCH_TERM] }];
  }
  const car = partitionOf(NEW_CAR.id, partitions);
  if (kind === "local") return [{ partition: car, keys: [NEW_CAR.id, ...NEW_CAR.terms] }];
  const byPartition = new Map<number, string[]>([[car, [NEW_CAR.id]]]);
  for (const term of NEW_CAR.terms) {
    const p = partitionOf(term, partitions);
    byPartition.set(p, [...(byPartition.get(p) ?? []), term]);
  }
  return [...byPartition].map(([partition, keys]) => ({ partition, keys })).sort((x, y) => x.partition - y.partition);
}

export const touched = (kind: IndexKind, op: Operation, partitions: number): readonly number[] =>
  asks(kind, op, partitions).map((a) => a.partition);

/** The chance that at least one of `requests` parallel requests is slow, so the whole operation is slow. */
export const slowChance = (requests: number, slow = SLOW_CHANCE) => 1 - (1 - slow) ** requests;
