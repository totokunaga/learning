import { HASH_SPACE, hash16, hashRange } from "./hash";

/** Stage 1 has 4 nodes with one partition each, and sends 24 writes. */
export const NODES = 4;
export const WRITES = 24;

export type Scheme = "range" | "hash";
export type WorkloadId = "users" | "sensors" | "celebrity";

/** One partition of a key range: the first key it owns and how the stage labels it. */
type Span = { readonly from: string; readonly label: string };

type Variant = {
  readonly key: (i: number) => string;
  /** Boundaries a database would have picked to fit the data it already holds (DDIA p.202). */
  readonly spans: readonly [Span, Span, Span, Span];
};

type Workload = {
  readonly plain: Variant;
  /** The same writes after putting something that varies at the front of each key. Null when the keys are already spread. */
  readonly spread: Variant | null;
  /** Whether write i belongs to the read that the stage shows. */
  readonly inRead: (i: number) => boolean;
  /** The read asks for a range of keys. A hashed database cannot tell where a range went, so it asks every node. */
  readonly readsRange: boolean;
};

const pad = (n: number) => String(n).padStart(2, "0");

/** Six names in each of a–f, g–l, m–r and s–z, in an order that visits every range. */
const USERS = [
  "maya", "ben", "taro", "hana", "ava", "sam", "jay", "olga", "chen", "wen", "ivan", "priya",
  "dara", "vic", "lena", "nora", "eli", "yan", "gus", "ravi", "fumi", "zoe", "ines", "mia",
] as const;

/** A reading every 15 seconds from 10:30:00 on March 4, the newest day in the database. */
const time = (i: number) => `03-04 10:${pad(30 + Math.floor((i * 15) / 60))}:${pad((i * 15) % 60)}`;
/** The range read asks for 10:30:00 to 10:31:29, which is the first 6 readings. */
const READ_SENSOR_WRITES = 6;
const SENSOR_ORDER = [1, 3, 5, 7, 2, 4, 6, 8] as const;
/** A two-digit number in front of the hot key. Stepping by 37 visits every quarter of 00 to 99. */
const prefix = (i: number) => pad((i * 37 + 11) % 100);

export const WORKLOADS: Record<WorkloadId, Workload> = {
  users: {
    plain: {
      key: (i) => USERS[i % USERS.length]!,
      spans: [
        { from: "a", label: "a–f" },
        { from: "g", label: "g–l" },
        { from: "m", label: "m–r" },
        { from: "s", label: "s–z" },
      ],
    },
    spread: null,
    readsRange: true,
    inRead: (i) => {
      const name = USERS[i % USERS.length]!;
      return name >= "m" && name < "s";
    },
  },
  sensors: {
    plain: {
      key: time,
      spans: [
        { from: "03-01", label: "03-01" },
        { from: "03-02", label: "03-02" },
        { from: "03-03", label: "03-03" },
        { from: "03-04", label: "03-04" },
      ],
    },
    spread: {
      key: (i) => `s${SENSOR_ORDER[i % SENSOR_ORDER.length]} ${time(i)}`,
      spans: [
        { from: "s1", label: "s1–s2" },
        { from: "s3", label: "s3–s4" },
        { from: "s5", label: "s5–s6" },
        { from: "s7", label: "s7–s8" },
      ],
    },
    readsRange: true,
    inRead: (i) => i < READ_SENSOR_WRITES,
  },
  celebrity: {
    plain: {
      key: () => "post:9001",
      spans: [
        { from: "post:0000", label: "post:0000–2499" },
        { from: "post:2500", label: "post:2500–4999" },
        { from: "post:5000", label: "post:5000–7499" },
        { from: "post:7500", label: "post:7500–9999" },
      ],
    },
    spread: {
      key: (i) => `${prefix(i)}/post:9001`,
      spans: [
        { from: "00", label: "00/…–24/…" },
        { from: "25", label: "25/…–49/…" },
        { from: "50", label: "50/…–74/…" },
        { from: "75", label: "75/…–99/…" },
      ],
    },
    readsRange: false,
    inRead: () => true,
  },
};

export type Write = {
  readonly key: string;
  /** hash16 of the key, which the stage shows under hash partitioning. */
  readonly hash: number;
  readonly node: number;
  readonly inRead: boolean;
};

export type Choice = { readonly scheme: Scheme; readonly workload: WorkloadId; readonly spread: boolean };

const variantOf = ({ workload, spread }: Choice): Variant => {
  const w = WORKLOADS[workload];
  return spread && w.spread ? w.spread : w.plain;
};

/** Each node's label: the keys or hashes its one partition owns. */
export function spans(choice: Choice): readonly string[] {
  if (choice.scheme === "range") return variantOf(choice).spans.map((s) => s.label);
  const size = HASH_SPACE / NODES;
  return Array.from({ length: NODES }, (_, p) => `${(p * size).toLocaleString("en")}–${((p + 1) * size - 1).toLocaleString("en")}`);
}

/** The 24 writes in the order the client sends them, each with the node that stores it. */
export function writesFor(choice: Choice): readonly Write[] {
  const v = variantOf(choice);
  const bounds = v.spans.slice(1).map((s) => s.from);
  return Array.from({ length: WRITES }, (_, i) => {
    const key = v.key(i);
    const hash = hash16(key);
    const node = choice.scheme === "hash" ? hashRange(hash, NODES) : bounds.filter((b) => b <= key).length;
    return { key, hash, node, inRead: WORKLOADS[choice.workload].inRead(i) };
  });
}

/** How many of the first `sent` writes each node stored. */
export function loads(writes: readonly Write[], sent: number): number[] {
  const out = Array.from({ length: NODES }, () => 0);
  for (const w of writes.slice(0, sent)) out[w.node]!++;
  return out;
}

/** Which nodes the read has to ask, given the writes stored so far. */
export function readAsks(writes: readonly Write[], sent: number, choice: Choice): boolean[] {
  if (choice.scheme === "hash" && WORKLOADS[choice.workload].readsRange) return Array.from({ length: NODES }, () => sent > 0);
  const asked = new Set(writes.slice(0, sent).filter((w) => w.inRead).map((w) => w.node));
  return Array.from({ length: NODES }, (_, n) => asked.has(n));
}

/** How many nodes the read has to ask. */
export const readNodes = (writes: readonly Write[], sent: number, choice: Choice): number =>
  readAsks(writes, sent, choice).filter(Boolean).length;

/** A node is a hot spot when it holds at least twice its even share of the writes. */
export const HOT_FACTOR = 2;

export function hotNodes(load: readonly number[]): boolean[] {
  const total = load.reduce((a, b) => a + b, 0);
  return load.map((n) => total >= NODES && n >= (HOT_FACTOR * total) / NODES);
}
