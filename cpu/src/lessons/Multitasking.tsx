import { useMemo, useState, type ReactNode } from "react";
import { LayoutGroup, motion, MotionConfig } from "motion/react";
import { Callout, Stage, useTicker } from "../components/ui";
import { RealPhotos } from "../components/RealPhotos";
import { APPS, withGameThreads } from "./multitasking/apps";
import {
  simulate,
  snapshot,
  summarize,
  type CoreNow,
  type ProcNow,
  type Process,
  type TimelineEvent,
} from "./multitasking/scheduler";

const SWITCH_COST = 1;
const MULTI_SLICE = 3;
const TICK_MS = 50;
const UNITS_PER_TICK = 0.125;
const SWITCH_SLOWDOWN = 0.5;

export default function MultitaskingLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        Right now your computer is running hundreds of programs: music, a browser, chat, background updates. But one CPU
        core can only follow one stream of instructions at a time. So how does everything seem to run at once?
      </p>
      <p>
        The <b>operating system</b> (OS) is a program whose job is to share the CPU between programs. Its{" "}
        <b>scheduler</b> gives each program a short turn, called a <b>time slice</b>, then moves on to the next one in
        line. The turns are so short that all the programs seem to run at once. Taking turns in a circle like this is
        called <b>round-robin</b> scheduling.
      </p>

      <SingleCoreStage />

      <h2>The context switch</h2>
      <p>
        Every program has its own register values: its own PC, its own A and B. To pause a program, the OS <b>saves</b>{" "}
        those registers into that program's box in memory. To resume another program, it <b>loads</b> that program's
        saved registers back into the core. The program continues from exactly where it stopped, and it cannot tell that
        it was paused. That swap is a <b>context switch</b>. Watch the little register tag move between the core and the
        cards above. No program does any work while the tag moves. Those moments are the grey striped blocks on the
        timeline.
      </p>
      <p>
        The time slice slider controls a trade-off. Tiny slices mean lots of switches, so a big share of the core's time
        goes to switching. Huge slices mean few switches. But while 🎮 Game has the core for a long turn, 🎵 Music and
        💬 Chat have to wait, and the computer feels laggy. Real systems pick slices of a few milliseconds.
      </p>

      <h2>Who decides when to switch? Interrupts</h2>
      <p>
        A program never has to give up the CPU on its own. A small <b>timer</b> chip sends the core an <b>interrupt</b>{" "}
        when the time slice is up. An interrupt is a signal that makes the CPU stop the current program and jump into
        the OS. The OS then picks which program runs next. The core shows ⏰ when this happens. Devices send interrupts
        too. When the disk or the network delivers data, it sends an interrupt, and the waiting program goes back in
        line. Its card shows 📨.
      </p>
      <p>
        Disks and networks are thousands to millions of times slower than the CPU. A program that's waiting for them is{" "}
        <b>blocked</b>. The scheduler skips it and gives the core to a program that is ready to run. In the timeline,
        look at the 💤 rows for 🎵 Music and 🌐 Browser.
      </p>

      <h2>More cores: real parallelism</h2>
      <p>
        A <b>multi-core</b> chip puts several complete cores on one piece of silicon. Each has its own registers, ALU
        and fetch-decode-execute loop, so different programs run at the same instant. The scheduler now hands out turns
        on every core.
      </p>
      <p>
        One program can also split its work into <b>threads</b>: separate streams of instructions that share the
        program's memory. With spare cores, a two-thread game can run on two cores at once.
      </p>

      <MultiCoreStage />
      <RealPhotos ids={["amd-phenom-x4-die", "core-i9-13900k-die-labeled", "frontier-supercomputer"]} />

      <Callout kind="idea">
        <p>
          More cores only help when there is enough work to share. Give 4 cores to a single one-thread program and three
          of them sit idle. That's why programs that need speed, like games, video editors, and browsers, are written to
          use many threads.
        </p>
      </Callout>
      <Callout kind="fact">
        <p>
          A phone today has around 6 to 8 cores, and a laptop often has 8 to 16 or more. Your OS manages thousands of
          threads and switches each core hundreds or thousands of times every second. The demos here run much slower so
          you can watch.
        </p>
      </Callout>
    </MotionConfig>
  );
}

