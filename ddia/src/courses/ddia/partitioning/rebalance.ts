import { fnv1a32, hash16, hashRange } from "./hash";

export type Strategy = "modN" | "fixed";

export const PARTITIONS = 12;
export const KEYS_PER_PARTITION = 5;
export const MIN_NODES = 3;
export const MAX_NODES = 6;
export const START_NODES = 4;

export type Key = { readonly name: string; readonly hash: number; readonly partition: number };

/** 60 keys, 5 in each of the 12 hash ranges, so every partition is the same size on screen. */
export const KEYS: readonly Key[] = (() => {
  const out: Key[] = [];
  const count = Array.from({ length: PARTITIONS }, () => 0);
  for (let i = 0; out.length < PARTITIONS * KEYS_PER_PARTITION; i++) {
    const name = `user${i}`;
    const partition = hashRange(hash16(name), PARTITIONS);
    if (count[partition]! >= KEYS_PER_PARTITION) continue;
    count[partition]!++;
    out.push({ name, hash: fnv1a32(name), partition });
  }
  return out;
})();

/** `owner[p]` is the node that holds partition p. Only the fixed-partition strategy has one. */
export type Cluster =
  | { readonly strategy: "modN"; readonly nodes: number }
  | { readonly strategy: "fixed"; readonly nodes: number; readonly owner: readonly number[] };

export function initial(strategy: Strategy, nodes = START_NODES): Cluster {
  return strategy === "modN"
    ? { strategy, nodes }
    : { strategy, nodes, owner: Array.from({ length: PARTITIONS }, (_, p) => p % nodes) };
}

/** Partitions per node, for nodes 0 to `nodes - 1`. Partitions on other nodes are not counted. */
const counts = (owner: readonly number[], nodes: number) => {
  const c = Array.from({ length: nodes }, () => 0);
  for (const n of owner) if (n < nodes) c[n]!++;
  return c;
};

/** Node `nodes` joins and takes partitions from the busiest nodes until it has its share (DDIA p.210, Figure 6-6). */
export function addNode(owner: readonly number[], nodes: number): number[] {
  const next = [...owner];
  const share = Math.floor(next.length / (nodes + 1));
  for (let taken = 0; taken < share; taken++) {
    const c = counts(next, nodes);
    const busiest = c.indexOf(Math.max(...c));
    next[next.lastIndexOf(busiest)] = nodes;
  }
  return next;
}

/** The last node leaves, and each of its partitions goes to the node with the fewest. */
export function removeNode(owner: readonly number[], nodes: number): number[] {
  const next = [...owner];
  const leaving = nodes - 1;
  for (let p = 0; p < next.length; p++) {
    if (next[p] !== leaving) continue;
    const c = counts(next, leaving);
    next[p] = c.indexOf(Math.min(...c));
  }
  return next;
}

export function resize(c: Cluster, nodes: number): Cluster {
  const n = Math.min(MAX_NODES, Math.max(MIN_NODES, nodes));
  if (c.strategy === "modN") return { strategy: "modN", nodes: n };
  let owner = c.owner;
  for (let k = c.nodes; k < n; k++) owner = addNode(owner, k);
  for (let k = c.nodes; k > n; k--) owner = removeNode(owner, k);
  return { strategy: "fixed", nodes: n, owner };
}

/** The node each of the 60 keys lives on: hash(key) mod N, or the owner of the key's partition. */
export function placement(c: Cluster): number[] {
  return KEYS.map((k) => (c.strategy === "modN" ? k.hash % c.nodes : c.owner[k.partition]!));
}

/** How many keys live on a different node in `after` than in `before`. */
export function moved(before: Cluster, after: Cluster): number {
  const a = placement(before);
  return placement(after).filter((n, i) => n !== a[i]).length;
}

/** Keys per node, for the tower heights and the even-split check. */
export function keysPerNode(c: Cluster): number[] {
  return counts(placement(c), c.nodes);
}
