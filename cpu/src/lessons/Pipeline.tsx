import { useMemo, useState, type ReactNode } from "react";
import { LayoutGroup, motion, MotionConfig } from "motion/react";
import { Callout, Stage, useTicker } from "../components/ui";
import { RealPhotos } from "../components/RealPhotos";
import { cellAt, finishedAfter, occupants, schedule, type Job, type Timeline } from "./pipeline/schedule";

type Station = { name: string; icon: string; color: string };
type Item = { label: string; icon?: string; detail?: string };

const LAUNDRY_STATIONS: Station[] = [
  { name: "Wash", icon: "🫧", color: "var(--electron)" },
  { name: "Dry", icon: "🌀", color: "var(--warn)" },
  { name: "Fold", icon: "🧺", color: "var(--good)" },
];
const LOADS: Item[] = [
  { label: "T-shirts", icon: "👕" },
  { label: "Jeans", icon: "👖" },
  { label: "Socks", icon: "🧦" },
  { label: "Dresses", icon: "👗" },
];

const CPU_STAGES: Station[] = [
  { name: "Fetch", icon: "📥", color: "var(--electron)" },
  { name: "Decode", icon: "🔍", color: "var(--accent-2)" },
  { name: "Execute", icon: "⚙️", color: "var(--accent)" },
  { name: "Write", icon: "💾", color: "var(--warn)" },
];

type HazardId = "smooth" | "data" | "branch";
const PROGRAMS: Record<HazardId, { title: string; jobs: (Job & { detail: string })[] }> = {
  smooth: {
    title: "No hazards",
    jobs: [
      { label: "I1", detail: "LOAD R1 ← a" },
      { label: "I2", detail: "LOAD R2 ← b" },
      { label: "I3", detail: "LOAD R3 ← c" },
      { label: "I4", detail: "LOAD R4 ← d" },
      { label: "I5", detail: "ADD R5 ← R1+R2", needs: 1 },
      { label: "I6", detail: "ADD R6 ← R3+R4", needs: 3 },
    ],
  },
  data: {
    title: "Data hazard",
    jobs: [
      { label: "I1", detail: "LOAD R1 ← a" },
      { label: "I2", detail: "LOAD R2 ← b" },
      { label: "I3", detail: "ADD R3 ← R1+R2", needs: 1 },
      { label: "I4", detail: "LOAD R4 ← c" },
      { label: "I5", detail: "LOAD R5 ← d" },
      { label: "I6", detail: "SUB R6 ← R5−R4", needs: 4 },
    ],
  },
  branch: {
    title: "Jump",
    jobs: [
      { label: "I1", detail: "LOAD R1 ← a" },
      { label: "I2", detail: "LOAD R2 ← b" },
      { label: "I3", detail: "JMP to I4", branch: true },
      { label: "I4", detail: "ADD R3 ← R1+R2", needs: 1 },
      { label: "I5", detail: "LOAD R4 ← c" },
      { label: "I6", detail: "LOAD R5 ← d" },
    ],
  },
};

