/**
 * A toy call stack. `words[0]` is the highest address. Each push writes the next words down,
 * so the stack grows toward lower addresses. Popping only moves `sp` back: the old words stay
 * in memory until a later call writes over them.
 */

/** Where a return goes back to. Null means the C start code that called main. */
export type ReturnTo = { fn: string; line: number } | null;

export type Word =
  | { kind: "ret"; frame: number; to: ReturnTo }
  | { kind: "var"; frame: number; name: string; value: number | null };

export type Frame = { id: number; fn: string; args: readonly number[]; base: number; size: number };

export type Machine = {
  words: readonly (Word | null)[];
  /** Live frames, oldest first. The last one is running. */
  frames: readonly Frame[];
  /** How many words are in use. The next push writes `words[sp]`. */
  sp: number;
  nextId: number;
};

export type Op =
  | { kind: "call"; fn: string; args: readonly (readonly [name: string, value: number])[]; locals: readonly string[]; returnLine: number | null }
  | { kind: "set"; name: string; value: number }
  /** `into` names the caller's local that receives the value. Null means the caller uses it in an expression. */
  | { kind: "return"; value: number; into: string | null };

export type Event =
  | { kind: "call"; frame: Frame; overwrote: number }
  | { kind: "set"; frame: Frame; name: string; value: number }
  | { kind: "return"; from: Frame; to: Frame | null; value: number; into: string | null }
  | { kind: "overflow"; fn: string; args: readonly number[]; needed: number };

export function emptyMachine(capacity: number): Machine {
  return { words: Array.from({ length: capacity }, () => null), frames: [], sp: 0, nextId: 1 };
}

const top = (m: Machine) => m.frames.at(-1);

function writeVar(words: readonly (Word | null)[], frame: Frame, name: string, value: number) {
  return words.map((w, i) =>
    i >= frame.base && i < frame.base + frame.size && w?.kind === "var" && w.name === name ? { ...w, value } : w,
  );
}

export function step(m: Machine, op: Op): { next: Machine; event: Event } {
  switch (op.kind) {
    case "call": {
      const size = 1 + op.args.length + op.locals.length;
      const args = op.args.map(([, v]) => v);
      if (m.sp + size > m.words.length) return { next: m, event: { kind: "overflow", fn: op.fn, args, needed: size } };
      const caller = top(m);
      const id = m.nextId;
      const frame: Frame = { id, fn: op.fn, args, base: m.sp, size };
      const fresh: Word[] = [
        { kind: "ret", frame: id, to: caller ? { fn: caller.fn, line: op.returnLine ?? 0 } : null },
        ...op.args.map(([name, value]): Word => ({ kind: "var", frame: id, name, value })),
        ...op.locals.map((name): Word => ({ kind: "var", frame: id, name, value: null })),
      ];
      const overwrote = m.words.slice(m.sp, m.sp + size).filter((w) => w !== null).length;
      const words = m.words.map((w, i) => (i >= m.sp && i < m.sp + size ? fresh[i - m.sp]! : w));
      return {
        next: { words, frames: [...m.frames, frame], sp: m.sp + size, nextId: id + 1 },
        event: { kind: "call", frame, overwrote },
      };
    }
    case "set": {
      const frame = top(m);
      if (!frame) throw new Error("set with no running function");
      return { next: { ...m, words: writeVar(m.words, frame, op.name, op.value) }, event: { kind: "set", frame, name: op.name, value: op.value } };
    }
    case "return": {
      const from = top(m);
      if (!from) throw new Error("return with no running function");
      const frames = m.frames.slice(0, -1);
      const to = frames.at(-1) ?? null;
      const words = to && op.into ? writeVar(m.words, to, op.into, op.value) : m.words;
      return {
        next: { ...m, words, frames, sp: from.base },
        event: { kind: "return", from, to, value: op.value, into: op.into },
      };
    }
  }
}

/** One line of a program and the stack operation it does. */
export type TraceStep = { line: number; op: Op };