function SingleCoreStage() {
  const [slice, setSlice] = useState(3);
  const events = useMemo(() => simulate(APPS, { slice, switchCost: SWITCH_COST, cores: 1 }), [slice]);
  const stats = useMemo(() => summarize(events, APPS), [events]);
  const axisEnd = useMemo(
    () =>
      Math.max(
        ...[1, 12].map((s) => summarize(simulate(APPS, { slice: s, switchCost: SWITCH_COST, cores: 1 }), APPS).end),
      ),
    [],
  );
  const verdict =
    stats.switchShare > 0.35
      ? {
          icon: "😵",
          text: "Mostly switching! A big share of the core's time goes to saving and loading registers.",
          color: "var(--bad)",
        }
      : stats.longestWait > 15
        ? { icon: "🐌", text: "Laggy! Long turns make other programs freeze while they wait.", color: "var(--warn)" }
        : {
            icon: "👍",
            text: "A good balance. Little time goes to switching, and no program waits too long.",
            color: "var(--good)",
          };

  return (
    <Stage title={{ en: "One core, four programs", ja: "One core, four programs" }} hint={{ en: "Press Play, then drag the time slice slider and compare the numbers.", ja: "Press Play, then drag the time slice slider and compare the numbers." }}>
      <SchedulerView group="one" processes={APPS} events={events} cores={1} axisEnd={axisEnd} />

      <div style={{ display: "flex", flexWrap: "wrap", gap: 16, alignItems: "center", marginTop: 16 }}>
        <label style={{ display: "flex", alignItems: "center", gap: 10, fontWeight: 700 }}>
          Time slice
          <input
            type="range"
            min={1}
            max={12}
            value={slice}
            onChange={(e) => setSlice(Number(e.target.value))}
            style={{ accentColor: "var(--accent)", width: 200 }}
          />
          <span className="mono" style={{ minWidth: 52 }}>
            {slice} ms
          </span>
        </label>
        <span style={{ color: "var(--muted)", fontSize: ".85rem" }}>Each context switch costs {SWITCH_COST} ms.</span>
      </div>
      <div
        style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 10, marginTop: 12 }}
      >
        <Stat label="everything finished at" value={`${stats.end} ms`} />
        <Stat
          label="time lost to switching"
          value={`${Math.round(stats.switchShare * 100)}%`}
          meter={stats.switchShare / 0.5}
          bad={stats.switchShare > 0.35}
        />
        <Stat
          label="longest a program waited for a turn"
          value={`${stats.longestWait} ms`}
          meter={stats.longestWait / 22}
          bad={stats.longestWait > 15}
        />
      </div>
      <motion.p
        key={verdict.icon}
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        style={{ margin: "12px 0 0", color: verdict.color, fontWeight: 600 }}
      >
        {verdict.icon} {verdict.text}
      </motion.p>
    </Stage>
  );
}

