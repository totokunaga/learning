import { useEffect, useState, type ReactNode } from "react";
import { motion, MotionConfig, useReducedMotion } from "motion/react";
import { BitSwitch, Callout, Stage, useTicker } from "../components/ui";
import { RealPhotos } from "../components/RealPhotos";
import { bits, decode, encode, MEM_SIZE, mnemonic, OPCODES, type Instruction, type Op } from "./cpu/isa";
import { boot, current, PHASE_OF, step, upcoming, type CpuEvent, type CpuState, type Phase } from "./cpu/machine";
import { assemble, PROGRAMS, type Program } from "./cpu/programs";

const OPS = Object.keys(OPCODES) as Op[];

const SAYS: Record<Op, (a: number) => string> = {
  LOAD: (a) => `Copy the number stored at address ${a} into register A.`,
  ADD: (a) => `Add the number stored at address ${a} to register A.`,
  SUB: (a) => `Subtract the number stored at address ${a} from register A.`,
  STORE: (a) => `Copy register A into RAM at address ${a}.`,
  JMP: (a) => `Jump: put ${a} into the PC, so the next instruction comes from address ${a}.`,
  JZ: (a) => `If the last result was zero, jump to address ${a}. Otherwise go on to the next instruction.`,
  JNZ: (a) => `If the last result was NOT zero, jump to address ${a}. Otherwise go on to the next instruction.`,
  HALT: () => "Stop. The program is finished. The CPU ignores the operand bits.",
};

const DOES: Record<Op, (a: number | string) => string> = {
  LOAD: (a) => `A ← RAM[${a}]`,
  ADD: (a) => `A ← A + RAM[${a}]`,
  SUB: (a) => `A ← A − RAM[${a}]`,
  STORE: (a) => `RAM[${a}] ← A`,
  JMP: (a) => `PC ← ${a}`,
  JZ: (a) => `if Z: PC ← ${a}`,
  JNZ: (a) => `if not Z: PC ← ${a}`,
  HALT: () => "stop",
};

const PHASE_COLOR: Record<Phase, string> = {
  fetch: "var(--electron)",
  decode: "var(--accent-2)",
  execute: "var(--accent)",
};

const nibbles = (byte: number) => `${bits(byte >> 4, 4)} ${bits(byte, 4)}`;
const addrOf = (ins: Instruction) => (ins.op === "HALT" ? 0 : ins.addr);

export default function CpuCycleLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        This lesson puts together everything so far: transistors, gates, adders, and memory. A CPU runs a program by
        repeating one tiny routine billions of times a second:
      </p>
      <ol>
        <li>
          <b style={{ color: PHASE_COLOR.fetch }}>Fetch</b>: get the next instruction from memory.
        </li>
        <li>
          <b style={{ color: PHASE_COLOR.decode }}>Decode</b>: work out what it means.
        </li>
        <li>
          <b style={{ color: PHASE_COLOR.execute }}>Execute</b>: do it.
        </li>
      </ol>
      <p>That is all a CPU does. Every app you have ever used runs on this same three-step loop.</p>

      <h2>Instructions are just numbers</h2>
      <p>
        A program is a list of instructions stored in RAM as plain binary numbers. Our toy CPU uses 8-bit instructions.
        The first 4 bits, the <b>opcode</b>, say <i>what to do</i>. The last 4 bits, the <b>operand</b>, say{" "}
        <i>which memory address</i> to use. Flip the bits and see what you've written.
      </p>
      <InstructionEncoder />

      <h2>Meet the parts</h2>
      <ul>
        <li>
          <b>PC (program counter)</b>: holds the <i>address</i> of the next instruction to fetch.
        </li>
        <li>
          <b>IR (instruction register)</b>: holds the instruction being worked on right now.
        </li>
        <li>
          <b>Control unit</b>: decodes the instruction and tells every other part what to do.
        </li>
        <li>
          <b>Registers A and B</b>: small, fast storage slots inside the CPU. A is called the "accumulator". It keeps
          the running result.
        </li>
        <li>
          <b>ALU (arithmetic logic unit)</b>: does the math. It is built from adders like the one you made.
        </li>
        <li>
          <b>Flags</b>: 1-bit values that describe the last ALU result. Z means "the result was zero". C means "the
          result didn't fit in 8 bits", which happens on a carry, or on a borrow when subtracting.
        </li>
        <li>
          <b>Buses</b>: bundles of wires. The <span style={{ color: "var(--warn)" }}>address bus</span> says which RAM
          box we want. The <span style={{ color: "var(--electron)" }}>data bus</span> carries the number itself.
        </li>
      </ul>
      <p>
        You'll see short notes like <code>A ← RAM[14]</code>. Read the arrow as "gets a copy of": register A gets a copy
        of what's in RAM box 14.
      </p>

      <h2>Run a program</h2>
      <ToyCpu />
      <RealPhotos ids={["core-i7-6700k-top", "core-i7-6700k-bottom", "mos-6502-die", "intel-4004-chip"]} />

      <Callout kind="idea">
        <p>
          <b>Jumps are how loops and if-statements work.</b> A jump writes a new address into the PC, and that's all.
          The CPU has no concept of a loop. It fetches from whatever address the PC holds next.
        </p>
      </Callout>
      <Callout kind="fact">
        <p>
          Instructions and data sit side by side in the same RAM, and the CPU can't tell them apart. The byte{" "}
          <code>0000 0111</code> is the number 7 only because the PC never points at it. This design is called the{" "}
          <b>von Neumann architecture</b>, and almost every computer since the 1940s uses it.
        </p>
      </Callout>
      <Callout kind="analogy">
        <p>
          Our toy CPU needs 5 to 8 steps per instruction. A real core ticks billions of times per second and finishes
          several instructions on each tick. It does this by overlapping the steps of different instructions. This is
          called <b>pipelining</b>, and it's the next lesson.
        </p>
      </Callout>
    </MotionConfig>
  );
}

