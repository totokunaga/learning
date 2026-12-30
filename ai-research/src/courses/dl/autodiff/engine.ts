/** A small automatic differentiation engine: it reads an expression, records every step, and runs the chain rule over the record. */
export const FUNCTIONS = ["tanh", "relu", "exp", "log", "sin"] as const;
type Fn = (typeof FUNCTIONS)[number];
type Binary = "+" | "-" | "*" | "/" | "^";
export type Op = "var" | "const" | "neg" | Binary | Fn;

export type Expr = { op: "var"; name: string } | { op: "const"; value: number } | { op: "neg" | Fn; args: readonly [Expr] } | { op: Binary; args: readonly [Expr, Expr] };

export type ParseError = { kind: "empty" | "end" | "unexpected" | "unknown"; text: string };
export type Parsed = { ok: true; expr: Expr } | { ok: false; error: ParseError };

const TOKEN = /\s*(\d+\.?\d*|\.\d+|[a-z]+|[-+*/^()])/iy;
class Bad extends Error {
  constructor(readonly error: ParseError) {
    super(error.kind);
  }
}

/** Reads `+ - * / ^`, brackets, numbers, the five functions, and the variables a, b, and c. */
export function parse(source: string): Parsed {
  const text = source.replace(/[×·]/g, "*").replace(/÷/g, "/").replace(/−/g, "-").trim();
  const tokens: string[] = [];
  let i = 0;
  const peek = () => tokens[i];
  const take = (want?: string) => {
    const got = tokens[i];
    if (got === undefined) throw new Bad({ kind: "end", text: want ?? "" });
    if (want && got !== want) throw new Bad({ kind: "unexpected", text: got });
    i++;
    return got;
  };
  const atom = (): Expr => {
    const got = take();
    if (got === "(") {
      const inside = sum();
      take(")");
      return inside;
    }
    if (/^[\d.]/.test(got)) return { op: "const", value: Number(got) };
    if (/^[abc]$/.test(got)) return { op: "var", name: got };
    const fn = FUNCTIONS.find((f) => f === got);
    if (fn) {
      take("(");
      const inside = sum();
      take(")");
      return { op: fn, args: [inside] };
    }
    throw new Bad({ kind: /^[a-z]/i.test(got) ? "unknown" : "unexpected", text: got });
  };
  const power = (): Expr => {
    const base = atom();
    return peek() === "^" ? (i++, { op: "^", args: [base, unary()] }) : base;
  };
  const unary = (): Expr => (peek() === "-" ? (i++, { op: "neg", args: [unary()] }) : power());
  const chain = (next: () => Expr, ops: readonly Binary[]) => (): Expr => {
    let left = next();
    for (let op = ops.find((o) => o === peek()); op; op = ops.find((o) => o === peek())) {
      i++;
      left = { op, args: [left, next()] };
    }
    return left;
  };
  const product = chain(unary, ["*", "/"]);
  const sum = chain(product, ["+", "-"]);

  try {
    TOKEN.lastIndex = 0;
    while (TOKEN.lastIndex < text.length) {
      const at = TOKEN.lastIndex;
      const m = TOKEN.exec(text);
      if (!m) throw new Bad({ kind: "unexpected", text: text.slice(at).trim()[0]! });
      tokens.push(m[1]!.toLowerCase());
    }
    if (tokens.length === 0) throw new Bad({ kind: "empty", text: "" });
    const expr = sum();
    if (i < tokens.length) throw new Bad({ kind: "unexpected", text: tokens[i]! });
    return { ok: true, expr };
  } catch (e) {
    if (e instanceof Bad) return { ok: false, error: e.error };
    throw e;
  }
}

export type Step = {
  readonly op: Op;
  /** A variable's name, or an empty string. */
  readonly name: string;
  readonly value: number;
  /** Where each input came from, and how fast this step's value changes with it. */
  readonly inputs: readonly { readonly from: number; readonly slope: number }[];
};
/** Every step in the order it ran, so a step comes after its inputs. The last one is the output. */
export type Tape = readonly Step[];