function MultiCoreStage() {
  const [cores, setCores] = useState(1);
  const [threads, setThreads] = useState(false);
  const processes = useMemo(() => (threads ? withGameThreads(APPS) : [...APPS]), [threads]);
  const ends = useMemo(
    () =>
      [1, 2, 4].map((c) => ({
        cores: c,
        end: summarize(simulate(processes, { slice: MULTI_SLICE, switchCost: SWITCH_COST, cores: c }), processes).end,
      })),
    [processes],
  );
  const events = useMemo(
    () => simulate(processes, { slice: MULTI_SLICE, switchCost: SWITCH_COST, cores }),
    [processes, cores],
  );
  const axisEnd = useMemo(
    () =>
      Math.max(
        ...[APPS, withGameThreads(APPS)].map(
          (ps) => summarize(simulate(ps, { slice: MULTI_SLICE, switchCost: SWITCH_COST, cores: 1 }), ps).end,
        ),
      ),
    [],
  );
  const slowest = Math.max(...ends.map((e) => e.end));

  return (
    <Stage
      title={{ en: "Add more cores", ja: "Add more cores" }}
      hint={{ en: "Switch between 1, 2 and 4 cores. Then split the game into 2 threads and try 4 cores again.", ja: "Switch between 1, 2 and 4 cores. Then split the game into 2 threads and try 4 cores again." }}
    >
      <div className="controls" style={{ marginTop: 0, marginBottom: 12 }}>
        {[1, 2, 4].map((c) => (
          <button
            key={c}
            type="button"
            className={c === cores ? "btn primary" : "btn"}
            aria-pressed={c === cores}
            onClick={() => setCores(c)}
          >
            {c} core{c > 1 ? "s" : ""}
          </button>
        ))}
        <label style={{ display: "inline-flex", alignItems: "center", gap: 8, marginLeft: 12, cursor: "pointer" }}>
          <input
            type="checkbox"
            checked={threads}
            onChange={(e) => setThreads(e.target.checked)}
            style={{ accentColor: "var(--accent)", width: 18, height: 18 }}
          />
          Split 🎮 Game into 2 threads
        </label>
      </div>

      <SchedulerView group="multi" processes={processes} events={events} cores={cores} axisEnd={axisEnd} />

      <div style={{ display: "grid", gap: 6, marginTop: 16 }}>
        {ends.map((e) => {
          const on = e.cores === cores;
          return (
            <div
              key={e.cores}
              style={{
                display: "grid",
                gridTemplateColumns: "120px 1fr",
                gap: 10,
                alignItems: "center",
                opacity: on ? 1 : 0.55,
              }}
            >
              <span style={{ fontWeight: on ? 700 : 400, fontSize: ".9rem" }}>
                {e.cores} core{e.cores > 1 ? "s" : ""}
              </span>
              <div style={{ height: 22, background: "var(--panel-2)", borderRadius: 6, overflow: "hidden" }}>
                <motion.div
                  initial={false}
                  animate={{ width: `${(e.end / slowest) * 100}%` }}
                  style={{
                    height: "100%",
                    borderRadius: 6,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "flex-end",
                    paddingRight: 8,
                    fontSize: ".8rem",
                    fontWeight: 700,
                    color: "var(--bg)",
                    whiteSpace: "nowrap",
                    background: on ? "linear-gradient(90deg, var(--accent), var(--accent-2))" : "var(--muted)",
                  }}
                >
                  all done at {e.end} ms
                </motion.div>
              </div>
            </div>
          );
        })}
      </div>
    </Stage>
  );
}

function Stat({ label, value, meter, bad }: { label: string; value: string; meter?: number; bad?: boolean }) {
  return (
    <div
      style={{
        padding: "10px 12px",
        borderRadius: 12,
        background: "var(--panel-2)",
        border: `1px solid ${bad ? "var(--bad)" : "var(--line)"}`,
      }}
    >
      <motion.div
        key={value}
        initial={{ scale: 1.15 }}
        animate={{ scale: 1 }}
        className="mono"
        style={{
          fontSize: "1.3rem",
          fontWeight: 800,
          color: bad ? "var(--bad)" : "var(--text)",
          transformOrigin: "left",
        }}
      >
        {value}
      </motion.div>
      <div style={{ color: "var(--muted)", fontSize: ".8rem" }}>{label}</div>
      {meter !== undefined && (
        <div style={{ height: 6, borderRadius: 99, background: "var(--line)", marginTop: 6, overflow: "hidden" }}>
          <motion.div
            initial={false}
            animate={{ width: `${Math.min(1, meter) * 100}%` }}
            style={{ height: "100%", borderRadius: 99, background: bad ? "var(--bad)" : "var(--accent)" }}
          />
        </div>
      )}
    </div>
  );
}

function loading(c: Extract<CoreNow, { kind: "switch" }>): boolean {
  return c.from === null || c.progress >= 0.5;
}

function registers(processes: readonly Process[], pid: string, work: number): { pc: number; a: number } {
  const i = processes.findIndex((p) => p.id === pid);
  const done = Math.floor(work);
  return { pc: 100 * (i + 1) + done * 4, a: (37 * (i + 3) * (done + 1)) % 256 };
}

function switchReason(events: readonly TimelineEvent[], core: number, at: number, byId: Map<string, Process>): string {
  const before = events.find((e) => e.kind === "run" && e.core === core && e.end === at);
  if (!before || before.kind !== "run") return "🚀 Starting up";
  const p = byId.get(before.pid);
  const who = p ? `${p.icon} ${p.name}` : before.pid;
  if (before.until === "slice") return `⏰ Timer interrupt! Time's up for ${who}`;
  if (before.until === "io") return `💤 ${who} must wait for the ${p?.io?.on ?? "device"}`;
  return `✓ ${who} finished`;
}

