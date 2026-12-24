/**
 * A rolling upgrade (DDIA pp. 112, 121, 129). Four servers share one database. Version 2 of the code changes the
 * record schema in one way, and the servers move to version 2 one at a time while requests keep arriving. Each request
 * reads or writes a record, and its outcome says whether old and new code understood each other.
 */
export type Change =
  /** v2 adds a field `photoURL` with a new tag number. Old records have no value, so it is optional. */
  | "addOptional"
  /** v2 adds `photoURL` and marks it required, so decoding fails when it is missing. */
  | "addRequired"
  /** v2 gives `favoriteNumber` a new tag number. */
  | "changeTag";
export const CHANGES: readonly Change[] = ["addOptional", "addRequired", "changeTag"];

export type Version = 1 | 2;
export type Kind = "write" | "read" | "update";

export type Outcome =
  /** Reader and data agree. */
  | "ok"
  /** Old code skipped a field it does not know. Forward compatibility at work. */
  | "ignored"
  /** New code filled in a default for a field old data lacks. Backward compatibility at work. */
  | "default"
  /** Old code wrote a record back and kept the field it did not understand. */
  | "kept"
  /** Old code wrote a record back and dropped the field it did not understand. */
  | "lost"
  /** The field is there under a tag number the reader does not know, so the reader sees no value. */
  | "missing"
  /** New code refused a record that lacks a required field. */
  | "error"
  /** An earlier rewrite dropped the value this reader wants, so it is gone for good. */
  | "gone";

export const BAD: ReadonlySet<Outcome> = new Set(["lost", "missing", "error", "gone"]);

export type StoredRecord = {
  readonly id: number;
  /** The record holds a `photoURL` value written by v2. */
  readonly photo: boolean;
  /** The tag number `favoriteNumber` is stored under, or null when the value was lost. */
  readonly numberTag: 2 | 4 | null;
  /** A field this record once had was dropped by a rewrite. */
  readonly damaged: boolean;
};

export type Request = {
  readonly index: number;
  /** How many servers run v2 when this request arrives. */
  readonly upgraded: number;
  readonly server: number;
  readonly version: Version;
  readonly kind: Kind;
  readonly record: number;
  readonly outcome: Outcome;
};

export const SERVERS = 4;
/** Records written by v1 before the upgrade starts. They stay in the database the whole time. */
export const OLD_RECORDS = 3;
const NUMBER_TAG: Readonly<Record<Version, 2 | 4>> = { 1: 2, 2: 4 };

type Planned = Pick<Request, "upgraded" | "server" | "kind" | "record">;

/**
 * The requests, in order. Server i runs v2 once `upgraded` > i. The script makes every pairing happen at least once:
 * old code reading new data, new code reading old data, and old code rewriting a record new code wrote (Figure 4-7).
 */
const SCRIPT: readonly Planned[] = [
  { upgraded: 0, server: 0, kind: "write", record: 4 },
  { upgraded: 0, server: 1, kind: "read", record: 1 },
  { upgraded: 1, server: 0, kind: "write", record: 5 },
  { upgraded: 1, server: 2, kind: "read", record: 5 },
  { upgraded: 1, server: 0, kind: "read", record: 2 },
  { upgraded: 1, server: 3, kind: "update", record: 5 },
  { upgraded: 2, server: 1, kind: "write", record: 6 },
  { upgraded: 2, server: 2, kind: "update", record: 6 },
  { upgraded: 2, server: 1, kind: "read", record: 5 },
  { upgraded: 2, server: 3, kind: "read", record: 3 },
  { upgraded: 3, server: 2, kind: "write", record: 7 },
  { upgraded: 3, server: 3, kind: "read", record: 7 },
  { upgraded: 3, server: 0, kind: "update", record: 1 },
  { upgraded: 3, server: 1, kind: "read", record: 4 },
  { upgraded: 4, server: 3, kind: "read", record: 2 },
  { upgraded: 4, server: 0, kind: "write", record: 8 },
  { upgraded: 4, server: 2, kind: "read", record: 6 },
  { upgraded: 4, server: 1, kind: "read", record: 3 },
];