type Rule = (a: number, b: number) => readonly [value: number, da: number, db?: number];
const RULES: Readonly<Record<Exclude<Op, "var" | "const">, Rule>> = {
  "+": (a, b) => [a + b, 1, 1],
  "-": (a, b) => [a - b, 1, -1],
  "*": (a, b) => [a * b, b, a],
  "/": (a, b) => [a / b, 1 / b, -a / (b * b)],
  "^": (a, b) => [a ** b, b * a ** (b - 1), a > 0 ? a ** b * Math.log(a) : 0],
  neg: (a) => [-a, -1],
  tanh: (a) => [Math.tanh(a), 1 - Math.tanh(a) ** 2],
  relu: (a) => [Math.max(0, a), a > 0 ? 1 : 0],
  exp: (a) => [Math.exp(a), Math.exp(a)],
  log: (a) => [Math.log(a), 1 / a],
  sin: (a) => [Math.sin(a), Math.cos(a)],
};

/** Runs the expression and records each step. A variable that appears twice is one step with two uses. */
export function record(expr: Expr, at: Readonly<Record<string, number>>): Tape {
  const tape: Step[] = [];
  const seen = new Map<string, number>();
  const add = (s: Step) => tape.push(s) - 1;
  const walk = (e: Expr): number => {
    if (e.op === "var") {
      if (!seen.has(e.name)) seen.set(e.name, add({ op: "var", name: e.name, value: at[e.name] ?? 0, inputs: [] }));
      return seen.get(e.name)!;
    }
    if (e.op === "const") return add({ op: "const", name: "", value: e.value, inputs: [] });
    const from = e.args.map(walk);
    const [value, ...slopes] = RULES[e.op](tape[from[0]!]!.value, from[1] === undefined ? 0 : tape[from[1]]!.value);
    return add({ op: e.op, name: "", value, inputs: from.map((f, i) => ({ from: f, slope: slopes[i]! })) });
  };
  walk(expr);
  return tape;
}

/** What one moment of a run knows. `null` is not worked out yet. */
export type Moment = {
  readonly at: number;
  readonly phase: "value" | "gradient" | "both";
  readonly values: readonly boolean[];
  readonly slopes: readonly (number | null)[];
};

const isInput = (s: Step) => s.op === "var" || s.op === "const";
const start = (tape: Tape) => tape.map(isInput);

/** Values first. Then the gradient of the output, from the last step back to the first. */
export function reverseMode(tape: Tape): Moment[] {
  const out: Moment[] = [];
  const values = start(tape);
  const none = tape.map(() => null);
  out.push({ at: -1, phase: "value", values: [...values], slopes: none });
  tape.forEach((s, i) => {
    if (isInput(s)) return;
    values[i] = true;
    out.push({ at: i, phase: "value", values: [...values], slopes: none });
  });
  const grads: (number | null)[] = tape.map((_, i) => (i === tape.length - 1 ? 1 : null));
  for (let i = tape.length - 1; i >= 0; i--) {
    if (isInput(tape[i]!)) continue;
    for (const { from, slope } of tape[i]!.inputs) if (tape[from]!.op !== "const") grads[from] = (grads[from] ?? 0) + grads[i]! * slope;
    out.push({ at: i, phase: "gradient", values: [...values], slopes: [...grads] });
  }
  return out;
}

/** Values and slopes together, in one trip. The slopes say how each step changes with one chosen variable. */
export function forwardMode(tape: Tape, name: string): Moment[] {
  const values = start(tape);
  const slopes: (number | null)[] = tape.map((s) => (isInput(s) ? (s.op === "var" && s.name === name ? 1 : 0) : null));
  const out: Moment[] = [{ at: -1, phase: "both", values: [...values], slopes: [...slopes] }];
  tape.forEach((s, i) => {
    if (isInput(s)) return;
    values[i] = true;
    slopes[i] = s.inputs.reduce((t, { from, slope }) => t + slopes[from]! * slope, 0);
    out.push({ at: i, phase: "both", values: [...values], slopes: [...slopes] });
  });
  return out;
}

export const variables = (tape: Tape) => tape.filter((s) => s.op === "var").map((s) => s.name);