function SchedulerView({
  group,
  processes,
  events,
  cores,
  axisEnd,
}: {
  group: string;
  processes: readonly Process[];
  events: readonly TimelineEvent[];
  cores: number;
  axisEnd: number;
}) {
  const end = useMemo(() => summarize(events, processes).end, [events, processes]);
  const [rawT, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  const t = Math.min(rawT, end);
  const finished = t >= end;
  const now = snapshot(events, processes, cores, t);
  const switching = now.cores.some((c) => c.kind === "switch");
  useTicker(playing && !finished, TICK_MS, () =>
    setT((x) => Math.min(x + UNITS_PER_TICK * (switching ? SWITCH_SLOWDOWN : 1), end)),
  );
  const byId = new Map(processes.map((p) => [p.id, p]));

  const regsOnCore = (pid: string): number | null => {
    const proc = now.procs[pid]!;
    if (proc.status === "running") return proc.core;
    if (proc.status === "switching" && proc.core !== null) {
      const c = now.cores[proc.core];
      return c?.kind === "switch" && loading(c) ? proc.core : null;
    }
    return null;
  };
  const regTag = (pid: string) => {
    const r = registers(processes, pid, now.procs[pid]!.work);
    const p = byId.get(pid)!;
    return (
      <motion.div
        key={pid}
        layoutId={`${group}-regs-${pid}`}
        transition={{ type: "spring", stiffness: 260, damping: 28 }}
        className="mono"
        style={{
          display: "inline-flex",
          gap: 8,
          padding: "3px 8px",
          borderRadius: 8,
          fontSize: ".78rem",
          background: "var(--bg)",
          border: `2px solid ${p.color}`,
          whiteSpace: "nowrap",
        }}
      >
        <span aria-hidden>{p.icon}</span>
        <span>PC {r.pc}</span>
        <span>A {r.a}</span>
      </motion.div>
    );
  };

  return (
    <LayoutGroup id={group}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 8 }}>
        {processes.map((p) => (
          <ProcessCard
            key={p.id}
            process={p}
            now={now.procs[p.id]!}
            t={t}
            events={events}
            regs={regsOnCore(p.id) === null ? regTag(p.id) : null}
          />
        ))}
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: `repeat(${Math.min(cores, 4)}, minmax(0, 1fr))`,
          gap: 8,
          marginTop: 12,
        }}
      >
        {now.cores.map((c, k) => (
          <CoreBox
            key={k}
            index={k}
            core={c}
            byId={byId}
            reason={c.kind === "switch" ? switchReason(events, k, c.event.start, byId) : null}
          >
            {processes.filter((p) => regsOnCore(p.id) === k).map((p) => regTag(p.id))}
          </CoreBox>
        ))}
      </div>

      <Gantt processes={processes} events={events} cores={cores} axisEnd={axisEnd} t={t} />

      <div className="controls">
        <button
          type="button"
          className="btn primary"
          onClick={() => {
            if (finished) setT(0);
            setPlaying((p) => (finished ? true : !p));
          }}
        >
          {playing && !finished ? "❚❚ Pause" : finished ? "↺ Replay" : "▶ Play"}
        </button>
        <button
          type="button"
          className="btn"
          onClick={() => {
            setT(0);
            setPlaying(false);
          }}
        >
          ↺ Restart
        </button>
        <input
          type="range"
          aria-label="Scrub through time"
          min={0}
          max={end}
          step={0.25}
          value={t}
          onChange={(e) => {
            setPlaying(false);
            setT(Number(e.target.value));
          }}
          style={{ flex: "1 1 160px", accentColor: "var(--accent-2)" }}
        />
        <span className="mono" style={{ color: "var(--muted)", minWidth: 110, textAlign: "right" }}>
          t = {t.toFixed(1)} ms
        </span>
      </div>
    </LayoutGroup>
  );
}

const STATUS: Record<ProcNow["status"], { text: (now: ProcNow) => string; color: string }> = {
  running: { text: (now) => `▶ running on core ${(now.core ?? 0) + 1}`, color: "var(--accent)" },
  switching: { text: () => "⇄ registers loading…", color: "var(--accent-2)" },
  ready: { text: () => "⏳ waiting for a turn", color: "var(--muted)" },
  blocked: { text: (now) => `💤 waiting for ${now.on ?? "I/O"}`, color: "var(--warn)" },
  done: { text: () => "✓ done", color: "var(--good)" },
};

