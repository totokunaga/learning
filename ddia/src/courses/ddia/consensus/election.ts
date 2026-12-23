/**
 * A five-node cluster that elects leaders and commits writes by majority vote, in the style of Raft.
 * It keeps the rules that make consensus safe (one vote per node per epoch, majority quorums, the up-to-date
 * log check) and drops what a step-by-step demo doesn't need, such as heartbeats and timers.
 */

export const SIZE = 5;
export const MAJORITY = Math.floor(SIZE / 2) + 1;
/** The network cut always separates these two nodes from the other three. */
export const MINORITY_SIDE: readonly number[] = [0, 1];
export const MAX_LOG = 6;

export type Entry = { readonly term: number; readonly value: number };

export type Node = {
  readonly up: boolean;
  /** The highest epoch this node has heard of. Raft calls it the term. */
  readonly term: number;
  /** Whom this node voted for in `term`. */
  readonly votedFor: number | null;
  /** Whom this node takes as leader of `term`. A node leads when `leader` is itself. */
  readonly leader: number | null;
  readonly log: readonly Entry[];
  /** How many entries at the start of `log` this node knows are committed. */
  readonly committed: number;
};

export type Cluster = { readonly nodes: readonly Node[]; readonly cut: boolean };

export type Action =
  | { readonly kind: "elect"; readonly node: number }
  | { readonly kind: "write"; readonly node: number }
  | { readonly kind: "crash"; readonly node: number }
  | { readonly kind: "restart"; readonly node: number }
  | { readonly kind: "cut" }
  | { readonly kind: "heal" };

export type MessageKind = "ask" | "yes" | "no" | "append" | "ack" | "reject";

/** One message for the scene to fly. Leg 0 goes out, leg 1 comes back. */
export type Message = {
  readonly from: number;
  readonly to: number;
  readonly kind: MessageKind;
  readonly leg: 0 | 1;
  /** False when a crashed node or the network cut drops it. */
  readonly delivered: boolean;
};

export type Outcome =
  | { readonly kind: "elected"; readonly node: number; readonly term: number; readonly votes: number }
  | { readonly kind: "lost-election"; readonly node: number; readonly term: number; readonly votes: number }
  | { readonly kind: "committed"; readonly node: number; readonly term: number; readonly value: number; readonly copies: number }
  | { readonly kind: "uncommitted"; readonly node: number; readonly term: number; readonly value: number; readonly copies: number }
  | { readonly kind: "stepped-down"; readonly node: number; readonly term: number }
  | { readonly kind: "not-leader"; readonly node: number; readonly leader: number | null }
  | { readonly kind: "log-full"; readonly node: number }
  | { readonly kind: "node-down"; readonly node: number }
  | { readonly kind: "crashed"; readonly node: number }
  | { readonly kind: "restarted"; readonly node: number }
  | { readonly kind: "cut" }
  | { readonly kind: "healed" };

export type Step = { readonly cluster: Cluster; readonly outcome: Outcome; readonly messages: readonly Message[] };

/** Node 0 leads epoch 1 and every node holds the first committed write. */
export function initialCluster(): Cluster {
  const log = [{ term: 1, value: 1 }];
  return {
    cut: false,
    nodes: Array.from({ length: SIZE }, () => ({ up: true, term: 1, votedFor: 0, leader: 0, log, committed: 1 })),
  };
}

const sideOf = (i: number) => (MINORITY_SIDE.includes(i) ? 0 : 1);

/** Whether a message from `a` reaches `b`. */
export function reaches(c: Cluster, a: number, b: number): boolean {
  return c.nodes[a]!.up && c.nodes[b]!.up && (!c.cut || sideOf(a) === sideOf(b));
}

const lastTerm = (log: readonly Entry[]) => log.at(-1)?.term ?? 0;

/** Raft's election restriction: a voter backs only a candidate whose log is at least as new as its own. */
function atLeastAsNew(candidate: readonly Entry[], voter: readonly Entry[]): boolean {
  const a = lastTerm(candidate);
  const b = lastTerm(voter);
  return a !== b ? a > b : candidate.length >= voter.length;
}

/** Whether `i` thinks it leads its current epoch. */
export const isLeader = (n: Node, i: number) => n.up && n.leader === i;

/** The highest epoch that any working node has heard of. */
const topTerm = (c: Cluster) => Math.max(0, ...c.nodes.filter((n) => n.up).map((n) => n.term));

/** The leader the cluster follows: the one leading the highest epoch any working node has heard of. */
export function currentLeader(c: Cluster): number | null {
  const top = topTerm(c);
  const i = c.nodes.findIndex((n, j) => isLeader(n, j) && n.term === top);
  return i < 0 ? null : i;
}

/** Working nodes that still think they lead an epoch the others have moved past. */
export function staleLeaders(c: Cluster): number[] {
  const top = topTerm(c);
  return c.nodes.flatMap((n, i) => (isLeader(n, i) && n.term < top ? [i] : []));
}

const others = (i: number) => Array.from({ length: SIZE }, (_, j) => j).filter((j) => j !== i);

function replace(nodes: readonly Node[], i: number, patch: Partial<Node>): Node[] {
  return nodes.map((n, j) => (j === i ? { ...n, ...patch } : n));
}

