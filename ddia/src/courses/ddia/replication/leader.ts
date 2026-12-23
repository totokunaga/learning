/**
 * Single-leader replication with three nodes and one client, in simulated milliseconds.
 * The client sends writes to the leader, the leader streams them to its followers, and
 * synchronous followers must answer before the leader tells the client a write is done.
 */

export type NodeId = 0 | 1 | 2;
export const NODES: readonly NodeId[] = [0, 1, 2];
export type Place = NodeId | "client";
export type Mode = "sync" | "async";

export type Node = {
  /** The write numbers this node has applied, in order. */
  readonly log: readonly number[];
  readonly up: boolean;
  /** Whether the leader waits for this node's answer. Ignored while the node leads. */
  readonly mode: Mode;
  /** Whether this node's network link works. A cut link drops every packet to or from the node. */
  readonly linked: boolean;
  /** The longest log this node has reported to the current leader. */
  readonly acked: number;
};

type Wire = { readonly id: number; readonly from: Place; readonly to: Place; readonly sentAt: number; readonly arriveAt: number };

export type Packet = Wire &
  (
    | { readonly kind: "request"; readonly write: number }
    | { readonly kind: "ok"; readonly write: number; readonly startedAt: number }
    | { readonly kind: "replicate"; readonly writes: readonly number[] }
    | { readonly kind: "ack"; readonly upTo: number }
  );

/** A write the leader has stored but not yet confirmed to the client. */
type Waiting = { readonly write: number; readonly startedAt: number };

export type Sim = {
  readonly now: number;
  /** null while the followers wait out the timeout after the leader crashed. */
  readonly leader: NodeId | null;
  readonly nodes: readonly Node[];
  readonly packets: readonly Packet[];
  readonly waiting: readonly Waiting[];
  /** Writes the client was told succeeded, with how long each took. */
  readonly confirmed: readonly { readonly write: number; readonly ms: number }[];
  /** Writes the client never got an answer for, because the leader crashed. */
  readonly failed: readonly number[];
  /** When the followers give up on a crashed leader and promote one of themselves. */
  readonly failoverAt: number | null;
  readonly nextWrite: number;
  readonly nextPacket: number;
};

export const CLIENT_MS = 400;
/** One-way delay between two nodes. Node C is far from the other two. */
const LINK_MS: Readonly<Record<string, number>> = { "0-1": 500, "0-2": 1300, "1-2": 900 };
export const linkMs = (a: NodeId, b: NodeId) => LINK_MS[a < b ? `${a}-${b}` : `${b}-${a}`]!;
/** How long followers wait in silence before they decide the leader is dead. */
export const TIMEOUT_MS = 2000;
/** Each node's log has room for this many writes. */
export const MAX_WRITES = 12;

export function create(): Sim {
  const node = (mode: Mode): Node => ({ log: [], up: true, mode, linked: true, acked: 0 });
  return {
    now: 0,
    leader: 0,
    nodes: [node("async"), node("sync"), node("async")],
    packets: [],
    waiting: [],
    confirmed: [],
    failed: [],
    failoverAt: null,
    nextWrite: 1,
    nextPacket: 1,
  };
}

const delay = (from: Place, to: Place) => (from === "client" || to === "client" ? CLIENT_MS : linkMs(from, to));

type Body<T> = T extends unknown ? Omit<T, keyof Wire> : never;

const cutOff = (s: Sim, at: Place) => at !== "client" && !s.nodes[at]!.linked;

/** Puts a packet on the wire. A packet to or from a node with a cut link never leaves. */
function send(s: Sim, from: Place, to: Place, body: Body<Packet>): Sim {
  if (cutOff(s, from) || cutOff(s, to)) return body.kind === "request" ? { ...s, failed: [...s.failed, body.write] } : s;
  const p = { ...body, id: s.nextPacket, from, to, sentAt: s.now, arriveAt: s.now + delay(from, to) } as Packet;
  return { ...s, packets: [...s.packets, p], nextPacket: s.nextPacket + 1 };
}

const setNode = (s: Sim, id: NodeId, patch: Partial<Node>): Sim => ({
  ...s,
  nodes: s.nodes.map((n, i) => (i === id ? { ...n, ...patch } : n)),
});

const reachable = (s: Sim, id: NodeId) => s.nodes[id]!.up && s.nodes[id]!.linked;

/** The followers of the current leader. */
export const followers = (s: Sim): NodeId[] => (s.leader === null ? [] : NODES.filter((id) => id !== s.leader && s.nodes[id]!.up));

/** How many writes a follower is behind the leader. This is how databases report replication lag. */
export const lag = (s: Sim, id: NodeId): number | null =>
  s.leader === null ? null : s.nodes[s.leader]!.log.length - s.nodes[id]!.log.length;

/** Writes the client was told succeeded that the current leader no longer has. */
export const lost = (s: Sim): number[] =>
  s.leader === null ? [] : s.confirmed.map((c) => c.write).filter((w) => !s.nodes[s.leader!]!.log.includes(w));

/** Synchronous followers the oldest waiting write still needs an answer from. */
export const blockers = (s: Sim): NodeId[] => {
  const first = s.waiting[0];
  if (s.leader === null || !first) return [];
  const pos = s.nodes[s.leader]!.log.indexOf(first.write) + 1;
  return followers(s).filter((id) => s.nodes[id]!.mode === "sync" && s.nodes[id]!.acked < pos);
};

