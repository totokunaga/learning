import { describe, expect, it } from "vitest";
import { decode, encode, OPCODES, type Instruction } from "./isa";
import { boot, current, PHASE_OF, runToHalt, step, upcoming, type CpuEvent, type CpuState } from "./machine";
import { assemble, PROGRAMS, type Program } from "./programs";

function program(id: string): Program {
  const p = PROGRAMS.find((x) => x.id === id);
  if (!p) throw new Error(`no program ${id}`);
  return p;
}

function trace(mem: readonly number[], maxTicks = 2000): { final: CpuState; events: CpuEvent[] } {
  let s = boot(mem);
  const events: CpuEvent[] = [];
  while (!s.halted && s.ticks < maxTicks) {
    const r = step(s);
    if (r.event) events.push(r.event);
    s = r.next;
  }
  return { final: s, events };
}

describe("ISA", () => {
  it("encodes an instruction as opcode in the high nibble and address in the low nibble", () => {
    expect(encode({ op: "ADD", addr: 15 })).toBe(0b0010_1111);
    expect(encode({ op: "HALT" })).toBe(0b1111_0000);
  });

  it("decodes every encodable instruction back to itself", () => {
    for (const op of Object.keys(OPCODES) as (keyof typeof OPCODES)[]) {
      for (let addr = 0; addr < 16; addr++) {
        const ins: Instruction = op === "HALT" ? { op } : { op, addr };
        expect(decode(encode(ins))).toEqual(ins);
      }
    }
  });

  it("refuses bytes whose opcode is not in the instruction set", () => {
    expect(decode(0b0000_0111)).toBeNull();
    expect(decode(0b1000_0000)).toBeNull();
  });
});

describe("preset programs", () => {
  it("add: stores 7 + 5 = 12 at address 13", () => {
    const { final } = trace(assemble(program("add")));
    expect(final.halted).toBe(true);
    expect(final.a).toBe(12);
    expect(final.mem[13]).toBe(12);
    expect(final.retired).toBe(4);
  });

  it("countdown: counts 3 down to 0 and jumps back twice", () => {
    const { final, events } = trace(assemble(program("countdown")));
    expect(final.halted).toBe(true);
    expect(final.mem[15]).toBe(0);
    expect(final.a).toBe(0);
    expect(final.flags.z).toBe(true);
    const jumps = events.filter((e) => e.kind === "jump");
    expect(jumps.map((j) => j.kind === "jump" && j.taken)).toEqual([true, true, false]);
    const stores = events.flatMap((e) => (e.kind === "store" ? [e.value] : []));
    expect(stores).toEqual([2, 1, 0]);
  });

  it("multiply: computes 6 × 3 = 18 by repeated addition", () => {
    const { final } = trace(assemble(program("multiply")));
    expect(final.halted).toBe(true);
    expect(final.mem[13]).toBe(18);
    expect(final.mem[15]).toBe(0);
  });

  it("keeps program data out of the code area", () => {
    for (const p of PROGRAMS) expect(() => assemble(p)).not.toThrow();
    const clash: Program = { ...program("add"), data: [{ addr: 1, value: 9, label: { en: "oops", ja: "oops", fr: "oops" } }] };
    expect(() => assemble(clash)).toThrow();
  });
});

describe("the fetch-decode-execute cycle", () => {
  const mem = assemble(program("add"));

  it("fetches the instruction at PC into IR, then moves PC to the next address, then decodes", () => {
    let s = boot(mem);
    const phases: string[] = [];
    for (let i = 0; i < 4; i++) {
      const micro = upcoming(s);
      if (micro) phases.push(PHASE_OF[micro]);
      s = step(s).next;
    }
    expect(phases).toEqual(["fetch", "fetch", "fetch", "decode"]);
    expect(s.ir).toBe(encode({ op: "LOAD", addr: 14 }));
    expect(s.pc).toBe(1);
  });

  it("announces each bus transfer with the value it carries", () => {
    const { events } = trace(mem);
    expect(events.slice(0, 6)).toEqual([
      { kind: "fetch-addr", addr: 0 },
      { kind: "fetch-read", addr: 0, byte: encode({ op: "LOAD", addr: 14 }) },
      { kind: "pc-inc", from: 0, to: 1 },
      { kind: "decode", byte: encode({ op: "LOAD", addr: 14 }), ins: { op: "LOAD", addr: 14 } },
      { kind: "operand-addr", addr: 14 },
      { kind: "read", addr: 14, value: 7, into: "a" },
    ]);
    expect(events).toContainEqual({ kind: "alu", op: "ADD", x: 7, y: 5, result: 12 });
  });

  it("the control unit holds the decoded instruction until the next fetch replaces IR", () => {
    let s = boot(mem);
    const held: (string | null)[] = [];
    for (let i = 0; i < 9; i++) {
      s = step(s).next;
      held.push(current(s)?.op ?? null);
    }
    expect(held).toEqual([null, null, null, "LOAD", "LOAD", "LOAD", "LOAD", null, null]);
  });

  it("does nothing once halted", () => {
    const done = runToHalt(boot(mem));
    expect(step(done)).toEqual({ next: done, event: null });
  });

  it("wraps subtraction below zero and raises the carry flag", () => {
    const m = assemble({
      id: "t",
      title: { en: "", ja: "", fr: "" },
      icon: "",
      blurb: { en: "", ja: "", fr: "" },
      code: [{ op: "LOAD", addr: 14 }, { op: "SUB", addr: 15 }, { op: "HALT" }],
      data: [
        { addr: 14, value: 2, label: { en: "a", ja: "a", fr: "a" } },
        { addr: 15, value: 3, label: { en: "b", ja: "b", fr: "b" } },
      ],
    });
    const s = runToHalt(boot(m));
    expect(s.a).toBe(255);
    expect(s.flags).toEqual({ z: false, c: true });
  });

  it("JZ jumps only when the last result was zero", () => {
    const m = assemble({
      id: "t",
      title: { en: "", ja: "", fr: "" },
      icon: "",
      blurb: { en: "", ja: "", fr: "" },
      code: [
        { op: "LOAD", addr: 15 },
        { op: "SUB", addr: 15 },
        { op: "JZ", addr: 5 },
        { op: "STORE", addr: 14 },
        { op: "HALT" },
        { op: "HALT" },
      ],
      data: [
        { addr: 14, value: 99, label: { en: "untouched", ja: "untouched", fr: "untouched" } },
        { addr: 15, value: 4, label: { en: "n", ja: "n", fr: "n" } },
      ],
    });
    const { final, events } = trace(m);
    expect(events).toContainEqual(expect.objectContaining({ kind: "jump", op: "JZ", taken: true, target: 5 }));
    expect(final.mem[14]).toBe(99);
    expect(final.pc).toBe(6);
  });

  it("stops on a byte that is not an instruction", () => {
    const m = new Array<number>(16).fill(0);
    const { final, events } = trace(m);
    expect(final.halted).toBe(true);
    expect(events.at(-1)).toEqual({ kind: "halt", ins: null });
  });
});
