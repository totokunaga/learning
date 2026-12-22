/** The parts of a running program's address space, from the highest address to the lowest. */
export const MAP_ORDER = ["stack", "heap", "bss", "data", "text"] as const;
export type SegmentId = (typeof MAP_ORDER)[number];

/** The text segment has two read-only parts: machine code, and constants such as string literals. */
export type Place = { segment: SegmentId; part?: "code" | "constants" };

/** What a piece of C source declares. The kind alone decides where it lives. */
export type Thing =
  | { kind: "function" }
  | { kind: "string-literal" }
  | { kind: "global"; start: number | null }
  | { kind: "local" }
  | { kind: "malloc" };

export function placeOf(thing: Thing): Place {
  switch (thing.kind) {
    case "function":
      return { segment: "text", part: "code" };
    case "string-literal":
      return { segment: "text", part: "constants" };
    case "global":
      // A global with no starting value starts at 0. Zeros need no bytes in the file, so both go in BSS.
      return { segment: thing.start === null || thing.start === 0 ? "bss" : "data" };
    case "local":
      return { segment: "stack" };
    case "malloc":
      return { segment: "heap" };
  }
}

export const SOURCE: readonly string[] = [
  "#include <stdlib.h>",
  "",
  "int count = 5;",
  "int total;",
  'char *name = "Ada";',
  "",
  "int square(int x) {",
  "  return x * x;",
  "}",
  "",
  "int main(void) {",
  "  int n = 3;",
  "  int *box = malloc(8);",
  "  total = square(n) + count;",
  "  free(box);",
  "  return 0;",
  "}",
];

export type CodeItemId = "count" | "total" | "name" | "ada" | "square" | "main" | "n" | "box" | "block";

/** One clickable piece of SOURCE: the first whole-word `token` on line `line`. */
export type CodeItem = { id: CodeItemId; line: number; token: string; thing: Thing };

export const ITEMS: readonly CodeItem[] = [
  { id: "count", line: 2, token: "count", thing: { kind: "global", start: 5 } },
  { id: "total", line: 3, token: "total", thing: { kind: "global", start: null } },
  { id: "name", line: 4, token: "name", thing: { kind: "global", start: 1 } },
  { id: "ada", line: 4, token: '"Ada"', thing: { kind: "string-literal" } },
  { id: "square", line: 6, token: "square", thing: { kind: "function" } },
  { id: "main", line: 10, token: "main", thing: { kind: "function" } },
  { id: "n", line: 11, token: "n", thing: { kind: "local" } },
  { id: "box", line: 12, token: "box", thing: { kind: "local" } },
  { id: "block", line: 12, token: "malloc(8)", thing: { kind: "malloc" } },
];

const WORD = /[A-Za-z0-9_]/;

/** Where `token` first appears in `line` as a whole word, as [start, end), or null. */
export function tokenSpan(line: string, token: string): readonly [number, number] | null {
  for (let i = line.indexOf(token); i >= 0; i = line.indexOf(token, i + 1)) {
    const end = i + token.length;
    const wordBefore = WORD.test(token[0]!) && i > 0 && WORD.test(line[i - 1]!);
    const wordAfter = WORD.test(token.at(-1)!) && end < line.length && WORD.test(line[end]!);
    if (!wordBefore && !wordAfter) return [i, end];
  }
  return null;
}

/** Splits a line into plain text and the items it contains, in order. */
export type LinePiece = { text: string; item: CodeItemId | null };

export function linePieces(line: number): readonly LinePiece[] {
  const text = SOURCE[line] ?? "";
  const spans = ITEMS.filter((it) => it.line === line)
    .map((it) => ({ id: it.id, span: tokenSpan(text, it.token)! }))
    .sort((a, b) => a.span[0] - b.span[0]);
  const pieces: LinePiece[] = [];
  let at = 0;
  for (const { id, span } of spans) {
    if (span[0] > at) pieces.push({ text: text.slice(at, span[0]), item: null });
    pieces.push({ text: text.slice(span[0], span[1]), item: id });
    at = span[1];
  }
  if (at < text.length) pieces.push({ text: text.slice(at), item: null });
  return pieces;
}

// ---- The loader ----

/** One named thing in memory, as the student sees it: `count = 5`. A null value is not shown. */
export type Cell = { name: string; value: string | null; part?: Place["part"] };

/** What the program file on disk holds. BSS is only a list of names: the file stores its size, not its bytes. */
export type ProgramFile = {
  text: readonly Cell[];
  data: readonly Cell[];
  bss: readonly string[];
};

export const PROGRAM_FILE: ProgramFile = {
  text: [
    { name: "square", value: null, part: "code" },
    { name: "main", value: null, part: "code" },
    { name: '"Ada"', value: null, part: "constants" },
  ],
  data: [
    { name: "count", value: "5" },
    { name: "name", value: null },
  ],
  bss: ["total"],
};

export type FileSection = "header" | "text" | "data" | "bss";

export type LoadStep =
  | { kind: "read-header" }
  | { kind: "copy"; from: "text" | "data" }
  | { kind: "zero"; from: "bss" }
  | { kind: "make"; segment: "heap" | "stack" }
  | { kind: "start" };

export const LOAD_STEPS: readonly LoadStep[] = [
  { kind: "read-header" },
  { kind: "copy", from: "text" },
  { kind: "copy", from: "data" },
  { kind: "zero", from: "bss" },
  { kind: "make", segment: "heap" },
  { kind: "make", segment: "stack" },
  { kind: "start" },
];

/** A segment that is missing has not been set up yet. Stack cells are frames, named by function. */
export type AddressSpace = Partial<Record<SegmentId, readonly Cell[]>>;

export function applyLoad(mem: AddressSpace, step: LoadStep, file: ProgramFile): AddressSpace {
  switch (step.kind) {
    case "read-header":
      return mem;
    case "copy":
      return { ...mem, [step.from]: file[step.from] };
    case "zero":
      return { ...mem, bss: file.bss.map((name) => ({ name, value: "0" })) };
    case "make":
      return { ...mem, [step.segment]: [] };
    case "start":
      return { ...mem, stack: [{ name: "main", value: null }] };
  }
}

/** The address space before any step, then after each step in turn. */
export function loadSnapshots(file: ProgramFile, steps: readonly LoadStep[] = LOAD_STEPS): readonly AddressSpace[] {
  const out: AddressSpace[] = [{}];
  for (const s of steps) out.push(applyLoad(out.at(-1)!, s, file));
  return out;
}

/** The file section a step reads from, if any. */
export function sectionOf(step: LoadStep): FileSection | null {
  if (step.kind === "read-header") return "header";
  if (step.kind === "copy" || step.kind === "zero") return step.from;
  return null;
}

/** The segment a step changes, if any. */
export function segmentOf(step: LoadStep): SegmentId | null {
  if (step.kind === "copy" || step.kind === "zero") return step.from;
  if (step.kind === "make") return step.segment;
  if (step.kind === "start") return "stack";
  return null;
}