/** Confirms waiting writes, oldest first, once every synchronous follower has them. */
function confirm(s: Sim): Sim {
  while (s.leader !== null && s.waiting.length > 0 && blockers(s).length === 0) {
    const [w, ...rest] = s.waiting;
    s = send({ ...s, waiting: rest }, s.leader, "client", { kind: "ok", write: w!.write, startedAt: w!.startedAt });
  }
  return s;
}

/**
 * Sends a follower every write it is missing, as when it reconnects or gets a new leader.
 * Writes the follower has but the leader lacks are discarded first, as most databases do.
 */
function catchUp(s: Sim, id: NodeId): Sim {
  const leader = s.leader;
  if (leader === null || !reachable(s, id)) return s;
  const theirs = s.nodes[id]!.log;
  const ours = s.nodes[leader]!.log;
  let shared = 0;
  while (shared < theirs.length && theirs[shared] === ours[shared]) shared++;
  if (shared < theirs.length) s = setNode(s, id, { log: theirs.slice(0, shared) });
  const missing = ours.slice(shared);
  return missing.length ? send(s, leader, id, { kind: "replicate", writes: missing }) : s;
}

function arrive(s: Sim, p: Packet): Sim {
  if (p.to === "client") {
    return p.kind === "ok" ? { ...s, confirmed: [...s.confirmed, { write: p.write, ms: s.now - p.startedAt }] } : s;
  }
  const to = s.nodes[p.to]!;
  if (!to.up) return p.kind === "request" ? { ...s, failed: [...s.failed, p.write] } : s;
  switch (p.kind) {
    case "request": {
      if (s.leader !== p.to) return { ...s, failed: [...s.failed, p.write] };
      const leader = p.to;
      s = setNode(s, leader, { log: [...to.log, p.write] });
      s = { ...s, waiting: [...s.waiting, { write: p.write, startedAt: p.sentAt }] };
      for (const f of followers(s)) s = send(s, leader, f, { kind: "replicate", writes: [p.write] });
      return confirm(s);
    }
    case "replicate": {
      const log = [...to.log, ...p.writes.filter((w) => !to.log.includes(w))];
      s = setNode(s, p.to, { log });
      return p.from === "client" ? s : send(s, p.to, p.from, { kind: "ack", upTo: log.length });
    }
    case "ack": {
      if (s.leader !== p.to || p.from === "client") return s;
      s = setNode(s, p.from, { acked: Math.max(s.nodes[p.from]!.acked, p.upTo) });
      return confirm(s);
    }
    case "ok":
      return s;
  }
}

/** The reachable follower with the longest log becomes leader, because it loses the fewest writes. */
function promote(s: Sim): Sim {
  const candidates = NODES.filter((id) => reachable(s, id));
  if (candidates.length === 0) return { ...s, failoverAt: null };
  const leader = candidates.reduce((best, id) => (s.nodes[id]!.log.length > s.nodes[best]!.log.length ? id : best));
  s = { ...s, leader, failoverAt: null, nodes: s.nodes.map((n) => ({ ...n, acked: 0 })) };
  for (const f of followers(s)) s = catchUp(s, f);
  return s;
}

/** Runs the simulation forward by `ms`, handling every arrival and timeout in time order. */
export function advance(s: Sim, ms: number): Sim {
  const end = s.now + ms;
  for (;;) {
    const next = s.packets.reduce<Packet | null>((a, p) => (a && a.arriveAt <= p.arriveAt ? a : p), null);
    const failover = s.failoverAt !== null && s.failoverAt <= end && (!next || s.failoverAt <= next.arriveAt);
    if (failover) {
      s = promote({ ...s, now: s.failoverAt! });
      continue;
    }
    if (!next || next.arriveAt > end) break;
    s = arrive({ ...s, now: next.arriveAt, packets: s.packets.filter((p) => p !== next) }, next);
  }
  return { ...s, now: end };
}

/** Whether anything is still in flight, so the view knows to keep the clock running. */
export const busy = (s: Sim) => s.packets.length > 0 || s.failoverAt !== null;

export const canWrite = (s: Sim) => s.leader !== null && s.nextWrite <= MAX_WRITES;

export function write(s: Sim): Sim {
  if (!canWrite(s)) return s;
  return send({ ...s, nextWrite: s.nextWrite + 1 }, "client", s.leader!, { kind: "request", write: s.nextWrite });
}

export const canCrash = (s: Sim) => s.leader !== null && followers(s).length > 0;

/** The leader stops. Packets already on the wire keep going; anything sent to it is lost. */
export function crashLeader(s: Sim): Sim {
  if (!canCrash(s)) return s;
  const dead = s.leader!;
  return {
    ...setNode(s, dead, { up: false }),
    leader: null,
    failed: [...s.failed, ...s.waiting.map((w) => w.write)],
    waiting: [],
    failoverAt: s.now + TIMEOUT_MS,
  };
}

export function setLink(s: Sim, id: NodeId, linked: boolean): Sim {
  if (s.nodes[id]!.linked === linked) return s;
  if (!linked) {
    const touches = (p: Packet) => p.from === id || p.to === id;
    const dropped = s.packets.filter((p) => touches(p) && p.kind === "request").map((p) => (p as { write: number }).write);
    s = { ...s, packets: s.packets.filter((p) => !touches(p)), failed: [...s.failed, ...dropped] };
    return setNode(s, id, { linked: false });
  }
  s = catchUp(setNode(s, id, { linked: true }), id);
  return s.leader === null && s.failoverAt === null ? { ...s, failoverAt: s.now + TIMEOUT_MS } : s;
}

export function setMode(s: Sim, id: NodeId, mode: Mode): Sim {
  return confirm(setNode(s, id, { mode }));
}
