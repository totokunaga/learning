import { KINDS, pinKey, type Bit, type Circuit, type KindDef, type Part } from "./circuit";

/** A value a part computes: a bit, or "x" when an input it depends on has no clear bit. */
export type Tri = Bit | "x";

/** What a wire carries: a bit, nothing at all, a fight between a 1 and a 0, or an unclear value from a gate. */
export type Signal = Bit | "floating" | "short" | "unknown";

export type Inputs = Readonly<Record<string, Bit>>;

/** The values each part keeps between evaluations, by part id: a gate's output, a latch's Q, a transistor's on or off. */
export type Cells = Readonly<Record<string, readonly Tri[]>>;

export type Settled = { cells: Cells; stable: boolean };

type Node = { part: Part; def: KindDef; ins: readonly number[]; outs: readonly number[] };

export type Compiled = {
  nodes: readonly Node[];
  nets: number;
  /** Static net of every pin, from the wires alone. */
  netOf: ReadonlyMap<string, number>;
  wired: ReadonlySet<string>;
};

/** Sweeps over every part before the circuit counts as oscillating. A correct circuit here settles in a few. */
const MAX_SWEEPS = 64;

export function compile(circuit: Circuit): Compiled {
  const keys = circuit.parts.flatMap((p) => KINDS[p.kind].pins.map((d) => pinKey({ part: p.id, pin: d.name })));
  const index = new Map(keys.map((k, i) => [k, i]));
  const parent = keys.map((_, i) => i);
  const find = (i: number): number => (parent[i] === i ? i : (parent[i] = find(parent[i]!)));
  const wired = new Set<string>();
  for (const w of circuit.wires) {
    const a = index.get(pinKey(w.a));
    const b = index.get(pinKey(w.b));
    if (a === undefined || b === undefined) continue;
    parent[find(a)] = find(b);
    wired.add(pinKey(w.a)).add(pinKey(w.b));
  }
  const ids = new Map<number, number>();
  const netOf = new Map<string, number>();
  keys.forEach((k, i) => {
    const root = find(i);
    if (!ids.has(root)) ids.set(root, ids.size);
    netOf.set(k, ids.get(root)!);
  });
  const nodes = circuit.parts.map((part) => {
    const def = KINDS[part.kind];
    const net = (dirs: readonly string[]) =>
      def.pins.filter((d) => dirs.includes(d.dir)).map((d) => netOf.get(pinKey({ part: part.id, pin: d.name }))!);
    return { part, def, ins: net(["in"]), outs: net(["out", "io"]) };
  });
  return { nodes, nets: ids.size, netOf, wired };
}

export function initialCells(c: Compiled): Cells {
  const cells: Record<string, readonly Tri[]> = {};
  for (const { part, def } of c.nodes) {
    const b = def.behavior;
    if (b.type === "logic") cells[part.id] = Array.from({ length: b.cells }, () => 0 as const);
    if (b.type === "fet") cells[part.id] = [0];
  }
  return cells;
}

export const zeroInputs = (c: Compiled): Inputs =>
  Object.fromEntries(c.nodes.filter((n) => n.def.behavior.type === "input").map((n) => [n.part.id, 0 as Bit]));

/** The signal on every net. Conducting transistors join the nets at their two ends. */
function resolve(c: Compiled, inputs: Inputs, cells: Cells): Signal[] {
  const parent = Array.from({ length: c.nets }, (_, i) => i);
  const find = (i: number): number => (parent[i] === i ? i : (parent[i] = find(parent[i]!)));
  for (const n of c.nodes)
    if (n.def.behavior.type === "fet" && cells[n.part.id]?.[0] === 1) parent[find(n.outs[0]!)] = find(n.outs[1]!);

  const drive = Array.from({ length: c.nets }, () => ({ any: false, zero: false, one: false, x: false }));
  const put = (net: number, v: Tri) => {
    const d = drive[find(net)]!;
    d.any = true;
    if (v === 0) d.zero = true;
    else if (v === 1) d.one = true;
    else d.x = true;
  };
  for (const n of c.nodes) {
    const b = n.def.behavior;
    if (b.type === "rail") put(n.outs[0]!, b.value);
    if (b.type === "input") put(n.outs[0]!, inputs[n.part.id] ?? 0);
    if (b.type === "logic") n.outs.forEach((net, i) => put(net, cells[n.part.id]?.[i] ?? "x"));
  }
  return parent.map((_, i) => {
    const d = drive[find(i)]!;
    if (!d.any) return "floating";
    if (d.zero && d.one) return "short";
    if (d.x) return "unknown";
    return d.one ? 1 : 0;
  });
}