export default function PipelineLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        In the last lesson, our toy CPU finished each instruction before it fetched the next. That wastes hardware.
        While the ALU is busy executing, the parts that fetch and decode sit idle. Real CPUs use a trick you already
        know from doing laundry.
      </p>

      <LaundryStage />
      <RealPhotos ids={["ford-assembly-line-1913"]} />

      <Callout kind="analogy">
        <p>
          Each load still spends 3 hours going from dirty to folded. Pipelining doesn't make one load faster. It makes
          the whole pile finish sooner, because every machine stays busy. Engineers call the time for one item its{" "}
          <b>latency</b>, and the number of items finished per hour the <b>throughput</b>. Pipelining raises throughput.
        </p>
      </Callout>

      <h2>An instruction pipeline</h2>
      <p>A CPU splits each instruction into stages, just like washing, drying and folding. Ours has four:</p>
      <ul>
        <li>
          <b style={{ color: CPU_STAGES[0]!.color }}>Fetch</b>: get the instruction from memory.
        </li>
        <li>
          <b style={{ color: CPU_STAGES[1]!.color }}>Decode</b>: work out what it means and read the registers it needs.
        </li>
        <li>
          <b style={{ color: CPU_STAGES[2]!.color }}>Execute</b>: do the work in the ALU.
        </li>
        <li>
          <b style={{ color: CPU_STAGES[3]!.color }}>Write</b>: save the result into a register.
        </li>
      </ul>
      <p>
        Each stage is separate hardware, so up to four different instructions can be inside the pipeline at once, one
        per stage. The grid below shows every clock cycle. Each row is an instruction, and each column is one tick of
        the clock.
      </p>

      <InstructionStage />
      <RealPhotos ids={["intel-486-die-package"]} />

      <h2>When the pipeline stalls</h2>
      <p>
        A pipeline stays full only when instructions don't depend on each other. If an instruction needs a result that
        an earlier one hasn't written yet, it has to wait. Try <b>Data hazard</b> above. Each ⏸ cell is an instruction
        waiting for a result. The empty slot that moves down the pipeline behind it is called a <b>bubble</b>, or a{" "}
        <b>stall</b>.
      </p>
      <p>
        Jumps stall the pipeline too. Until a jump has executed, the CPU doesn't know which instruction comes next, so
        it can't fetch anything. Try <b>Jump</b> and watch the Fetch stage sit empty.
      </p>

      <Callout kind="fact">
        <p>
          Modern CPUs have pipelines 15 to 20 stages deep. Instead of waiting at every jump, they <i>guess</i> where it
          will go. This is called <b>branch prediction</b>, and the guess is right well over 90% of the time. When the
          guess is wrong, the CPU throws away the half-done work and refills the pipeline.
        </p>
      </Callout>
      <Callout kind="idea">
        <p>
          Each instruction still needs 4 cycles from start to finish. Once the pipeline is full, watch the <b>Done</b>{" "}
          tray. How often does a new instruction arrive there?
        </p>
      </Callout>
    </MotionConfig>
  );
}

function usePlayback(cycles: number, ms: number) {
  const [tick, setTick] = useState(0);
  const [playing, setPlaying] = useState(false);
  const done = tick > cycles;
  const step = () => setTick((t) => Math.min(t + 1, cycles + 1));
  useTicker(playing && !done, ms, step);
  return {
    tick: Math.min(tick, cycles + 1),
    playing: playing && !done,
    done,
    step,
    toggle: () => {
      if (done) {
        setTick(0);
        setPlaying(true);
      } else setPlaying((p) => !p);
    },
    reset: () => {
      setTick(0);
      setPlaying(false);
    },
  };
}

function LaundryStage() {
  const [pipelined, setPipelined] = useState(false);
  const jobs = useMemo(() => LOADS.map((l) => ({ label: l.label })), []);
  const tls = useMemo(() => ({ off: schedule(jobs, 3, false), on: schedule(jobs, 3, true) }), [jobs]);
  const tl = pipelined ? tls.on : tls.off;
  const play = usePlayback(tl.cycles, 800);
  const hour = Math.min(play.tick, tl.cycles);
  const cycle = play.tick - 1;
  const finished = play.tick === 0 ? 0 : finishedAfter(tl, cycle);

  return (
    <Stage
      title={{ en: "Laundry day", ja: "Laundry day" }}
      hint={{ en: "Switch between the two modes and press Play. Both use the same machines and the same loads. Only the order changes.", ja: "Switch between the two modes and press Play. Both use the same machines and the same loads. Only the order changes." }}
    >
      <div className="controls" style={{ marginTop: 0 }}>
        <ModeButton
          on={!pipelined}
          onClick={() => {
            setPipelined(false);
            play.reset();
          }}
        >
          One load at a time
        </ModeButton>
        <ModeButton
          on={pipelined}
          onClick={() => {
            setPipelined(true);
            play.reset();
          }}
        >
          Assembly line
        </ModeButton>
      </div>

      <Conveyor stations={LAUNDRY_STATIONS} items={LOADS} tl={tl} tick={play.tick} group="laundry" />
      <CycleGrid
        tl={tl}
        items={LOADS}
        stations={LAUNDRY_STATIONS}
        tick={play.tick}
        columns={tls.off.cycles}
        unit="hour"
      />

      <div className="controls">
        <PlayControls play={play} />
        <Counter label="hour" value={play.tick === 0 ? "–" : `${hour}`} />
        <Counter label="loads done" value={`${finished} / ${LOADS.length}`} />
      </div>
      <Compare
        rows={[
          { label: "One load at a time", value: tls.off.cycles, on: !pipelined },
          { label: "Assembly line", value: tls.on.cycles, on: pipelined },
        ]}
        unit="hours"
        max={tls.off.cycles}
      />
    </Stage>
  );
}

