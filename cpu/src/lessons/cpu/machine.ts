import { decode, MEM_SIZE, type Instruction, type Op } from "./isa";

export type Phase = "fetch" | "decode" | "execute";
export type AluOp = "ADD" | "SUB";
export type Flags = { z: boolean; c: boolean };

export type CpuState = {
  pc: number;
  ir: number;
  a: number;
  b: number;
  flags: Flags;
  alu: { op: AluOp; x: number; y: number; result: number; flags: Flags } | null;
  mem: readonly number[];
  cursor: number;
  halted: boolean;
  ticks: number;
  retired: number;
};

export type Micro =
  | "fetch-addr"
  | "fetch-read"
  | "pc-inc"
  | "decode"
  | "operand-addr"
  | "read"
  | "alu"
  | "write-back"
  | "store"
  | "jump"
  | "halt";

export type CpuEvent =
  | { kind: "fetch-addr"; addr: number }
  | { kind: "fetch-read"; addr: number; byte: number }
  | { kind: "pc-inc"; from: number; to: number }
  | { kind: "decode"; byte: number; ins: Instruction | null }
  | { kind: "operand-addr"; addr: number }
  | { kind: "read"; addr: number; value: number; into: "a" | "b" }
  | { kind: "alu"; op: AluOp; x: number; y: number; result: number }
  | { kind: "write-back"; value: number; flags: Flags }
  | { kind: "store"; addr: number; value: number }
  | { kind: "jump"; op: "JMP" | "JZ" | "JNZ"; target: number; taken: boolean; flags: Flags }
  | { kind: "halt"; ins: Instruction | null };

export const PHASE_OF: Record<Micro, Phase> = {
  "fetch-addr": "fetch",
  "fetch-read": "fetch",
  "pc-inc": "fetch",
  decode: "decode",
  "operand-addr": "execute",
  read: "execute",
  alu: "execute",
  "write-back": "execute",
  store: "execute",
  jump: "execute",
  halt: "execute",
};

const FETCH: readonly Micro[] = ["fetch-addr", "fetch-read", "pc-inc", "decode"];

const EXECUTE: Record<Op, readonly Micro[]> = {
  LOAD: ["operand-addr", "read"],
  ADD: ["operand-addr", "read", "alu", "write-back"],
  SUB: ["operand-addr", "read", "alu", "write-back"],
  STORE: ["operand-addr", "store"],
  JMP: ["jump"],
  JZ: ["jump"],
  JNZ: ["jump"],
  HALT: ["halt"],
};

function microSteps(ir: number): readonly Micro[] {
  const ins = decode(ir);
  return [...FETCH, ...(ins ? EXECUTE[ins.op] : (["halt"] as const))];
}

export function boot(mem: readonly number[]): CpuState {
  return {
    pc: 0,
    ir: 0,
    a: 0,
    b: 0,
    flags: { z: false, c: false },
    alu: null,
    mem,
    cursor: 0,
    halted: false,
    ticks: 0,
    retired: 0,
  };
}

export function upcoming(s: CpuState): Micro | null {
  if (s.halted) return null;
  return microSteps(s.ir)[s.cursor] ?? null;
}

/** The instruction the control unit holds: decoded, and not yet replaced by the next fetch. */
export function current(s: CpuState): Instruction | null {
  const holding = s.halted || s.cursor >= FETCH.length || (s.retired > 0 && s.cursor <= FETCH.indexOf("fetch-read"));
  return holding ? decode(s.ir) : null;
}

export function step(s: CpuState): { next: CpuState; event: CpuEvent | null } {
  const micro = upcoming(s);
  if (micro === null) return { next: s, event: null };

  const ins = decode(s.ir);
  const addr = s.ir & 0xf;
  const advance = (patch: Partial<CpuState>): CpuState => {
    const last = s.cursor + 1 >= microSteps(s.ir).length;
    return {
      ...s,
      ...patch,
      cursor: last ? 0 : s.cursor + 1,
      ticks: s.ticks + 1,
      retired: last ? s.retired + 1 : s.retired,
    };
  };

  switch (micro) {
    case "fetch-addr":
      return { next: advance({ alu: null }), event: { kind: "fetch-addr", addr: s.pc } };
    case "fetch-read": {
      const byte = s.mem[s.pc] ?? 0;
      return { next: advance({ ir: byte }), event: { kind: "fetch-read", addr: s.pc, byte } };
    }
    case "pc-inc": {
      const to = (s.pc + 1) % MEM_SIZE;
      return { next: advance({ pc: to }), event: { kind: "pc-inc", from: s.pc, to } };
    }
    case "decode":
      return { next: advance({}), event: { kind: "decode", byte: s.ir, ins } };
    case "operand-addr":
      return { next: advance({}), event: { kind: "operand-addr", addr } };
    case "read": {
      const value = s.mem[addr] ?? 0;
      const into = ins?.op === "LOAD" ? "a" : "b";
      return {
        next: advance(into === "a" ? { a: value } : { b: value }),
        event: { kind: "read", addr, value, into },
      };
    }
    case "alu": {
      const op: AluOp = ins?.op === "SUB" ? "SUB" : "ADD";
      const raw = op === "ADD" ? s.a + s.b : s.a - s.b;
      const result = raw & 0xff;
      const flags = { z: result === 0, c: raw > 0xff || raw < 0 };
      return {
        next: advance({ alu: { op, x: s.a, y: s.b, result, flags } }),
        event: { kind: "alu", op, x: s.a, y: s.b, result },
      };
    }
    case "write-back": {
      const alu = s.alu ?? { result: s.a, flags: s.flags };
      return {
        next: advance({ a: alu.result, flags: alu.flags }),
        event: { kind: "write-back", value: alu.result, flags: alu.flags },
      };
    }
    case "store": {
      const mem = s.mem.map((v, i) => (i === addr ? s.a : v));
      return { next: advance({ mem }), event: { kind: "store", addr, value: s.a } };
    }
    case "jump": {
      const op = ins?.op === "JZ" || ins?.op === "JNZ" ? ins.op : "JMP";
      const taken = op === "JMP" || (op === "JZ" ? s.flags.z : !s.flags.z);
      return {
        next: advance(taken ? { pc: addr } : {}),
        event: { kind: "jump", op, target: addr, taken, flags: s.flags },
      };
    }
    case "halt":
      return { next: { ...advance({}), cursor: s.cursor, halted: true }, event: { kind: "halt", ins } };
  }
}

export function runToHalt(s: CpuState, maxTicks = 10_000): CpuState {
  let state = s;
  while (!state.halted && state.ticks < maxTicks) state = step(state).next;
  return state;
}
