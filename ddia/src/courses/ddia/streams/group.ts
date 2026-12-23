/**
 * A topic of 3 partitions, one producer, and one consumer group, advanced one tick at a time.
 * Each action returns a new state. Views only render it.
 */

export const PARTITIONS = 3;
/** The broker keeps the newest RETAIN messages of each partition and deletes older ones. */
export const RETAIN = 16;
/** The group commits its read positions every COMMIT_EVERY ticks, like Kafka's auto-commit timer. */
export const COMMIT_EVERY = 4;
/** Messages already in each partition when the demo starts. */
const HISTORY = 6;

export const CONSUMER_IDS = ["A", "B", "C", "D"] as const;
export type ConsumerId = (typeof CONSUMER_IDS)[number];
export type Speed = "fast" | "slow";

/** Messages a consumer can process per tick, in thirds of a message. Each partition gets 1 new message per tick. */
const THIRDS: Record<Speed, number> = { fast: 6, slow: 1 };

export type Member = {
  readonly id: ConsumerId;
  readonly speed: Speed;
  /** Thirds of a message saved toward the next one. */
  readonly credit: number;
};

export type Partition = {
  /** Offset of the oldest message still on disk. */
  readonly start: number;
  /** Log-end offset: the offset the next message will get. */
  readonly end: number;
  /** The group's last committed offset. A new owner starts reading here. */
  readonly committed: number;
  /** The next offset the owner will read. */
  readonly position: number;
  /** One past the highest offset any consumer has processed. Reading below it processes a message again. */
  readonly done: number;
  /** Offsets still on disk that were processed more than once. */
  readonly twice: readonly number[];
};

export type GroupState = {
  readonly tick: number;
  /** Sorted by id, so the assignment is the same whatever order they joined in. */
  readonly members: readonly Member[];
  readonly partitions: readonly Partition[];
  /** Which member reads each partition, or null when the group is empty. */
  readonly owner: readonly (ConsumerId | null)[];
  /** Messages processed a second time after a crash. */
  readonly duplicates: number;
  /** Messages deleted by the broker before the group read them. */
  readonly missed: number;
};

/** Lag as Kafka reports it: log-end offset minus the committed offset. */
export const lag = (p: Partition) => p.end - p.committed;

/** Kafka's range assignor: each member, in id order, takes the next run of partitions. Extra partitions go to the first members. */
export function assign(members: readonly ConsumerId[], partitions = PARTITIONS): (ConsumerId | null)[] {
  const owner: (ConsumerId | null)[] = Array.from({ length: partitions }, () => null);
  if (members.length === 0) return owner;
  const base = Math.floor(partitions / members.length);
  const extra = partitions % members.length;
  let p = 0;
  members.forEach((id, i) => {
    for (let k = 0; k < base + (i < extra ? 1 : 0); k++) owner[p++] = id;
  });
  return owner;
}

export function initial(): GroupState {
  const members: Member[] = [
    { id: "A", speed: "fast", credit: 0 },
    { id: "B", speed: "fast", credit: 0 },
  ];
  return {
    tick: 0,
    members,
    partitions: Array.from({ length: PARTITIONS }, () => ({
      start: 0,
      end: HISTORY,
      committed: HISTORY,
      position: HISTORY,
      done: HISTORY,
      twice: [],
    })),
    owner: assign(members.map((m) => m.id)),
    duplicates: 0,
    missed: 0,
  };
}

/** Hands the partitions out again. A partition that changes owner is read again from its committed offset. */
function rebalance(s: GroupState, members: readonly Member[], partitions: readonly Partition[]): GroupState {
  const sorted = [...members].sort((a, b) => a.id.localeCompare(b.id));
  const owner = assign(sorted.map((m) => m.id));
  return {
    ...s,
    members: sorted,
    owner,
    partitions: partitions.map((p, i) => (owner[i] === s.owner[i] ? p : { ...p, position: p.committed })),
  };
}

const commitAll = (s: GroupState, keep: (owner: ConsumerId | null) => boolean) =>
  s.partitions.map((p, i) => (keep(s.owner[i] ?? null) ? { ...p, committed: p.position } : p));

/** A new member joins. Members leave and join cleanly here, so everyone commits first and nothing is read twice. */
export function join(s: GroupState): GroupState {
  const id = CONSUMER_IDS.find((c) => !s.members.some((m) => m.id === c));
  if (!id) return s;
  return rebalance(s, [...s.members, { id, speed: "fast", credit: 0 }], commitAll(s, (o) => o !== null));
}

/**
 * A member crashes without committing. The survivors commit during the rebalance. The crashed member's
 * partitions go back to their last committed offset, so whatever it read after that commit is read again.
 */
export function crash(s: GroupState, id: ConsumerId): GroupState {
  if (!s.members.some((m) => m.id === id)) return s;
  const committed = commitAll(s, (o) => o !== null && o !== id).map((p, i) =>
    s.owner[i] === id ? { ...p, position: p.committed } : p,
  );
  return rebalance(s, s.members.filter((m) => m.id !== id), committed);
}

export function setSpeed(s: GroupState, id: ConsumerId, speed: Speed): GroupState {
  return { ...s, members: s.members.map((m) => (m.id === id ? { ...m, speed } : m)) };
}

/** One tick: the producer appends one message to each partition, members read, the group commits, and the broker deletes old messages. */
export function step(s: GroupState): GroupState {
  const tick = s.tick + 1;
  const parts = s.partitions.map((p) => ({ ...p, end: p.end + 1, twice: [...p.twice] }));
  let duplicates = s.duplicates;
  let missed = s.missed;

  const members = s.members.map((m) => {
    const mine = parts.filter((_, i) => s.owner[i] === m.id);
    let credit = m.credit + THIRDS[m.speed];
    while (credit >= 3) {
      const next = mine.reduce<(typeof parts)[number] | null>(
        (best, p) => (p.end - p.position > 0 && (!best || p.end - p.position > best.end - best.position) ? p : best),
        null,
      );
      if (!next) break;
      if (next.position < next.done) {
        duplicates++;
        next.twice.push(next.position);
      }
      next.position++;
      next.done = Math.max(next.done, next.position);
      credit -= 3;
    }
    return { ...m, credit: Math.min(credit, 2) };
  });

  const partitions = parts.map((p, i) => {
    const committed = tick % COMMIT_EVERY === 0 && s.owner[i] !== null ? p.position : p.committed;
    const start = Math.max(p.start, p.end - RETAIN);
    if (p.position < start) missed += start - p.position;
    return {
      start,
      end: p.end,
      committed: Math.max(committed, start),
      position: Math.max(p.position, start),
      done: Math.max(p.done, start),
      twice: p.twice.filter((o) => o >= start),
    };
  });

  return { ...s, tick, members, partitions, duplicates, missed };
}