function InstructionStage() {
  const [pipelined, setPipelined] = useState(true);
  const [hazard, setHazard] = useState<HazardId>("smooth");
  const jobs = PROGRAMS[hazard].jobs;
  const tls = useMemo(() => ({ off: schedule(jobs, 4, false), on: schedule(jobs, 4, true) }), [jobs]);
  const tl = pipelined ? tls.on : tls.off;
  const play = usePlayback(tl.cycles, 650);
  const cycle = play.tick - 1;
  const finished = play.tick === 0 ? 0 : finishedAfter(tl, cycle);
  const ideal = jobs.length + CPU_STAGES.length - 1;

  return (
    <Stage title={{ en: "A 4-stage pipeline", ja: "A 4-stage pipeline" }} hint={{ en: "Try each program in both modes. In Data hazard, look for the ⏸ cells.", ja: "Try each program in both modes. In Data hazard, look for the ⏸ cells." }}>
      <div className="controls" style={{ marginTop: 0 }}>
        <ModeButton
          on={!pipelined}
          onClick={() => {
            setPipelined(false);
            play.reset();
          }}
        >
          Non-pipelined
        </ModeButton>
        <ModeButton
          on={pipelined}
          onClick={() => {
            setPipelined(true);
            play.reset();
          }}
        >
          Pipelined
        </ModeButton>
        <span style={{ width: 12 }} />
        {(Object.keys(PROGRAMS) as HazardId[]).map((id) => (
          <ModeButton
            key={id}
            on={hazard === id}
            onClick={() => {
              setHazard(id);
              play.reset();
            }}
            subtle
          >
            {PROGRAMS[id].title}
          </ModeButton>
        ))}
      </div>

      <Conveyor stations={CPU_STAGES} items={jobs} tl={tl} tick={play.tick} group="cpu" />
      <CycleGrid tl={tl} items={jobs} stations={CPU_STAGES} tick={play.tick} columns={tls.off.cycles} unit="cycle" />

      <div className="controls">
        <PlayControls play={play} />
        <Counter label="cycle" value={play.tick === 0 ? "–" : `${Math.min(play.tick, tl.cycles)}`} />
        <Counter label="finished" value={`${finished} / ${jobs.length}`} />
        <Counter
          label="instructions per cycle"
          value={play.tick === 0 ? "–" : (finished / Math.max(1, Math.min(play.tick, tl.cycles))).toFixed(2)}
        />
      </div>
      <Compare
        rows={[
          { label: "Non-pipelined", value: tls.off.cycles, on: !pipelined },
          { label: "Pipelined", value: tls.on.cycles, on: pipelined },
        ]}
        unit="cycles"
        max={tls.off.cycles}
      />
      {pipelined && tls.on.cycles > ideal && (
        <p style={{ color: "var(--warn)", margin: "10px 0 0" }}>{hazardNote(jobs, tls.on, ideal)}</p>
      )}
    </Stage>
  );
}