export type Snapshot = { m: Machine; event: Event | null; line: number | null };

/** The machine before the first step, then after each step. Stops at a stack overflow. */
export function replay(steps: readonly TraceStep[], capacity: number): readonly Snapshot[] {
  const out: Snapshot[] = [{ m: emptyMachine(capacity), event: null, line: null }];
  for (const s of steps) {
    const { next, event } = step(out.at(-1)!.m, s.op);
    out.push({ m: next, event, line: s.line });
    if (event.kind === "overflow") break;
  }
  return out;
}

/** The value of a local in the running copy of `fn`, or undefined if there is none. */
export function readVar(m: Machine, fn: string, name: string): number | null | undefined {
  const frame = [...m.frames].reverse().find((f) => f.fn === fn);
  if (!frame) return undefined;
  const w = m.words.slice(frame.base, frame.base + frame.size).find((w) => w?.kind === "var" && w.name === name);
  return w?.kind === "var" ? w.value : undefined;
}

// ---- Call and return ----

export const CALL_SOURCE: readonly string[] = [
  "int square(int x) {",
  "  return x * x;",
  "}",
  "",
  "int sum(int a, int b) {",
  "  int a2 = square(a);",
  "  int b2 = square(b);",
  "  return a2 + b2;",
  "}",
  "",
  "int main(void) {",
  "  int r = sum(3, 4);",
  "  return r;",
  "}",
];

export const CALL_TRACE: readonly TraceStep[] = [
  { line: 10, op: { kind: "call", fn: "main", args: [], locals: ["r"], returnLine: null } },
  { line: 11, op: { kind: "call", fn: "sum", args: [["a", 3], ["b", 4]], locals: ["a2", "b2"], returnLine: 11 } },
  { line: 5, op: { kind: "call", fn: "square", args: [["x", 3]], locals: [], returnLine: 5 } },
  { line: 1, op: { kind: "return", value: 9, into: "a2" } },
  { line: 6, op: { kind: "call", fn: "square", args: [["x", 4]], locals: [], returnLine: 6 } },
  { line: 1, op: { kind: "return", value: 16, into: "b2" } },
  { line: 7, op: { kind: "return", value: 25, into: "r" } },
  { line: 12, op: { kind: "return", value: 25, into: null } },
];

// ---- Recursion ----

export const FACT_LINES = { base: 1, recurse: 2, call: 6, done: 7 } as const;

export function factSource(n: number): readonly string[] {
  return [
    "int fact(int n) {",
    "  if (n <= 1) return 1;",
    "  return n * fact(n - 1);",
    "}",
    "",
    "int main(void) {",
    `  int r = fact(${n});`,
    "  return r;",
    "}",
  ];
}

/**
 * The steps of `main` calling `fact(n)`. Without the base case nothing stops the calls,
 * so the list holds `maxCalls` calls and no returns.
 */
export function factTrace(n: number, baseCase: boolean, maxCalls = 64): readonly TraceStep[] {
  const steps: TraceStep[] = [
    { line: FACT_LINES.call, op: { kind: "call", fn: "main", args: [], locals: ["r"], returnLine: null } },
  ];
  const call = (k: number, from: number) =>
    steps.push({ line: from, op: { kind: "call", fn: "fact", args: [["n", k]], locals: [], returnLine: from } });

  call(n, FACT_LINES.call);
  if (!baseCase) {
    for (let i = 1; i < maxCalls; i++) call(n - i, FACT_LINES.recurse);
    return steps;
  }
  let k = n;
  while (k > 1) call(--k, FACT_LINES.recurse);
  let value = 1;
  steps.push({ line: FACT_LINES.base, op: { kind: "return", value, into: k === n ? "r" : null } });
  for (k = k + 1; k <= n; k++) {
    value *= k;
    steps.push({ line: FACT_LINES.recurse, op: { kind: "return", value, into: k === n ? "r" : null } });
  }
  steps.push({ line: FACT_LINES.done, op: { kind: "return", value, into: null } });
  return steps;
}
