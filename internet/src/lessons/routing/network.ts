import { TRIP } from "../shared/trip";

export const NODE_IDS = ["phone", "home", "ispA", "ispB", "ispC", "ix", "bbN", "bbS", "dc", "server", "dns"] as const;
export type NodeId = (typeof NODE_IDS)[number];

export type Node = { id: NodeId; router: boolean; ip: string; x: number; y: number };
/** `ms` is the one-way delay of the link. */
export type Link = { a: NodeId; b: NodeId; ms: number };
export type Graph = { nodes: readonly Node[]; links: readonly Link[] };
export type LinkKey = `${NodeId}-${NodeId}`;

export const linkKey = (l: Link): LinkKey => `${l.a}-${l.b}`;

/** The starting TTL IANA recommends. */
export const START_TTL = 64;

/**
 * A small internet. Router addresses come from 192.0.2.0/24, a block RFC 5737 reserves for documentation.
 * Hop delays: about 1.5 ms over Wi-Fi, under a millisecond inside a city, and 45 ms for 9,000 km of undersea fiber.
 */
export const NET: Graph = {
  nodes: [
    { id: "phone", router: false, ip: TRIP.phoneIp, x: 40, y: 150 },
    { id: "home", router: true, ip: TRIP.routerIp, x: 130, y: 150 },
    { id: "ispA", router: true, ip: "192.0.2.1", x: 230, y: 150 },
    { id: "ispB", router: true, ip: "192.0.2.2", x: 330, y: 70 },
    { id: "ispC", router: true, ip: "192.0.2.3", x: 330, y: 230 },
    { id: "ix", router: true, ip: "192.0.2.4", x: 440, y: 150 },
    { id: "bbN", router: true, ip: "192.0.2.5", x: 550, y: 70 },
    { id: "bbS", router: true, ip: "192.0.2.6", x: 550, y: 230 },
    { id: "dc", router: true, ip: "203.0.113.1", x: 650, y: 150 },
    { id: "server", router: false, ip: TRIP.serverIp, x: 730, y: 150 },
    { id: "dns", router: false, ip: TRIP.resolverIp, x: 230, y: 286 },
  ],
  links: [
    { a: "phone", b: "home", ms: 1.5 },
    { a: "home", b: "ispA", ms: 0.5 },
    { a: "ispA", b: "ispB", ms: 0.3 },
    { a: "ispA", b: "ispC", ms: 0.4 },
    { a: "ispC", b: "dns", ms: 0.1 },
    { a: "ispB", b: "ix", ms: 0.2 },
    { a: "ispC", b: "ix", ms: 0.3 },
    { a: "ispB", b: "bbN", ms: 2.5 },
    { a: "ispC", b: "bbS", ms: 3 },
    { a: "ix", b: "bbN", ms: 0.4 },
    { a: "ix", b: "bbS", ms: 0.5 },
    { a: "bbN", b: "dc", ms: 45 },
    { a: "bbS", b: "dc", ms: 47 },
    { a: "dc", b: "server", ms: 0.1 },
  ],
};

/** The networks routers keep table rows for, and the router or host each one sits behind. */
export const NETWORKS = [
  { prefix: "203.0.113.0/24", at: "server" },
  { prefix: "198.51.100.0/24", at: "dns" },
] as const satisfies readonly { prefix: string; at: NodeId }[];

const node = (g: Graph, id: NodeId) => g.nodes.find((n) => n.id === id)!;

function neighbors(g: Graph, id: NodeId, broken: ReadonlySet<LinkKey>): readonly { id: NodeId; link: Link }[] {
  return g.links
    .filter((l) => !broken.has(linkKey(l)) && (l.a === id || l.b === id))
    .map((l) => ({ id: l.a === id ? l.b : l.a, link: l }));
}

/** Fewest hops from every node to `dest`, passing only through routers. Missing means unreachable. */
export function hopsTo(g: Graph, dest: NodeId, broken: ReadonlySet<LinkKey>): ReadonlyMap<NodeId, number> {
  const dist = new Map<NodeId, number>([[dest, 0]]);
  const queue: NodeId[] = [dest];
  while (queue.length) {
    const at = queue.shift()!;
    if (at !== dest && !node(g, at).router) continue;
    for (const n of neighbors(g, at, broken))
      if (!dist.has(n.id)) {
        dist.set(n.id, dist.get(at)! + 1);
        queue.push(n.id);
      }
  }
  return dist;
}

/**
 * One row of a router's table: where to send a packet for `dest` next. Ties go to the neighbor listed first.
 * A phone or server does no lookup. It hands every packet to the one router it is connected to.
 */
export function nextHop(g: Graph, at: NodeId, dest: NodeId, broken: ReadonlySet<LinkKey>): NodeId | null {
  if (at === dest) return null;
  if (!node(g, at).router) return neighbors(g, at, broken)[0]?.id ?? null;
  const dist = hopsTo(g, dest, broken);
  const here = dist.get(at);
  if (here === undefined) return null;
  return neighbors(g, at, broken).find((n) => dist.get(n.id) === here - 1)?.id ?? null;
}

/** `ttl` is the value in the packet as it arrives at `at`. */
export type Hop = { at: NodeId; ttl: number };
export type Fate = "delivered" | "noRoute" | "expired";
export type Route = { hops: readonly Hop[]; fate: Fate };

/**
 * Follows each router's next hop from `from` to `to`. Every router lowers the TTL by 1 before it forwards,
 * and drops the packet when that leaves 0. The last hop is where the packet ends up.
 */
export function route(g: Graph, from: NodeId, to: NodeId, broken: ReadonlySet<LinkKey>, ttl = START_TTL): Route {
  const hops: Hop[] = [{ at: from, ttl }];
  for (let at = from; at !== to; ) {
    const left = node(g, at).router ? hops.at(-1)!.ttl - 1 : hops.at(-1)!.ttl;
    if (left <= 0) return { hops, fate: "expired" };
    const next = nextHop(g, at, to, broken);
    if (!next) return { hops, fate: "noRoute" };
    hops.push({ at: next, ttl: left });
    at = next;
  }
  return { hops, fate: "delivered" };
}

const linkMs = (g: Graph, a: NodeId, b: NodeId) => g.links.find((l) => (l.a === a && l.b === b) || (l.a === b && l.b === a))!.ms;

export type Probe = { ttl: number; from: NodeId; rttMs: number; reachedServer: boolean };

/** Time each router spends on a packet in this model. */
const ROUTER_MS = 0.1;

/**
 * Traceroute: probes with TTL 1, 2, 3, and so on. The router where the TTL reaches 0 drops the probe and
 * answers "time exceeded", so each probe names one more router. The last probe reaches the server, which answers.
 */
export function traceroute(g: Graph, from: NodeId, to: NodeId, broken: ReadonlySet<LinkKey>): readonly Probe[] {
  const { hops, fate } = route(g, from, to, broken);
  const out: Probe[] = [];
  let oneWay = 0;
  for (let k = 1; k < hops.length; k++) {
    oneWay += linkMs(g, hops[k - 1]!.at, hops[k]!.at) + (node(g, hops[k - 1]!.at).router ? ROUTER_MS : 0);
    out.push({ ttl: k, from: hops[k]!.at, rttMs: 2 * oneWay, reachedServer: fate === "delivered" && k === hops.length - 1 });
  }
  return out;
}