function hazardNote(jobs: readonly (Job & { detail: string })[], tl: Timeline, ideal: number): string {
  const lost = tl.cycles - ideal;
  const [DECODE, EXECUTE, WRITE] = [1, 2, 3];
  const dep = jobs.findIndex((j, i) => j.needs !== undefined && tl.enter[i]![EXECUTE]! > tl.enter[i]![DECODE]! + 1);
  const needs = jobs[dep]?.needs;
  if (needs !== undefined) {
    const job = jobs[dep]!;
    const writtenAt = tl.enter[needs]![WRITE]! + 1;
    return `${job.label} (${job.detail}) needs the result of ${jobs[needs]!.label}, which isn't written until the end of cycle ${writtenAt}. So it waits. Stalls cost ${lost} extra cycle${lost === 1 ? "" : "s"}.`;
  }
  const br = jobs.findIndex((j) => j.branch);
  return `The CPU can't fetch past ${jobs[br]?.label ?? "the jump"} until that jump has executed, so Fetch sits empty. That costs ${lost} extra cycles.`;
}

function ModeButton({
  on,
  onClick,
  children,
  subtle,
}: {
  on: boolean;
  onClick: () => void;
  children: ReactNode;
  subtle?: boolean;
}) {
  return (
    <button
      type="button"
      className={on && !subtle ? "btn primary" : "btn"}
      aria-pressed={on}
      onClick={onClick}
      style={
        subtle && on
          ? { borderColor: "var(--accent-2)", background: "color-mix(in srgb, var(--accent-2) 20%, var(--panel-2))" }
          : undefined
      }
    >
      {children}
    </button>
  );
}

function PlayControls({ play }: { play: ReturnType<typeof usePlayback> }) {
  return (
    <>
      <button type="button" className="btn primary" onClick={play.toggle}>
        {play.playing ? "❚❚ Pause" : play.done ? "↺ Replay" : "▶ Play"}
      </button>
      <button type="button" className="btn" onClick={play.step} disabled={play.playing || play.done}>
        Step ›
      </button>
      <button type="button" className="btn" onClick={play.reset}>
        ↺ Reset
      </button>
    </>
  );
}

function Counter({ label, value }: { label: string; value: string }) {
  return (
    <span
      style={{
        display: "inline-flex",
        flexDirection: "column",
        alignItems: "center",
        padding: "2px 12px",
        borderLeft: "1px solid var(--line)",
      }}
    >
      <motion.b
        key={value}
        className="mono"
        initial={{ scale: 1.3, color: "var(--accent)" }}
        animate={{ scale: 1, color: "var(--text)" }}
        style={{ fontSize: "1.15rem" }}
      >
        {value}
      </motion.b>
      <span style={{ color: "var(--muted)", fontSize: ".75rem" }}>{label}</span>
    </span>
  );
}

function Compare({
  rows,
  unit,
  max,
}: {
  rows: { label: string; value: number; on: boolean }[];
  unit: string;
  max: number;
}) {
  return (
    <div style={{ display: "grid", gap: 6, marginTop: 14 }}>
      {rows.map((r) => (
        <div
          key={r.label}
          style={{
            display: "grid",
            gridTemplateColumns: "150px 1fr",
            gap: 10,
            alignItems: "center",
            opacity: r.on ? 1 : 0.55,
          }}
        >
          <span style={{ fontSize: ".9rem", fontWeight: r.on ? 700 : 400 }}>{r.label}</span>
          <div style={{ height: 22, background: "var(--panel-2)", borderRadius: 6, overflow: "hidden" }}>
            <motion.div
              initial={false}
              animate={{ width: `${(r.value / max) * 100}%` }}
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
                background: r.on ? "linear-gradient(90deg, var(--accent), var(--accent-2))" : "var(--muted)",
                whiteSpace: "nowrap",
              }}
            >
              {r.value} {unit}
            </motion.div>
          </div>
        </div>
      ))}
    </div>
  );
}