function InstructionEncoder() {
  const [byte, setByte] = useState(encode({ op: "ADD", addr: 15 }));
  const ins = decode(byte);
  const setOpcode = (op: Op) => setByte((b) => (OPCODES[op] << 4) | (b & 0xf));
  const bitRow = (from: number) =>
    [3, 2, 1, 0].map((k) => (
      <BitSwitch
        key={k}
        label={String(1 << k)}
        value={((byte >> (from + k)) & 1) === 1}
        onToggle={() => setByte((b) => b ^ (1 << (from + k)))}
      />
    ));

  return (
    <Stage title={{ en: "Build an instruction", ja: "Build an instruction" }} hint={{ en: "Flip bits, or click one of the opcode buttons below.", ja: "Flip bits, or click one of the opcode buttons below." }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 28, alignItems: "flex-end" }}>
        <BitGroup label="opcode: what to do" color="var(--accent-2)">
          {bitRow(4)}
        </BitGroup>
        <BitGroup label="operand: which address" color="var(--electron)">
          {bitRow(0)}
        </BitGroup>
      </div>

      <motion.div
        key={byte}
        initial={{ opacity: 0.4, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        style={{
          marginTop: 16,
          padding: "12px 16px",
          borderRadius: 12,
          background: "var(--panel-2)",
          display: "flex",
          flexWrap: "wrap",
          gap: "6px 18px",
          alignItems: "baseline",
        }}
      >
        <span className="mono" style={{ fontSize: "1.3rem" }}>
          <span style={{ color: "var(--accent-2)" }}>{bits(byte >> 4, 4)}</span>{" "}
          <span style={{ color: "var(--electron)" }}>{bits(byte, 4)}</span>
        </span>
        <span aria-hidden style={{ color: "var(--muted)" }}>
          →
        </span>
        <span
          className="mono"
          style={{ fontSize: "1.3rem", fontWeight: 800, color: ins ? "var(--accent)" : "var(--bad)" }}
        >
          {ins ? mnemonic(ins) : "???"}
        </span>
        <span style={{ flexBasis: "100%", color: "var(--muted)" }}>
          {ins
            ? SAYS[ins.op](addrOf(ins))
            : `${bits(byte >> 4, 4)} isn't an opcode our toy CPU knows. If the CPU tried to run it, it would stop.`}
        </span>
      </motion.div>

      <div
        style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: 8, marginTop: 14 }}
      >
        {OPS.map((op) => {
          const on = ins?.op === op;
          return (
            <button
              key={op}
              type="button"
              className="btn"
              onClick={() => setOpcode(op)}
              aria-pressed={on}
              style={{
                textAlign: "left",
                padding: "6px 10px",
                borderColor: on ? "var(--accent)" : undefined,
                background: on ? "color-mix(in srgb, var(--accent) 14%, var(--panel-2))" : undefined,
              }}
            >
              <span className="mono" style={{ color: "var(--accent-2)" }}>
                {bits(OPCODES[op], 4)}
              </span>{" "}
              <b className="mono">{op}</b>
              <span className="mono" style={{ display: "block", color: "var(--muted)", fontSize: ".85rem" }}>
                {DOES[op]("a")}
              </span>
            </button>
          );
        })}
      </div>
    </Stage>
  );
}

function BitGroup({ label, color, children }: { label: string; color: string; children: ReactNode }) {
  return (
    <div>
      <div style={{ color, fontWeight: 700, fontSize: ".85rem", marginBottom: 6 }}>{label}</div>
      <div style={{ display: "flex", gap: 6, padding: 6, borderRadius: 14, border: `2px dashed ${color}` }}>
        {children}
      </div>
    </div>
  );
}