export type Options = { readonly change: Change; readonly keepUnknown: boolean };

/** How code of version `v` fares reading `r`. */
function decode(change: Change, v: Version, r: StoredRecord): Outcome {
  if (change === "changeTag") return r.numberTag === null ? "gone" : r.numberTag === NUMBER_TAG[v] ? "ok" : "missing";
  if (v === 1) return r.photo ? "ignored" : "ok";
  if (r.photo) return "ok";
  if (r.damaged) return "gone";
  return change === "addRequired" ? "error" : "default";
}

/** What code of version `v` stores when it writes a new record. */
const fresh = (change: Change, id: number, v: Version): StoredRecord => ({
  id,
  photo: change !== "changeTag" && v === 2,
  numberTag: change === "changeTag" ? NUMBER_TAG[v] : 2,
  damaged: false,
});

/** Reads `r`, changes another field, and writes the whole record back as version `v` understands it. */
function rewrite(o: Options, v: Version, r: StoredRecord): { record: StoredRecord; outcome: Outcome } {
  const read = decode(o.change, v, r);
  if (read === "error" || read === "gone") return { record: r, outcome: read };
  if (o.change === "changeTag") {
    // The reader saw no number, so it writes none back. Keeping unknown fields saves the old copy.
    if (read === "missing") {
      const numberTag = o.keepUnknown ? r.numberTag : null;
      return { record: { ...r, numberTag, damaged: r.damaged || numberTag === null }, outcome: numberTag === null ? "lost" : "missing" };
    }
    return { record: r, outcome: "ok" };
  }
  if (v === 1 && r.photo)
    return o.keepUnknown ? { record: r, outcome: "kept" } : { record: { ...r, photo: false, damaged: true }, outcome: "lost" };
  return { record: r, outcome: read };
}

const oldRecords = (change: Change) => new Map(Array.from({ length: OLD_RECORDS }, (_, i) => [i + 1, fresh(change, i + 1, 1)] as const));

/** Applies one request to the records and says how it went. */
function apply(o: Options, records: Map<number, StoredRecord>, p: Planned): Request {
  const version: Version = p.server < p.upgraded ? 2 : 1;
  let outcome: Outcome = "ok";
  if (p.kind === "write") records.set(p.record, fresh(o.change, p.record, version));
  else if (p.kind === "read") outcome = decode(o.change, version, records.get(p.record)!);
  else {
    const r = rewrite(o, version, records.get(p.record)!);
    records.set(p.record, r.record);
    outcome = r.outcome;
  }
  return { ...p, index: 0, version, outcome };
}

/** Every request of one rolling upgrade, from all servers on v1 to all on v2. */
export function rollingUpgrade(o: Options): Request[] {
  const records = oldRecords(o.change);
  return SCRIPT.map((p, index) => ({ ...apply(o, records, p), index }));
}

export type Snapshot = {
  readonly versions: readonly Version[];
  readonly records: readonly StoredRecord[];
  readonly counts: Readonly<Record<Outcome, number>>;
  readonly last: Request | null;
};

/** The system after the first `shown` requests. */
export function replay(o: Options, shown: number): Snapshot {
  const records = oldRecords(o.change);
  const counts: Record<Outcome, number> = { ok: 0, ignored: 0, default: 0, kept: 0, lost: 0, missing: 0, error: 0, gone: 0 };
  let last: Request | null = null;
  SCRIPT.slice(0, shown).forEach((p, index) => {
    last = { ...apply(o, records, p), index };
    counts[last.outcome]++;
  });
  // A server moves to v2 as soon as the upgrade reaches it, even before it handles a request.
  const upgraded = SCRIPT[Math.min(shown, SCRIPT.length - 1)]!.upgraded;
  return {
    versions: Array.from({ length: SERVERS }, (_, i) => (i < (shown >= SCRIPT.length ? SERVERS : upgraded) ? 2 : 1)),
    records: [...records.values()],
    counts,
    last,
  };
}

export const REQUESTS = SCRIPT.length;