function Chip({ item, color, layoutId, stalled }: { item: Item; color: string; layoutId: string; stalled?: boolean }) {
  return (
    <motion.div
      layoutId={layoutId}
      transition={{ type: "spring", stiffness: 320, damping: 30 }}
      title={item.detail ?? item.label}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 4,
        padding: "3px 8px",
        borderRadius: 8,
        border: `2px solid ${color}`,
        background: "var(--bg)",
        fontWeight: 700,
        fontSize: ".85rem",
        whiteSpace: "nowrap",
      }}
    >
      {item.icon && <span aria-hidden>{item.icon}</span>}
      <span className={item.icon ? undefined : "mono"}>{item.label}</span>
      {stalled && <span aria-label="waiting">⏸</span>}
    </motion.div>
  );
}

function Conveyor({
  stations,
  items,
  tl,
  tick,
  group,
}: {
  stations: Station[];
  items: Item[];
  tl: Timeline;
  tick: number;
  group: string;
}) {
  const cycle = tick - 1;
  const slots = tick === 0 ? stations.map(() => null) : occupants(tl, cycle);
  const started = (i: number) => tick > 0 && tl.enter[i]![0]! <= cycle;
  const finished = (i: number) => tick > 0 && tl.enter[i]![tl.stages - 1]! < cycle;
  const waiting = items.flatMap((_, i) => (started(i) ? [] : [i]));
  const done = items.flatMap((_, i) => (finished(i) ? [i] : []));
  const running = tick > 0 && done.length < items.length;
  const tray = (title: string, list: number[], color: string) => (
    <div style={{ flex: "1 1 110px", minWidth: 100 }}>
      <div
        style={{
          fontSize: ".75rem",
          color: "var(--muted)",
          fontWeight: 700,
          textTransform: "uppercase",
          letterSpacing: ".06em",
          marginBottom: 4,
        }}
      >
        {title}
      </div>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 4,
          minHeight: 64,
          alignContent: "flex-start",
          padding: 6,
          borderRadius: 10,
          border: "1px dashed var(--line)",
        }}
      >
        {list.map((i) => (
          <Chip key={i} item={items[i]!} color={color} layoutId={`${group}-${i}`} />
        ))}
      </div>
    </div>
  );

  return (
    <LayoutGroup id={group}>
      <div style={{ display: "flex", gap: 8, alignItems: "stretch", flexWrap: "wrap", margin: "14px 0" }}>
        {tray("to do", waiting, "var(--line)")}
        {stations.map((st, s) => {
          const job = slots[s];
          const cell = job === null || job === undefined ? null : cellAt(tl, job, cycle);
          return (
            <div key={st.name} style={{ flex: "1 1 96px", minWidth: 92 }}>
              <div
                style={{
                  fontSize: ".75rem",
                  color: st.color,
                  fontWeight: 800,
                  textTransform: "uppercase",
                  letterSpacing: ".06em",
                  marginBottom: 4,
                }}
              >
                {st.icon} {st.name}
              </div>
              <motion.div
                animate={{
                  borderColor: job !== null && job !== undefined ? st.color : "var(--line)",
                  backgroundColor:
                    job !== null && job !== undefined
                      ? `color-mix(in srgb, ${st.color} 14%, var(--panel-2))`
                      : "var(--panel-2)",
                }}
                style={{
                  minHeight: 64,
                  display: "grid",
                  placeItems: "center",
                  padding: 6,
                  borderRadius: 10,
                  border: "2px solid var(--line)",
                }}
              >
                {job !== null && job !== undefined ? (
                  <Chip
                    key={job}
                    item={items[job]!}
                    color={st.color}
                    layoutId={`${group}-${job}`}
                    stalled={cell?.stalled}
                  />
                ) : (
                  <span style={{ color: "var(--muted)", fontSize: ".8rem" }}>{running ? "○ empty" : ""}</span>
                )}
              </motion.div>
            </div>
          );
        })}
        {tray("done ✓", done, "var(--good)")}
      </div>
    </LayoutGroup>
  );
}