const SPEEDS = [
  { id: "slow", label: "🐢 Slow", ms: 1900 },
  { id: "normal", label: "🚶 Normal", ms: 1150 },
  { id: "fast", label: "🐇 Fast", ms: 520 },
] as const;

type Run = { cpu: CpuState; prev: CpuState; event: CpuEvent | null; n: number };

function fresh(program: Program, n: number): Run {
  const cpu = boot(assemble(program));
  return { cpu, prev: cpu, event: null, n };
}

function ToyCpu() {
  const [program, setProgram] = useState<Program>(PROGRAMS[0]!);
  const [run, setRun] = useState<Run>(() => fresh(PROGRAMS[0]!, 0));
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<(typeof SPEEDS)[number]>(SPEEDS[1]);
  const reduce = useReducedMotion();
  const travelMs = reduce ? 0 : Math.round(speed.ms * 0.62);

  const [arrived, setArrived] = useState(0);
  useEffect(() => {
    const id = window.setTimeout(() => setArrived(run.n), travelMs);
    return () => window.clearTimeout(id);
  }, [run.n, travelMs]);
  const shown = arrived >= run.n ? run.cpu : run.prev;

  const advance = () =>
    setRun((r) => {
      const { next, event } = step(r.cpu);
      return event ? { cpu: next, prev: r.cpu, event, n: r.n + 1 } : r;
    });
  useTicker(playing && !run.cpu.halted, speed.ms, advance);
  useEffect(() => {
    if (run.cpu.halted) setPlaying(false);
  }, [run.cpu.halted]);

  const reset = (p: Program) => {
    setProgram(p);
    setPlaying(false);
    setRun((r) => fresh(p, r.n + 1));
  };

  const phase = run.event ? PHASE_OF[run.event.kind] : null;

  return (
    <Stage
      title={{ en: "A toy CPU", ja: "A toy CPU" }}
      hint={{
        en: 'Each press of Step runs one small step. Try "Count down" and watch the PC when JNZ runs.',
        ja: 'Each press of Step runs one small step. Try "Count down" and watch the PC when JNZ runs.',
      }}
    >
      <div className="controls" style={{ marginTop: 0 }}>
        {PROGRAMS.map((p) => (
          <button
            key={p.id}
            type="button"
            className={p.id === program.id ? "btn primary" : "btn"}
            onClick={() => reset(p)}
          >
            {p.icon} {p.title}
          </button>
        ))}
      </div>
      <p style={{ color: "var(--muted)", margin: "8px 0 12px" }}>{program.blurb}</p>

      <PhaseStrip phase={run.cpu.halted ? null : phase} />
      <CpuDiagram cpu={shown} event={run.event} n={run.n} program={program} travel={travelMs / 1000} />

      <div
        aria-live="polite"
        style={{
          marginTop: 12,
          padding: "10px 14px",
          minHeight: 64,
          borderRadius: 12,
          background: "var(--panel-2)",
          borderLeft: `4px solid ${phase ? PHASE_COLOR[phase] : "var(--line)"}`,
        }}
      >
        {run.event ? (
          <>
            <b
              style={{
                color: phase ? PHASE_COLOR[phase] : undefined,
                textTransform: "uppercase",
                fontSize: ".8rem",
                letterSpacing: ".06em",
              }}
            >
              {run.event.kind === "halt" ? "halt" : phase}
            </b>{" "}
            {narrate(run.event)}
          </>
        ) : (
          <>Press Step to begin. The PC starts at 0, so the first instruction comes from address 0.</>
        )}
      </div>

      <div className="controls">
        <button type="button" className="btn primary" onClick={advance} disabled={run.cpu.halted || playing}>
          Step ›
        </button>
        <button type="button" className="btn" onClick={() => setPlaying((p) => !p)} disabled={run.cpu.halted}>
          {playing ? "❚❚ Pause" : "▶ Play"}
        </button>
        <button type="button" className="btn" onClick={() => reset(program)}>
          ↺ Reset
        </button>
        <span style={{ display: "inline-flex", gap: 4, marginLeft: 6 }}>
          {SPEEDS.map((s) => (
            <button
              key={s.id}
              type="button"
              className="btn"
              aria-pressed={s.id === speed.id}
              onClick={() => setSpeed(s)}
              style={{ padding: "6px 10px", borderColor: s.id === speed.id ? "var(--accent)" : undefined }}
            >
              {s.label}
            </button>
          ))}
        </span>
        <span className="mono" style={{ marginLeft: "auto", color: "var(--muted)", fontSize: ".9rem" }}>
          clock ticks {run.cpu.ticks} · instructions done {run.cpu.retired}
          {run.cpu.halted && " · halted ✓"}
        </span>
      </div>
    </Stage>
  );
}

