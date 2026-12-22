export const NODES = ["A", "B", "C"] as const;
export type NodeId = (typeof NODES)[number];

/**
 * How the primary copies a write. Async tells the client "saved" at once and copies later.
 * Sync tells the client "saved" only after every running replica confirms it has the copy.
 */
export type Mode = "async" | "sync";

/** Ticks a message takes between two servers. B is near A. C is far from both. */
export const LAG: Readonly<Record<NodeId, Readonly<Record<NodeId, number>>>> = {
  A: { A: 0, B: 4, C: 9 },
  B: { A: 4, B: 0, C: 7 },
  C: { A: 9, B: 7, C: 0 },
};

export type Server = { readonly up: boolean; readonly log: readonly number[] };

/** A copy carries a write to a replica. An ack carries the replica's "got it" back to the primary. */
export type Packet = {
  readonly id: number;
  readonly kind: "copy" | "ack";
  readonly write: number;
  readonly from: NodeId;
  readonly to: NodeId;
  readonly sentAt: number;
  readonly arrivesAt: number;
};

/** What the client was told about one write. */
export type Write =
  | { readonly id: number; readonly status: "waiting"; readonly waitingFor: readonly NodeId[] }
  | { readonly id: number; readonly status: "saved" }
  | { readonly id: number; readonly status: "failed" };

export type Event =
  | { readonly kind: "wrote"; readonly write: number; readonly mode: Mode }
  | { readonly kind: "saved"; readonly write: number }
  | {
      readonly kind: "failover";
      readonly crashed: NodeId;
      readonly promoted: NodeId;
      readonly lost: readonly number[];
      readonly failed: readonly number[];
    }
  | { readonly kind: "rejoined"; readonly node: NodeId; readonly discarded: readonly number[] };

export type Cluster = {
  readonly mode: Mode;
  readonly now: number;
  readonly primary: NodeId;
  readonly servers: Readonly<Record<NodeId, Server>>;
  readonly packets: readonly Packet[];
  readonly writes: readonly Write[];
  readonly nextPacket: number;
  readonly last: Event | null;
};

export type Op = { readonly kind: "write" } | { readonly kind: "tick" } | { readonly kind: "crash" } | { readonly kind: "restart" };

export const MAX_WRITES = 8;

export function start(mode: Mode): Cluster {
  const fresh: Server = { up: true, log: [] };
  return { mode, now: 0, primary: "A", servers: { A: fresh, B: fresh, C: fresh }, packets: [], writes: [], nextPacket: 0, last: null };
}

const replicas = (c: Cluster) => NODES.filter((n) => n !== c.primary && c.servers[n].up);
const withServer = (c: Cluster, n: NodeId, s: Partial<Server>): Cluster => ({ ...c, servers: { ...c.servers, [n]: { ...c.servers[n], ...s } } });

function send(c: Cluster, kind: Packet["kind"], write: number, from: NodeId, to: NodeId): Cluster {
  const p: Packet = { id: c.nextPacket, kind, write, from, to, sentAt: c.now, arrivesAt: c.now + LAG[from][to] };
  return { ...c, packets: [...c.packets, p], nextPacket: c.nextPacket + 1 };
}

/** Sends every write the primary has and `to` lacks. */
function catchUp(c: Cluster, to: NodeId): Cluster {
  const has = new Set(c.servers[to].log);
  return c.servers[c.primary].log.filter((w) => !has.has(w)).reduce((acc, w) => send(acc, "copy", w, c.primary, to), c);
}

function write(c: Cluster): Cluster {
  if (c.writes.length >= MAX_WRITES) return c;
  const id = c.writes.length + 1;
  const targets = replicas(c);
  let next = withServer(c, c.primary, { log: [...c.servers[c.primary].log, id] });
  next = targets.reduce((acc, r) => send(acc, "copy", id, c.primary, r), next);
  const w: Write = c.mode === "async" || targets.length === 0 ? { id, status: "saved" } : { id, status: "waiting", waitingFor: targets };
  return { ...next, writes: [...next.writes, w], last: { kind: "wrote", write: id, mode: c.mode } };
}

function deliver(c: Cluster, p: Packet): Cluster {
  if (p.kind === "copy") {
    const s = c.servers[p.to];
    if (!s.up || s.log.includes(p.write)) return c;
    const next = withServer(c, p.to, { log: [...s.log, p.write] });
    return c.mode === "sync" ? send(next, "ack", p.write, p.to, p.from) : next;
  }
  if (p.to !== c.primary) return c;
  let saved: number | null = null;
  const writes = c.writes.map((w): Write => {
    if (w.id !== p.write || w.status !== "waiting") return w;
    const waitingFor = w.waitingFor.filter((n) => n !== p.from);
    if (waitingFor.length > 0) return { ...w, waitingFor };
    saved = w.id;
    return { id: w.id, status: "saved" };
  });
  return { ...c, writes, last: saved === null ? c.last : { kind: "saved", write: saved } };
}

function tick(c: Cluster): Cluster {
  const now = c.now + 1;
  const due = c.packets.filter((p) => p.arrivesAt <= now);
  const rest = c.packets.filter((p) => p.arrivesAt > now);
  return due.reduce(deliver, { ...c, now, packets: rest });
}

/** Writes the client was told are saved but the current primary does not have. */
export function lostWrites(c: Cluster): readonly number[] {
  const has = new Set(c.servers[c.primary].log);
  return c.writes.flatMap((w) => (w.status === "saved" && !has.has(w.id) ? [w.id] : []));
}

/** The running server with the most writes takes over. Ties go to the server earlier in NODES. */
function pickSuccessor(c: Cluster): NodeId | null {
  const up = NODES.filter((n) => n !== c.primary && c.servers[n].up);
  return up.reduce<NodeId | null>((best, n) => (best === null || c.servers[n].log.length > c.servers[best].log.length ? n : best), null);
}

function crash(c: Cluster): Cluster {
  const promoted = pickSuccessor(c);
  if (promoted === null) return c;
  const crashed = c.primary;
  const failed = c.writes.flatMap((w) => (w.status === "waiting" ? [w.id] : []));
  let next: Cluster = {
    ...withServer(c, crashed, { up: false }),
    primary: promoted,
    packets: c.packets.filter((p) => p.from !== crashed && p.to !== crashed),
    writes: c.writes.map((w): Write => (w.status === "waiting" ? { id: w.id, status: "failed" } : w)),
  };
  next = replicas(next).reduce(catchUp, next);
  return { ...next, last: { kind: "failover", crashed, promoted, lost: lostWrites(next), failed } };
}

/** The server that crashed comes back as a replica. It throws away writes the primary never got, then catches up. */
function restart(c: Cluster): Cluster {
  const node = NODES.find((n) => !c.servers[n].up);
  if (!node) return c;
  const primaryLog = new Set(c.servers[c.primary].log);
  const old = c.servers[node].log;
  const kept = old.filter((w) => primaryLog.has(w));
  const discarded = old.filter((w) => !primaryLog.has(w));
  const next = catchUp(withServer(c, node, { up: true, log: kept }), node);
  return { ...next, last: { kind: "rejoined", node, discarded } };
}

export function apply(c: Cluster, op: Op): Cluster {
  switch (op.kind) {
    case "write":
      return write(c);
    case "tick":
      return tick(c);
    case "crash":
      return crash(c);
    case "restart":
      return restart(c);
  }
}

export const run = (c: Cluster, ops: readonly Op[]) => ops.reduce(apply, c);
export const ticks = (n: number): Op[] => Array.from({ length: n }, () => ({ kind: "tick" }) as const);