function elect(c: Cluster, cand: number): Step {
  const me = c.nodes[cand]!;
  if (!me.up) return { cluster: c, outcome: { kind: "node-down", node: cand }, messages: [] };
  const term = me.term + 1;
  let nodes = replace(c.nodes, cand, { term, votedFor: cand, leader: null });
  const messages: Message[] = [];
  const voters: number[] = [];
  let highest = term;
  for (const j of others(cand)) {
    const delivered = reaches(c, cand, j);
    messages.push({ from: cand, to: j, kind: "ask", leg: 0, delivered });
    if (!delivered) continue;
    const v = nodes[j]!;
    const grant = v.term < term && atLeastAsNew(me.log, v.log);
    highest = Math.max(highest, v.term);
    if (v.term < term) nodes = replace(nodes, j, { term, votedFor: grant ? cand : null, leader: null });
    messages.push({ from: j, to: cand, kind: grant ? "yes" : "no", leg: 1, delivered: true });
    if (grant) voters.push(j);
  }
  const votes = voters.length + 1;
  if (highest > term) {
    // A voter had already seen a later epoch, so the candidate catches up and stands down.
    nodes = replace(nodes, cand, { term: highest, votedFor: null, leader: null });
    return { cluster: { ...c, nodes }, outcome: { kind: "lost-election", node: cand, term, votes }, messages };
  }
  if (votes < MAJORITY) return { cluster: { ...c, nodes }, outcome: { kind: "lost-election", node: cand, term, votes }, messages };
  for (const j of [cand, ...voters]) nodes = replace(nodes, j, { leader: cand });
  return { cluster: { ...c, nodes }, outcome: { kind: "elected", node: cand, term, votes }, messages };
}

function write(c: Cluster, lead: number): Step {
  const me = c.nodes[lead]!;
  if (!me.up) return { cluster: c, outcome: { kind: "node-down", node: lead }, messages: [] };
  if (!isLeader(me, lead)) return { cluster: c, outcome: { kind: "not-leader", node: lead, leader: me.leader }, messages: [] };
  if (me.log.length >= MAX_LOG) return { cluster: c, outcome: { kind: "log-full", node: lead }, messages: [] };
  const value = me.log.length + 1;
  const log = [...me.log, { term: me.term, value }];
  let nodes = replace(c.nodes, lead, { log });
  const messages: Message[] = [];
  const copies = [lead];
  // A follower that knows a later epoch rejects the append. The leader then steps down, and the demo
  // keeps every log as it was, so no follower holds an entry that its old leader dropped.
  const terms = others(lead).filter((j) => reaches(c, lead, j)).map((j) => c.nodes[j]!.term);
  const newest = Math.max(me.term, ...terms);
  const higher = newest > me.term ? newest : null;
  for (const j of others(lead)) {
    const delivered = reaches(c, lead, j);
    messages.push({ from: lead, to: j, kind: "append", leg: 0, delivered });
    if (!delivered) continue;
    const f = nodes[j]!;
    if (f.term > me.term) {
      messages.push({ from: j, to: lead, kind: "reject", leg: 1, delivered: true });
      continue;
    }
    if (higher !== null) {
      messages.push({ from: j, to: lead, kind: "ack", leg: 1, delivered: true });
      continue;
    }
    // The follower takes the leader's log as its own, which drops any entries that never committed.
    nodes = replace(nodes, j, {
      term: me.term,
      votedFor: f.term === me.term ? f.votedFor : null,
      leader: lead,
      log,
      committed: Math.min(log.length, Math.max(f.committed, me.committed)),
    });
    messages.push({ from: j, to: lead, kind: "ack", leg: 1, delivered: true });
    copies.push(j);
  }
  if (higher !== null) {
    nodes = replace(c.nodes, lead, { term: higher, votedFor: null, leader: null });
    return { cluster: { ...c, nodes }, outcome: { kind: "stepped-down", node: lead, term: higher }, messages };
  }
  if (copies.length < MAJORITY) {
    return {
      cluster: { ...c, nodes },
      outcome: { kind: "uncommitted", node: lead, term: me.term, value, copies: copies.length },
      messages,
    };
  }
  for (const j of copies) nodes = replace(nodes, j, { committed: log.length });
  return {
    cluster: { ...c, nodes },
    outcome: { kind: "committed", node: lead, term: me.term, value, copies: copies.length },
    messages,
  };
}

export function step(c: Cluster, a: Action): Step {
  switch (a.kind) {
    case "elect":
      return elect(c, a.node);
    case "write":
      return write(c, a.node);
    case "crash":
      return { cluster: { ...c, nodes: replace(c.nodes, a.node, { up: false }) }, outcome: { kind: "crashed", node: a.node }, messages: [] };
    case "restart":
      // The term, vote and log live on disk and survive the crash. Like Raft, the node restarts as a follower.
      return {
        cluster: { ...c, nodes: replace(c.nodes, a.node, { up: true, leader: null }) },
        outcome: { kind: "restarted", node: a.node },
        messages: [],
      };
    case "cut":
      return { cluster: { ...c, cut: true }, outcome: { kind: "cut" }, messages: [] };
    case "heal":
      return { cluster: { ...c, cut: false }, outcome: { kind: "healed" }, messages: [] };
  }
}