function PhaseStrip({ phase }: { phase: Phase | null }) {
  const phases: Phase[] = ["fetch", "decode", "execute"];
  return (
    <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 10, flexWrap: "wrap" }}>
      {phases.map((p, i) => {
        const on = p === phase;
        return (
          <div key={p} style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <motion.span
              animate={{ scale: on ? 1.08 : 1, opacity: on ? 1 : 0.45 }}
              style={{
                padding: "4px 14px",
                borderRadius: 99,
                fontWeight: 800,
                fontSize: ".8rem",
                letterSpacing: ".08em",
                textTransform: "uppercase",
                border: `2px solid ${PHASE_COLOR[p]}`,
                color: on ? "var(--bg)" : PHASE_COLOR[p],
                background: on ? PHASE_COLOR[p] : "transparent",
              }}
            >
              {i + 1} {p}
            </motion.span>
            {i < phases.length - 1 && <span style={{ color: "var(--muted)" }}>→</span>}
          </div>
        );
      })}
      <span style={{ color: "var(--muted)", fontSize: ".85rem" }}>↻ repeat</span>
    </div>
  );
}

type Pt = readonly [number, number];
type Unit = "pc" | "ir" | "cu" | "a" | "b" | "alu" | "flags";
type PacketSpec = { route: readonly Pt[]; main: string; sub: string; color: string };
type AddrPath = "pc-ram" | "ir-ram" | "ir-pc" | null;
type Scene = { packets: PacketSpec[]; active: ReadonlySet<Unit>; row: number | null; addr: AddrPath; dataBus: boolean };

const ADDR_Y = 258;
const DATA_Y = 490;
const GUTTER_X = 642;
const rowY = (r: number) => 71 + 30 * r;
const toRam = (busY: number, r: number): Pt[] => [
  [GUTTER_X, busY],
  [GUTTER_X, rowY(r)],
  [680, rowY(r)],
];
const fromRam = (busY: number, r: number): Pt[] => toRam(busY, r).reverse();

const ROUTE = {
  pcToRam: (r: number): Pt[] => [[98, 228], [98, ADDR_Y], ...toRam(ADDR_Y, r)],
  irToRam: (r: number): Pt[] => [[388, 228], [388, ADDR_Y], ...toRam(ADDR_Y, r)],
  ramToIr: (r: number): Pt[] => [...fromRam(DATA_Y, r), [560, DATA_Y], [560, 196], [452, 196]],
  ramToA: (r: number): Pt[] => [...fromRam(DATA_Y, r), [48, DATA_Y], [48, 350]],
  ramToB: (r: number): Pt[] => [...fromRam(DATA_Y, r), [420, DATA_Y], [420, 322], [352, 322]],
  aToRam: (r: number): Pt[] => [[48, 354], [48, DATA_Y], ...toRam(DATA_Y, r)],
  aluToA: [
    [188, 438],
    [188, DATA_Y],
    [48, DATA_Y],
    [48, 350],
  ] as Pt[],
  irToPc: [
    [388, 228],
    [388, ADDR_Y],
    [98, ADDR_Y],
    [98, 228],
  ] as Pt[],
};

function scene(e: CpuEvent | null): Scene {
  const s = (
    active: Unit[],
    packets: PacketSpec[] = [],
    row: number | null = null,
    addr: AddrPath = null,
    dataBus = false,
  ): Scene => ({
    packets,
    active: new Set(active),
    row,
    addr,
    dataBus,
  });
  const addr = (a: number, route: Pt[]): PacketSpec => ({
    route,
    main: `addr ${a}`,
    sub: bits(a, 4),
    color: "var(--warn)",
  });
  const data = (v: number, route: Pt[], main = String(v)): PacketSpec => ({
    route,
    main,
    sub: nibbles(v),
    color: "var(--electron)",
  });
  if (!e) return s([]);
  switch (e.kind) {
    case "fetch-addr":
      return s(["pc"], [addr(e.addr, ROUTE.pcToRam(e.addr))], e.addr, "pc-ram");
    case "fetch-read": {
      const ins = decode(e.byte);
      return s(["ir"], [data(e.byte, ROUTE.ramToIr(e.addr), ins ? mnemonic(ins) : "???")], e.addr, null, true);
    }
    case "pc-inc":
      return s(["pc"]);
    case "decode":
      return s(
        ["ir", "cu"],
        [
          {
            route: [
              [268, 164],
              [268, 126],
            ],
            main: bits(e.byte >> 4, 4),
            sub: "opcode",
            color: "var(--accent-2)",
          },
          {
            route: [
              [388, 164],
              [388, 126],
            ],
            main: bits(e.byte, 4),
            sub: "operand",
            color: "var(--accent-2)",
          },
        ],
      );
    case "operand-addr":
      return s(["ir", "cu"], [addr(e.addr, ROUTE.irToRam(e.addr))], e.addr, "ir-ram");
    case "read":
      return s(
        [e.into],
        [data(e.value, e.into === "a" ? ROUTE.ramToA(e.addr) : ROUTE.ramToB(e.addr))],
        e.addr,
        null,
        true,
      );
    case "alu":
      return s(
        ["a", "b", "alu"],
        [
          data(e.x, [
            [98, 354],
            [98, 398],
          ]),
          data(e.y, [
            [278, 354],
            [278, 398],
          ]),
        ],
      );
    case "write-back":
      return s(["alu", "a", "flags"], [data(e.value, ROUTE.aluToA)], null, null, true);
    case "store":
      return s(["a"], [data(e.value, ROUTE.aToRam(e.addr))], e.addr, null, true);
    case "jump":
      return e.taken
        ? s(
            ["cu", "pc", ...(e.op === "JMP" ? [] : (["flags"] as const))],
            [addr(e.target, ROUTE.irToPc)],
            null,
            "ir-pc",
          )
        : s(["cu", "flags"]);
    case "halt":
      return s(["cu"]);
  }
}