const tri = (s: Signal): Tri => (s === 0 || s === 1 ? s : "x");

/** Runs a boolean rule on values that may be "x": the result is a bit only if every way of filling in the x's agrees. */
function lift(next: (ins: readonly boolean[], cells: readonly boolean[]) => readonly boolean[], ins: readonly Tri[], cells: readonly Tri[]): Tri[] {
  const all = [...ins, ...cells];
  const open = all.flatMap((v, i) => (v === "x" ? [i] : []));
  let out: Tri[] | null = null;
  for (let fill = 0; fill < 2 ** open.length; fill++) {
    const vals = all.map((v) => v === 1);
    open.forEach((at, k) => (vals[at] = ((fill >> k) & 1) === 1));
    const r = next(vals.slice(0, ins.length), vals.slice(ins.length)).map((b): Tri => (b ? 1 : 0));
    out = out ? out.map((v, i) => (v === r[i] ? v : "x")) : r;
  }
  return out!;
}

function evaluate(n: Node, ins: readonly Tri[], old: readonly Tri[]): readonly Tri[] {
  const b = n.def.behavior;
  if (b.type === "fet") return [ins[0] === "x" ? "x" : ins[0] === b.onAt ? 1 : 0];
  if (b.type === "logic") return lift(b.next, ins, old);
  return old;
}

const same = (a: readonly Tri[], b: readonly Tri[]) => a.length === b.length && a.every((v, i) => v === b[i]);

/**
 * Updates one part at a time, each seeing the latest values of the others, and repeats until a full sweep changes
 * nothing. A loop with an odd number of inversions never settles and comes back with `stable: false`.
 */
export function settle(c: Compiled, inputs: Inputs, cells: Cells): Settled {
  const cur: Record<string, readonly Tri[]> = { ...cells };
  for (let sweep = 0; sweep < MAX_SWEEPS; sweep++) {
    let changed = false;
    for (const n of c.nodes) {
      const old = cur[n.part.id];
      if (!old) continue;
      const signals = resolve(c, inputs, cur);
      const next = evaluate(n, n.ins.map((net) => tri(signals[net]!)), old);
      if (!same(next, old)) {
        cur[n.part.id] = next;
        changed = true;
      }
    }
    if (!changed) return { cells: cur, stable: true };
  }
  return { cells: cur, stable: false };
}

/**
 * Changes the inputs one at a time, in the order `to` lists them, and lets the circuit settle after each change. The
 * result is stable only if every one of those settles was.
 */
export function apply(c: Compiled, cells: Cells, from: Inputs, to: Inputs): Settled {
  let inputs = from;
  let state = settle(c, inputs, cells);
  let stable = state.stable;
  for (const [id, v] of Object.entries(to)) {
    if (inputs[id] === v) continue;
    inputs = { ...inputs, [id]: v };
    state = settle(c, inputs, state.cells);
    stable &&= state.stable;
  }
  return { cells: state.cells, stable };
}

/**
 * Carries the bits of parts that still exist onto a changed circuit. New parts start at 0, and so does any value that was
 * "x", the way a real gate settles to one side or the other when it powers up.
 */
export function carry(c: Compiled, cells: Cells): Cells {
  const fresh = initialCells(c);
  return Object.fromEntries(
    Object.entries(fresh).map(([id, v]) => {
      const old = cells[id];
      return [id, old?.length === v.length ? old.map((t) => (t === "x" ? 0 : t)) : v];
    }),
  );
}

/** Reads the circuit the way the student sees it: the signal at each pin, and whether any wire has a short. */
export function probe(c: Compiled, inputs: Inputs, cells: Cells): { at: (key: string) => Signal; short: boolean } {
  const signals = resolve(c, inputs, cells);
  return { at: (key) => signals[c.netOf.get(key) ?? -1] ?? "floating", short: signals.includes("short") };
}
