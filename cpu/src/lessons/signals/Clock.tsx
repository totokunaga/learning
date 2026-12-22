import { useCallback, useState } from "react";
import { motion, useAnimationFrame, useReducedMotion } from "motion/react";
import { T, useT } from "../../i18n";

type Edge = { t: number; high: boolean };
type ClockState = { phase: number; elapsed: number; edges: readonly Edge[]; regs: readonly boolean[] };

const WINDOW_S = 4;
const PATTERN = [true, false, true, true, false, false, true, false];
const START: ClockState = { phase: 0, elapsed: 0, edges: [{ t: 0, high: true }], regs: [false, false, false, false, false] };
const X0 = 30;
const X1 = 560;
const Y_HIGH = 36;
const Y_LOW = 96;
const BOX_X = (i: number) => 64 + i * 108;
const REAL_HZ = 3e9;

function advance(c: ClockState, dt: number, hz: number): ClockState {
  const phase = c.phase + dt * hz;
  const elapsed = c.elapsed + dt;
  const edges = [...c.edges];
  let regs = c.regs;
  for (let k = Math.floor(c.phase * 2) + 1; k <= Math.floor(phase * 2); k++) {
    const high = k % 2 === 0;
    edges.push({ t: c.elapsed + (k / 2 - c.phase) / hz, high });
    if (high) regs = [PATTERN[(k / 2 - 1) % PATTERN.length]!, ...regs.slice(0, -1)];
  }
  let keep = edges.length - 1;
  while (keep > 0 && edges[keep]!.t > elapsed - WINDOW_S) keep--;
  return { phase, elapsed, edges: edges.slice(keep), regs };
}

function wavePath(c: ClockState): string {
  const x = (t: number) => X1 - ((c.elapsed - t) / WINDOW_S) * (X1 - X0);
  const y = (high: boolean) => (high ? Y_HIGH : Y_LOW);
  const [first, ...rest] = c.edges;
  const start = `M${x(Math.max(0, c.elapsed - WINDOW_S))} ${y(first!.high)}`;
  return rest.reduce((d, e) => `${d} H${x(e.t)} V${y(e.high)}`, start) + ` H${X1}`;
}