function narrate(e: CpuEvent): string {
  switch (e.kind) {
    case "fetch-addr":
      return `The PC holds ${e.addr}, so address ${e.addr} (${bits(e.addr, 4)}) travels along the address bus to RAM.`;
    case "fetch-read": {
      const ins = decode(e.byte);
      return `RAM sends back the byte at address ${e.addr}: ${nibbles(e.byte)}${ins ? ` (${mnemonic(ins)})` : ""}. The IR now holds it.`;
    }
    case "pc-inc":
      return `The PC adds 1 (${e.from} → ${e.to}), so it already points at the next instruction.`;
    case "decode":
      return e.ins
        ? `The control unit splits ${nibbles(e.byte)}: opcode ${bits(e.byte >> 4, 4)} means ${e.ins.op}, operand ${bits(e.byte, 4)} means ${addrOf(e.ins)}. Plan: ${DOES[e.ins.op](addrOf(e.ins))}.`
        : `The control unit doesn't recognise opcode ${bits(e.byte >> 4, 4)}, so the CPU will stop.`;
    case "operand-addr":
      return `The instruction needs RAM box ${e.addr}, so the control unit puts address ${e.addr} on the address bus.`;
    case "read":
      return e.into === "a"
        ? `RAM sends ${e.value} back on the data bus, into register A.`
        : `RAM sends ${e.value} back on the data bus, into register B, ready for the ALU.`;
    case "alu":
      return `The ALU ${e.op === "ADD" ? "adds" : "subtracts"}: ${e.x} ${e.op === "ADD" ? "+" : "−"} ${e.y} = ${e.result}.`;
    case "write-back":
      return `The result ${e.value} goes back into A. Flags: Z = ${e.flags.z ? "1 (it's zero)" : "0 (not zero)"}, C = ${e.flags.c ? "1 (it didn't fit)" : "0"}.`;
    case "store":
      return `The value in A, ${e.value}, travels on the data bus, and RAM stores it in box ${e.addr}.`;
    case "jump":
      if (e.op === "JMP") return `JMP writes ${e.target} into the PC. The next fetch comes from address ${e.target}.`;
      if (e.taken) {
        return `Z is ${e.flags.z ? 1 : 0}, so ${e.op} jumps and the PC becomes ${e.target}. The next fetch comes from address ${e.target}, so the loop runs again.`;
      }
      return `Z is ${e.flags.z ? 1 : 0}, so ${e.op} does nothing. The PC keeps pointing at the next instruction and the loop ends.`;
    case "halt":
      return e.ins
        ? "The program is finished, so the CPU stops. Look in RAM for the answer!"
        : "That byte isn't an instruction, so the CPU stops.";
  }
}