function ProcessCard({
  process: p,
  now,
  t,
  events,
  regs,
}: {
  process: Process;
  now: ProcNow;
  t: number;
  events: readonly TimelineEvent[];
  regs: ReactNode;
}) {
  const status = STATUS[now.status];
  const woke =
    now.status !== "blocked" &&
    events.some((e) => e.kind === "blocked" && e.pid === p.id && t >= e.end && t < e.end + 1.5);
  const active = now.status === "running";
  return (
    <motion.div
      animate={{ borderColor: active ? p.color : "var(--line)", opacity: now.status === "done" ? 0.6 : 1 }}
      style={{
        padding: 10,
        borderRadius: 12,
        background: "var(--panel-2)",
        border: "2px solid var(--line)",
        minHeight: 118,
        display: "flex",
        flexDirection: "column",
        gap: 6,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 6, fontWeight: 700 }}>
        <span aria-hidden style={{ fontSize: "1.2rem" }}>
          {p.icon}
        </span>
        <span style={{ fontSize: ".92rem" }}>{p.name}</span>
      </div>
      <div style={{ fontSize: ".78rem", color: woke ? "var(--electron)" : status.color, fontWeight: 600 }}>
        {woke ? `📨 ${p.io?.on ?? "data"} done! Back in line` : status.text(now)}
      </div>
      <div
        style={{ height: 6, borderRadius: 99, background: "var(--line)", overflow: "hidden" }}
        aria-label={`${Math.floor(now.work)} of ${p.work} done`}
      >
        <div style={{ height: "100%", width: `${(now.work / p.work) * 100}%`, background: p.color }} />
      </div>
      <div
        style={{
          minHeight: 28,
          padding: 2,
          borderRadius: 8,
          border: "1px dashed var(--line)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {regs ?? <span style={{ fontSize: ".7rem", color: "var(--muted)" }}>registers on the core</span>}
      </div>
    </motion.div>
  );
}

function CoreBox({
  index,
  core,
  byId,
  reason,
  children,
}: {
  index: number;
  core: CoreNow;
  byId: Map<string, Process>;
  reason: string | null;
  children: ReactNode;
}) {
  const p = core.kind === "run" ? byId.get(core.pid) : core.kind === "switch" ? byId.get(core.to) : undefined;
  const from = core.kind === "switch" && core.from ? byId.get(core.from) : undefined;
  const color = core.kind === "run" && p ? p.color : core.kind === "switch" ? "var(--muted)" : "var(--line)";
  return (
    <motion.div
      animate={{ borderColor: color }}
      style={{
        padding: 10,
        borderRadius: 14,
        border: "3px solid var(--line)",
        background: "linear-gradient(160deg, var(--panel-2), var(--panel))",
        minHeight: 112,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 6 }}>
        <b style={{ fontSize: ".8rem", letterSpacing: ".08em", color: "var(--muted)" }}>CORE {index + 1}</b>
        <span style={{ fontSize: ".8rem", fontWeight: 700, color: core.kind === "run" ? p?.color : "var(--muted)" }}>
          {core.kind === "run" && p ? `${p.icon} ${p.name}` : core.kind === "switch" ? "context switch" : "idle"}
        </span>
      </div>
      <div
        style={{
          minHeight: 34,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 6,
          margin: "8px 0 4px",
          borderRadius: 10,
          background: "var(--bg)",
          padding: 4,
        }}
      >
        {children}
      </div>
      <div
        style={{ fontSize: ".75rem", color: core.kind === "switch" ? "var(--warn)" : "var(--muted)", minHeight: 18 }}
      >
        {core.kind === "switch" ? (
          <>
            {reason}
            <br />
            {loading(core) || !from
              ? `loading ${p?.icon ?? "the next program"}'s registers…`
              : `saving ${from.icon}'s registers…`}
          </>
        ) : core.kind === "run" ? (
          "fetch → decode → execute…"
        ) : (
          "nothing to do"
        )}
      </div>
    </motion.div>
  );
}

function Gantt({
  processes,
  events,
  cores,
  axisEnd,
  t,
}: {
  processes: readonly Process[];
  events: readonly TimelineEvent[];
  cores: number;
  axisEnd: number;
  t: number;
}) {
  const ioProcs = processes.filter((p) => p.io);
  const labelW = 100;
  const width = 820;
  const laneH = 28;
  const gap = 6;
  const top = 8;
  const lanes = cores + ioProcs.length;
  const ioTop = top + cores * (laneH + gap) + 10;
  const height = ioTop + ioProcs.length * (laneH + gap) + 22;
  const x = (u: number) => labelW + (u / axisEnd) * (width - labelW - 8);
  const byId = new Map(processes.map((p) => [p.id, p]));
  const laneY = (e: TimelineEvent) =>
    e.kind === "blocked"
      ? ioTop + ioProcs.findIndex((p) => p.id === e.pid) * (laneH + gap)
      : top + e.core * (laneH + gap);
  const ticks = Array.from({ length: Math.floor(axisEnd / 5) + 1 }, (_, i) => i * 5);

  return (
    <div style={{ overflowX: "auto", contain: "inline-size", marginTop: 14 }}>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={`Timeline of ${lanes} lanes: which program ran on each core, and which programs waited for I/O`}
        style={{ minWidth: 560 }}
      >
        <defs>
          <pattern id="mt-switch" width={6} height={6} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width={6} height={6} fill="var(--off)" />
            <line x1={0} y1={0} x2={0} y2={6} stroke="var(--muted)" strokeWidth={2.5} />
          </pattern>
        </defs>
        {Array.from({ length: cores }, (_, k) => (
          <g key={k}>
            <text x={4} y={top + k * (laneH + gap) + laneH / 2 + 4} fontSize={12} fontWeight={700} fill="var(--muted)">
              Core {k + 1}
            </text>
            <rect
              x={labelW}
              y={top + k * (laneH + gap)}
              width={width - labelW - 8}
              height={laneH}
              rx={6}
              fill="var(--panel-2)"
            />
          </g>
        ))}
        {ioProcs.map((p, i) => (
          <g key={p.id}>
            <text x={4} y={ioTop + i * (laneH + gap) + laneH / 2 + 4} fontSize={11} fill="var(--muted)">
              💤 {p.icon} {p.io!.on}
            </text>
            <rect
              x={labelW}
              y={ioTop + i * (laneH + gap)}
              width={width - labelW - 8}
              height={laneH}
              rx={6}
              fill="var(--panel-2)"
              opacity={0.5}
            />
          </g>
        ))}

        {events.map((e, i) => {
          const y = laneY(e);
          const w = Math.max(1, x(e.end) - x(e.start));
          if (e.kind === "switch") {
            return <rect key={i} x={x(e.start)} y={y + 3} width={w} height={laneH - 6} rx={3} fill="url(#mt-switch)" />;
          }
          const p = byId.get(e.pid);
          const color = p?.color ?? "var(--muted)";
          return (
            <g key={i}>
              <rect
                x={x(e.start)}
                y={y + 2}
                width={w}
                height={laneH - 4}
                rx={4}
                fill={e.kind === "run" ? color : "transparent"}
                stroke={e.kind === "blocked" ? color : "none"}
                strokeDasharray={e.kind === "blocked" ? "4 3" : undefined}
                strokeWidth={2}
              />
              {w >= 18 && (
                <text x={x(e.start) + w / 2} y={y + laneH / 2 + 5} textAnchor="middle" fontSize={13}>
                  {p?.icon}
                </text>
              )}
            </g>
          );
        })}

        <rect
          x={x(t)}
          y={0}
          width={Math.max(0, x(axisEnd) - x(t))}
          height={height - 18}
          fill="var(--panel)"
          opacity={0.6}
        />
        <line x1={x(t)} x2={x(t)} y1={0} y2={height - 18} stroke="var(--accent)" strokeWidth={2} />
        {ticks.map((u) => (
          <text key={u} x={x(u)} y={height - 4} fontSize={10} textAnchor="middle" fill="var(--muted)" className="mono">
            {u}
          </text>
        ))}
        <text x={4} y={height - 4} fontSize={10} fill="var(--muted)">
          time (ms)
        </text>
      </svg>
    </div>
  );
}