export function Clock() {
  const t = useT();
  const reduce = useReducedMotion();
  const [clock, setClock] = useState(START);
  const [hz, setHz] = useState(1);
  const [running, setRunning] = useState(!reduce);

  const frame = useCallback(
    (_: number, delta: number) => {
      if (running) setClock((c) => advance(c, Math.min(delta, 100) / 1000, hz));
    },
    [running, hz],
  );
  useAnimationFrame(frame);

  const ticks = Math.floor(clock.phase);
  const high = Math.floor(clock.phase * 2) % 2 === 0;
  const oneTick = () => setClock((c) => advance(c, (Math.floor(c.phase) + 1 - c.phase) / hz, hz));
  const slide = Math.min(0.25, 0.5 / hz);
  const rising = clock.edges.filter((e) => e.high && e.t > clock.elapsed - WINDOW_S);
  const x = (t: number) => X1 - ((clock.elapsed - t) / WINDOW_S) * (X1 - X0);

  return (
    <>
      <svg viewBox="0 0 640 256" width="100%" role="img" aria-label={t({
          en: `Clock at ${hz} ticks per second, ${ticks} ticks so far`,
          ja: `毎秒${hz}ティックのクロック、これまでに${ticks}ティック`,
        })}>
        <defs>
          <filter id="sg-clock-glow" x="-100%" y="-100%" width="300%" height="300%">
            <feGaussianBlur stdDeviation="5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <text x={X0} y={18} fontSize={12} fill="var(--muted)">
          <T en="clock signal, oldest on the left, newest on the right" ja="クロック信号（左ほど古く、右ほど新しい）" />
        </text>
        <line x1={X0} x2={X1} y1={Y_LOW} y2={Y_LOW} stroke="var(--line)" strokeDasharray="3 5" />
        <path d={wavePath(clock)} fill="none" stroke="var(--accent)" strokeWidth={3} strokeLinejoin="round" />
        {rising.map((e) => (
          <circle key={e.t} cx={x(e.t)} cy={Y_HIGH - 8} r={3} fill="var(--warn)" />
        ))}
        <motion.circle
          key={`lamp-${ticks}`}
          cx={600}
          cy={66}
          r={18}
          fill={high ? "var(--accent)" : "var(--off)"}
          filter="url(#sg-clock-glow)"
          initial={{ scale: 1.5 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.3 }}
        />
        <motion.text
          key={`tick-${ticks}`}
          x={600}
          y={110}
          textAnchor="middle"
          fontSize={13}
          fontWeight={700}
          fill="var(--warn)"
          initial={{ opacity: ticks ? 1 : 0 }}
          animate={{ opacity: 0 }}
          transition={{ duration: 0.6, delay: 0.15 }}
        >
          <T en="tick!" ja="ティック！" />
        </motion.text>

        <text x={320} y={146} textAnchor="middle" fontSize={13} fill="var(--muted)">
          <T en="On every tick, each storage box copies the box to its left" ja="ティックのたびに、どの箱も左隣の箱の値をコピーします" />
        </text>
        {clock.regs.map((_, i) => (
          <g key={i}>
            <rect x={BOX_X(i)} y={160} width={80} height={56} rx={10} fill="var(--panel-2)" stroke="var(--line)" strokeWidth={2} />
            {i > 0 && <path d={`M${BOX_X(i) - 24} 188 h16 l-6 -6 m6 6 l-6 6`} stroke="var(--muted)" strokeWidth={2} fill="none" />}
          </g>
        ))}
        <motion.g key={`regs-${ticks}`} initial={{ x: -108 }} animate={{ x: 0 }} transition={{ duration: reduce ? 0 : slide, ease: "easeOut" }}>
          {clock.regs.map((bit, i) => (
            <g key={i}>
              <rect x={BOX_X(i) + 6} y={166} width={68} height={44} rx={7} fill={bit ? "var(--accent)" : "var(--off)"} opacity={bit ? 0.85 : 0.6} />
              <text x={BOX_X(i) + 40} y={188} dy="0.35em" textAnchor="middle" fontSize={20} fontWeight={800} fontFamily="var(--mono)" fill={bit ? "#0b1020" : "var(--muted)"}>
                {bit ? 1 : 0}
              </text>
            </g>
          ))}
        </motion.g>
        <text x={320} y={244} textAnchor="middle" fontSize={12} fill="var(--muted)">
          <T
            en="Between ticks nothing moves, so every signal has time to arrive."
            ja="ティックとティックの間は何も動かないので、どの信号にも届くまでの時間があります。"
          />
        </text>
      </svg>

      <div className="sg-readouts">
        <div>
          <span className="sg-big">{ticks.toLocaleString("en-US")}</span>
          <span className="sg-unit">
            <T en="ticks here" ja="この画面でのティック数" />
          </span>
        </div>
        <div>
          <span className="sg-big">{Math.round(clock.elapsed * REAL_HZ).toLocaleString("en-US")}</span>
          <span className="sg-unit">
            {t({
              en: `ticks a 3 GHz chip would make in the same ${clock.elapsed.toFixed(1)} s`,
              ja: `同じ${clock.elapsed.toFixed(1)}秒間に3 GHzのチップが刻むティック数`,
            })}
          </span>
        </div>
      </div>
      <div className="controls">
        <button type="button" className="btn primary" onClick={() => setRunning((r) => !r)}>
          {running ? <T en="Pause" ja="一時停止" /> : <T en="Play" ja="再生" />}
        </button>
        <button type="button" className="btn" onClick={oneTick}>
          <T en="One tick" ja="1ティック進める" />
        </button>
        <label className="sg-slider">
          <T en="Clock speed" ja="クロックの速さ" />
          <input type="range" min={0.5} max={5} step={0.5} value={hz} onChange={(e) => setHz(Number(e.target.value))} />
          <span className="sg-value">{t({ en: hz === 1 ? "1 tick/s" : `${hz} ticks/s`, ja: `${hz} 回/秒` })}</span>
        </label>
      </div>
    </>
  );
}