function CpuDiagram({
  cpu,
  event,
  n,
  program,
  travel,
}: {
  cpu: CpuState;
  event: CpuEvent | null;
  n: number;
  program: Program;
  travel: number;
}) {
  const sc = scene(event);
  const on = (u: Unit) => sc.active.has(u);
  const decoded = current(cpu);
  const finished = PHASE_OF[upcoming(cpu) ?? "halt"] === "fetch";
  const phase = event ? PHASE_OF[event.kind] : null;
  const glow = phase ? PHASE_COLOR[phase] : "var(--accent)";
  const labels = new Map(program.data.map((d) => [d.addr, d.label]));

  return (
    <div style={{ overflowX: "auto", contain: "inline-size" }}>
      <svg
        viewBox="0 0 900 560"
        role="img"
        aria-label="Toy CPU diagram with control unit, registers, ALU, buses and RAM"
        style={{ minWidth: 640 }}
      >
        <defs>
          <filter id="cpu-glow" filterUnits="userSpaceOnUse" x={-40} y={-40} width={980} height={640}>
            <feGaussianBlur stdDeviation="5" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <rect x={8} y={8} width={612} height={544} rx={18} fill="none" stroke="var(--line)" strokeWidth={2} />
        <text x={24} y={32} fill="var(--muted)" fontSize={13} fontWeight={800} letterSpacing=".12em">
          CPU
        </text>
        <rect
          x={662}
          y={8}
          width={230}
          height={544}
          rx={18}
          fill="var(--panel-2)"
          stroke="var(--line)"
          strokeWidth={2}
        />
        <text x={678} y={34} fill="var(--muted)" fontSize={13} fontWeight={800} letterSpacing=".12em">
          RAM
        </text>
        <text x={884} y={34} fill="var(--muted)" fontSize={11} textAnchor="end">
          ▶ = where PC points
        </text>

        <Wire d={`M98 228 V${ADDR_Y} H388`} color="var(--warn)" lit={sc.addr === "pc-ram" || sc.addr === "ir-pc"} />
        <Wire d={`M388 228 V${ADDR_Y}`} color="var(--warn)" lit={sc.addr === "ir-ram" || sc.addr === "ir-pc"} />
        <Wire
          d={`M388 ${ADDR_Y} H${GUTTER_X}`}
          color="var(--warn)"
          lit={sc.addr === "pc-ram" || sc.addr === "ir-ram"}
        />
        <Wire
          d={`M48 354 V${DATA_Y} H${GUTTER_X} M188 438 V${DATA_Y} M352 322 H420 V${DATA_Y} M560 ${DATA_Y} V266 A8 8 0 0 0 560 250 V196 H452`}
          color="var(--electron)"
          lit={sc.dataBus}
        />
        <Wire d={`M${GUTTER_X} ${rowY(0)} V${rowY(MEM_SIZE - 1)}`} color="var(--muted)" lit={sc.row !== null} />
        <Wire
          d="M98 354 V386 M278 354 V386 M290 412 H324 M268 164 V140 M388 164 V140"
          color="var(--muted)"
          lit={false}
        />
        <text x={470} y={ADDR_Y - 8} fill="var(--warn)" fontSize={11} fontWeight={700} letterSpacing=".08em">
          ADDRESS BUS
        </text>
        <text x={448} y={DATA_Y + 20} fill="var(--electron)" fontSize={11} fontWeight={700} letterSpacing=".08em">
          DATA BUS
        </text>

        <Box x={28} y={44} w={572} h={96} lit={on("cu")} glow={glow}>
          <text x={44} y={66} fill="var(--text)" fontSize={13} fontWeight={800} letterSpacing=".08em">
            CONTROL UNIT
          </text>
          <text x={584} y={66} fill="var(--muted)" fontSize={12} textAnchor="end">
            {cpu.halted
              ? "stopped"
              : !decoded
                ? "waiting for an instruction…"
                : finished
                  ? "finished ✓, fetching the next one"
                  : "decoded ✓"}
          </text>
          <DecodeCell
            x={44}
            label="opcode"
            big={decoded ? decoded.op : "—"}
            small={decoded ? bits(OPCODES[decoded.op], 4) : ""}
          />
          <DecodeCell
            x={226}
            label="operand"
            big={decoded && decoded.op !== "HALT" ? String(decoded.addr) : "—"}
            small={decoded ? bits(cpu.ir, 4) : ""}
          />
          <DecodeCell
            x={408}
            w={176}
            label="does"
            big={decoded ? DOES[decoded.op](addrOf(decoded)) : "—"}
            small=""
            mono
          />
        </Box>

        <Box x={28} y={164} w={140} h={64} lit={on("pc")} glow={glow}>
          <RegTitle x={40} y={182} title="PC" sub="program counter" />
          <Value x={98} y={212} value={cpu.pc} width={4} />
          {event?.kind === "pc-inc" && (
            <motion.text
              key={n}
              x={150}
              y={196}
              fill="var(--good)"
              fontSize={16}
              fontWeight={800}
              initial={{ opacity: 1, y: 0 }}
              animate={{ opacity: 0, y: -18 }}
              transition={{ duration: 1 }}
            >
              +1
            </motion.text>
          )}
        </Box>

        <Box x={208} y={164} w={240} h={64} lit={on("ir")} glow={glow}>
          <RegTitle x={220} y={182} title="IR" sub="instruction register" />
          <line x1={328} y1={186} x2={328} y2={222} stroke="var(--line)" />
          <ValueText key={`op${cpu.ir}`} x={268} y={214} text={bits(cpu.ir >> 4, 4)} color="var(--accent-2)" />
          <ValueText key={`arg${cpu.ir}`} x={388} y={214} text={bits(cpu.ir, 4)} color="var(--electron)" />
        </Box>

        <Box x={28} y={290} w={140} h={64} lit={on("a")} glow={glow}>
          <RegTitle x={40} y={308} title="A" sub="accumulator" />
          <Value x={98} y={338} value={cpu.a} width={8} />
        </Box>
        <Box x={208} y={290} w={140} h={64} lit={on("b")} glow={glow}>
          <RegTitle x={220} y={308} title="B" sub="ALU helper" />
          <Value x={278} y={338} value={cpu.b} width={8} />
        </Box>

        <motion.polygon
          points="60,386 316,386 258,438 118,438"
          fill={on("alu") ? "color-mix(in srgb, var(--accent) 22%, var(--panel-2))" : "var(--panel-2)"}
          stroke={on("alu") ? glow : "var(--line)"}
          strokeWidth={on("alu") ? 3 : 2}
          filter={on("alu") ? "url(#cpu-glow)" : undefined}
        />
        <text
          x={188}
          y={404}
          fill="var(--muted)"
          fontSize={12}
          fontWeight={800}
          textAnchor="middle"
          letterSpacing=".1em"
        >
          ALU
        </text>
        {cpu.alu && (
          <motion.text
            key={`alu${n}`}
            x={188}
            y={428}
            fill="var(--accent)"
            fontSize={17}
            fontWeight={800}
            textAnchor="middle"
            className="mono"
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            {cpu.alu.x} {cpu.alu.op === "ADD" ? "+" : "−"} {cpu.alu.y} = {cpu.alu.result}
          </motion.text>
        )}

        <Box x={324} y={384} w={84} h={56} lit={on("flags")} glow={glow}>
          <text
            x={366}
            y={398}
            fill="var(--muted)"
            fontSize={10}
            fontWeight={800}
            textAnchor="middle"
            letterSpacing=".1em"
          >
            FLAGS
          </text>
          <Flag x={332} label="Z" value={cpu.flags.z} />
          <Flag x={370} label="C" value={cpu.flags.c} />
        </Box>

        {Array.from({ length: MEM_SIZE }, (_, r) => {
          const byte = cpu.mem[r] ?? 0;
          const isCode = r < program.code.length;
          const label = labels.get(r);
          const ins = decode(byte);
          const meaning = isCode && ins ? mnemonic(ins) : label ? `${label} = ${byte}` : "·";
          const selected = sc.row === r;
          return (
            <g key={r}>
              <rect
                x={668}
                y={rowY(r) - 13}
                width={218}
                height={26}
                rx={6}
                fill={selected ? "color-mix(in srgb, var(--warn) 22%, transparent)" : "transparent"}
                stroke={selected ? "var(--warn)" : "transparent"}
              />
              <text x={700} y={rowY(r) + 4} fill="var(--muted)" fontSize={12} textAnchor="end" className="mono">
                {r}
              </text>
              <motion.text
                key={`${r}-${byte}`}
                x={710}
                y={rowY(r) + 5}
                fontSize={13}
                className="mono"
                fill={isCode ? "var(--accent-2)" : label ? "var(--electron)" : "var(--off)"}
                initial={{ opacity: 0.2 }}
                animate={{ opacity: 1 }}
              >
                {nibbles(byte)}
              </motion.text>
              <text
                x={792}
                y={rowY(r) + 4}
                fontSize={12}
                fill={isCode ? "var(--text)" : label ? "var(--electron)" : "var(--off)"}
                className={isCode ? "mono" : undefined}
                fontWeight={label ? 700 : 400}
              >
                {meaning}
              </text>
            </g>
          );
        })}
        <motion.text
          x={674}
          fontSize={12}
          fill="var(--electron)"
          initial={false}
          animate={{ y: rowY(cpu.pc) + 4 }}
          transition={{ type: "spring", stiffness: 260, damping: 24 }}
        >
          ▶
        </motion.text>

        {travel > 0 && sc.packets.map((p, i) => <Packet key={`${n}-${i}`} spec={p} travel={travel} />)}
      </svg>
    </div>
  );
}

