/**
 * Leaderless replication with quorums, as in Amazon's Dynamo. Every request goes to all n replicas.
 * A write succeeds when w of them store it, and a read keeps the newest of the first r answers.
 */

export const N = 5;

export type Op =
  | {
      readonly kind: "write";
      readonly id: number;
      readonly ok: boolean;
      readonly version: number;
      /** Replicas that were up and got the request. */
      readonly sent: readonly number[];
      /** The first w replicas to answer. They store the new version; the slower ones stay stale. */
      readonly stored: readonly number[];
    }
  | {
      readonly kind: "read";
      readonly id: number;
      readonly ok: boolean;
      readonly sent: readonly number[];
      /** The first r replicas to answer. */
      readonly answered: readonly number[];
      /** The newest version among the answers. */
      readonly value: number;
      /** Whether that is the newest version any write has stored. */
      readonly fresh: boolean;
      /** Answering replicas that had an older version and got the newer one written back. */
      readonly repaired: readonly number[];
    };

export type Quorum = {
  readonly w: number;
  readonly r: number;
  readonly up: readonly boolean[];
  readonly versions: readonly number[];
  /** The newest version a successful write stored. */
  readonly latest: number;
  readonly seed: number;
  /** How many reads and writes have run, so each op gets a new id. */
  readonly ops: number;
  readonly last: Op | null;
};

export function create(w = 3, r = 3): Quorum {
  return { w, r, up: Array(N).fill(true), versions: Array(N).fill(1), latest: 1, seed: 7, ops: 0, last: null };
}

/** The up replicas in the order their answers arrive, from a seeded shuffle so the demo can be replayed. */
function answerOrder(q: Quorum): { order: number[]; seed: number } {
  let seed = q.seed;
  const rand = () => {
    seed = (seed * 1103515245 + 12345) % 2 ** 31;
    return seed / 2 ** 31;
  };
  const order = q.up.flatMap((u, i) => (u ? [i] : []));
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [order[i], order[j]] = [order[j]!, order[i]!];
  }
  return { order, seed };
}

const upCount = (q: Quorum) => q.up.filter(Boolean).length;
export const canWrite = (q: Quorum) => upCount(q) >= q.w;
export const canRead = (q: Quorum) => upCount(q) >= q.r;
/** Every read set shares a replica with every write set exactly when w + r > n. */
export const overlaps = (q: Pick<Quorum, "w" | "r">) => q.w + q.r > N;

export function write(q: Quorum): Quorum {
  const { order, seed } = answerOrder(q);
  const id = q.ops + 1;
  const version = q.latest + 1;
  if (order.length < q.w) return { ...q, seed, ops: id, last: { kind: "write", id, ok: false, version, sent: order, stored: [] } };
  const stored = order.slice(0, q.w);
  return {
    ...q,
    seed,
    ops: id,
    latest: version,
    versions: q.versions.map((v, i) => (stored.includes(i) ? version : v)),
    last: { kind: "write", id, ok: true, version, sent: order, stored },
  };
}

export function read(q: Quorum): Quorum {
  const { order, seed } = answerOrder(q);
  const id = q.ops + 1;
  if (order.length < q.r)
    return { ...q, seed, ops: id, last: { kind: "read", id, ok: false, sent: order, answered: [], value: 0, fresh: false, repaired: [] } };
  const answered = order.slice(0, q.r);
  const value = Math.max(...answered.map((i) => q.versions[i]!));
  const repaired = answered.filter((i) => q.versions[i]! < value);
  return {
    ...q,
    seed,
    ops: id,
    versions: q.versions.map((v, i) => (repaired.includes(i) ? value : v)),
    last: { kind: "read", id, ok: true, sent: order, answered, value, fresh: value === q.latest, repaired },
  };
}

export const toggle = (q: Quorum, i: number): Quorum => ({ ...q, up: q.up.map((u, j) => (j === i ? !u : u)), last: null });

export const setW = (q: Quorum, w: number): Quorum => ({ ...q, w: Math.min(N, Math.max(1, w)), last: null });
export const setR = (q: Quorum, r: number): Quorum => ({ ...q, r: Math.min(N, Math.max(1, r)), last: null });
