/**
 * Active-active: every server in rotation takes turns.
 * Active-passive: the first server in rotation takes everything, and the rest wait as standbys.
 */
export type Mode = "active-active" | "active-passive";

export type Lb = {
  /** Which servers are really running. */
  readonly up: readonly boolean[];
  /** Which servers the load balancer sends requests to. It learns about crashes only from health checks. */
  readonly inRotation: readonly boolean[];
  /** The server to try first on the next active-active request. */
  readonly next: number;
  readonly checks: boolean;
};

export function makeLb(servers: number, checks: boolean): Lb {
  const all = Array<boolean>(servers).fill(true);
  return { up: all, inRotation: all, next: 0, checks };
}

export type Sent = { readonly lb: Lb; readonly to: number | null; readonly ok: boolean };

/** Routes one request. `to` is null when the load balancer has no server left to send it to. */
export function send(lb: Lb, mode: Mode): Sent {
  const n = lb.up.length;
  const order = mode === "active-passive" ? [...Array(n).keys()] : [...Array(n).keys()].map((k) => (lb.next + k) % n);
  const to = order.find((i) => lb.inRotation[i]) ?? null;
  if (to === null) return { lb, to, ok: false };
  return { lb: mode === "active-active" ? { ...lb, next: (to + 1) % n } : lb, to, ok: lb.up[to]! };
}

/** One round of health checks. A server that answers is in rotation, and one that does not is taken out. */
export function healthCheck(lb: Lb): Lb {
  return lb.checks ? { ...lb, inRotation: lb.up } : lb;
}

/** Crashes or restarts a server. The load balancer does not notice until its next health check. */
export function setUp(lb: Lb, server: number, up: boolean): Lb {
  return { ...lb, up: lb.up.map((u, i) => (i === server ? up : u)) };
}

/** Without health checks, the load balancer never takes a server out, so every server is in rotation. */
export function setChecks(lb: Lb, checks: boolean): Lb {
  return { ...lb, checks, inRotation: checks ? lb.inRotation : lb.up.map(() => true) };
}