function Wire({ d, color, lit }: { d: string; color: string; lit: boolean }) {
  return (
    <motion.path
      d={d}
      fill="none"
      stroke={color}
      strokeLinecap="round"
      strokeLinejoin="round"
      initial={false}
      animate={{ opacity: lit ? 1 : 0.35, strokeWidth: lit ? 5 : 3 }}
      filter={lit ? "url(#cpu-glow)" : undefined}
    />
  );
}

function Box({
  x,
  y,
  w,
  h,
  lit,
  glow,
  children,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  lit: boolean;
  glow: string;
  children: ReactNode;
}) {
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={12}
        fill={lit ? `color-mix(in srgb, ${glow} 16%, var(--panel-2))` : "var(--panel-2)"}
        stroke={lit ? glow : "var(--line)"}
        strokeWidth={lit ? 3 : 2}
        filter={lit ? "url(#cpu-glow)" : undefined}
        style={{ transition: "fill .25s, stroke .25s" }}
      />
      {children}
    </g>
  );
}

function RegTitle({ x, y, title, sub }: { x: number; y: number; title: string; sub: string }) {
  return (
    <text x={x} y={y} fontSize={13}>
      <tspan fill="var(--text)" fontWeight={800}>
        {title}
      </tspan>
      <tspan fill="var(--muted)" fontSize={11} dx={6}>
        {sub}
      </tspan>
    </text>
  );
}