function CycleGrid({
  tl,
  items,
  stations,
  tick,
  columns,
  unit,
}: {
  tl: Timeline;
  items: Item[];
  stations: Station[];
  tick: number;
  columns: number;
  unit: string;
}) {
  const labelW = 150;
  const width = 820;
  const cellW = (width - labelW - 6) / columns;
  const rowH = 28;
  const top = 22;
  const height = top + items.length * rowH + 4;
  const current = tick - 1;

  return (
    <div style={{ overflowX: "auto", contain: "inline-size" }}>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={`Timeline grid: rows are items, columns are ${unit}s`}
        style={{ minWidth: 600 }}
      >
        <defs>
          <pattern
            id={`stall-${unit}`}
            width={6}
            height={6}
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(45)"
          >
            <rect width={6} height={6} fill="var(--panel-2)" />
            <line x1={0} y1={0} x2={0} y2={6} stroke="var(--muted)" strokeWidth={2} />
          </pattern>
        </defs>
        {Array.from({ length: columns }, (_, c) => (
          <text
            key={c}
            x={labelW + c * cellW + cellW / 2}
            y={14}
            textAnchor="middle"
            fontSize={10}
            fill={c === current ? "var(--accent)" : "var(--muted)"}
            className="mono"
          >
            {c + 1}
          </text>
        ))}
        {current >= 0 && current < columns && (
          <motion.rect
            initial={false}
            animate={{ x: labelW + current * cellW }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            y={top - 2}
            width={cellW}
            height={items.length * rowH + 4}
            rx={4}
            fill="color-mix(in srgb, var(--accent) 10%, transparent)"
            stroke="var(--accent)"
            strokeOpacity={0.5}
          />
        )}
        {items.map((item, i) => {
          const y = top + i * rowH;
          return (
            <g key={i}>
              <text x={4} y={y + rowH / 2 + 4} fontSize={12} fill="var(--text)">
                {item.icon && <tspan>{item.icon} </tspan>}
                <tspan fontWeight={700} className={item.icon ? undefined : "mono"}>
                  {item.label}
                </tspan>
                {item.detail && (
                  <tspan fill="var(--muted)" className="mono" fontSize={10.5} dx={6}>
                    {item.detail}
                  </tspan>
                )}
              </text>
              <line x1={labelW} x2={width - 6} y1={y + rowH} y2={y + rowH} stroke="var(--line)" strokeOpacity={0.4} />
              {Array.from({ length: Math.min(tick, tl.cycles, columns) }, (_, c) => {
                const cell = cellAt(tl, i, c);
                if (!cell) return null;
                const st = stations[cell.stage]!;
                return (
                  <motion.g
                    key={c}
                    initial={{ opacity: 0, scale: 0.4 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ type: "spring", stiffness: 400, damping: 24 }}
                  >
                    <rect
                      x={labelW + c * cellW + 1.5}
                      y={y + 3}
                      width={cellW - 3}
                      height={rowH - 6}
                      rx={4}
                      fill={cell.stalled ? `url(#stall-${unit})` : st.color}
                      stroke={cell.stalled ? st.color : "none"}
                    />
                    <text
                      x={labelW + c * cellW + cellW / 2}
                      y={y + rowH / 2 + 4}
                      textAnchor="middle"
                      fontSize={cellW > 40 ? 14 : 11}
                      fontWeight={800}
                      fill={cell.stalled ? "var(--text)" : "var(--bg)"}
                    >
                      {cell.stalled ? "⏸" : cellW > 40 ? st.icon : st.name[0]}
                    </text>
                  </motion.g>
                );
              })}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