function Value({ x, y, value, width }: { x: number; y: number; value: number; width: 4 | 8 }) {
  return (
    <motion.g
      key={value}
      initial={{ opacity: 0, scale: 1.35 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
    >
      <text x={x - 6} y={y} fill="var(--text)" fontSize={20} fontWeight={800} textAnchor="end" className="mono">
        {value}
      </text>
      <text x={x + 2} y={y - 1} fill="var(--muted)" fontSize={11} className="mono">
        {width === 4 ? bits(value, 4) : nibbles(value)}
      </text>
    </motion.g>
  );
}

function ValueText({ x, y, text, color }: { x: number; y: number; text: string; color: string }) {
  return (
    <motion.text
      x={x}
      y={y}
      fill={color}
      fontSize={20}
      fontWeight={800}
      textAnchor="middle"
      className="mono"
      initial={{ opacity: 0, scale: 1.35 }}
      animate={{ opacity: 1, scale: 1 }}
    >
      {text}
    </motion.text>
  );
}

function DecodeCell({
  x,
  w = 170,
  label,
  big,
  small,
  mono,
}: {
  x: number;
  w?: number;
  label: string;
  big: string;
  small: string;
  mono?: boolean;
}) {
  return (
    <g>
      <rect x={x} y={78} width={w} height={52} rx={10} fill="var(--panel)" stroke="var(--line)" />
      <text x={x + 10} y={94} fill="var(--muted)" fontSize={10} fontWeight={700} letterSpacing=".1em">
        {label.toUpperCase()}
      </text>
      <motion.text
        key={big}
        x={x + 10}
        y={120}
        fill="var(--text)"
        fontSize={mono ? 15 : 19}
        fontWeight={800}
        className={mono ? "mono" : undefined}
        initial={{ opacity: 0, x: -8 }}
        animate={{ opacity: 1, x: 0 }}
      >
        {big}
      </motion.text>
      {small && (
        <text x={x + w - 10} y={120} fill="var(--accent-2)" fontSize={12} textAnchor="end" className="mono">
          {small}
        </text>
      )}
    </g>
  );
}

function Flag({ x, label, value }: { x: number; label: string; value: boolean }) {
  return (
    <g>
      <rect
        x={x}
        y={404}
        width={30}
        height={28}
        rx={7}
        fill={value ? "color-mix(in srgb, var(--accent) 30%, var(--panel))" : "var(--off)"}
        stroke={value ? "var(--accent)" : "var(--line)"}
        style={{ transition: "fill .25s, stroke .25s" }}
      />
      <text
        x={x + 15}
        y={423}
        textAnchor="middle"
        fontSize={12}
        fontWeight={800}
        fill={value ? "var(--accent)" : "var(--muted)"}
        className="mono"
      >
        {label}={value ? 1 : 0}
      </text>
    </g>
  );
}

function Packet({ spec, travel }: { spec: PacketSpec; travel: number }) {
  const { route } = spec;
  const lengths = route.slice(1).map((p, i) => Math.hypot(p[0] - route[i]![0], p[1] - route[i]![1]));
  const total = lengths.reduce((a, b) => a + b, 0) || 1;
  const times = [0];
  lengths.forEach((l) => times.push(times[times.length - 1]! + l / total));
  const hold = 0.28;
  const end = travel / (travel + hold);
  return (
    <motion.g
      initial={{ x: route[0]![0], y: route[0]![1], opacity: 0 }}
      animate={{ x: route.map((p) => p[0]), y: route.map((p) => p[1]), opacity: [0, 1, 1, 0] }}
      transition={{
        x: { duration: travel, times, ease: "linear" },
        y: { duration: travel, times, ease: "linear" },
        opacity: { duration: travel + hold, times: [0, 0.06, end, 1] },
      }}
      style={{ pointerEvents: "none" }}
    >
      <rect
        x={-40}
        y={-17}
        width={80}
        height={34}
        rx={9}
        fill="var(--bg)"
        stroke={spec.color}
        strokeWidth={2.5}
        filter="url(#cpu-glow)"
      />
      <text y={-1} textAnchor="middle" fontSize={13} fontWeight={800} fill={spec.color} className="mono">
        {spec.main}
      </text>
      <text y={12} textAnchor="middle" fontSize={9.5} fill="var(--muted)" className="mono">
        {spec.sub}
      </text>
    </motion.g>
  );
}
