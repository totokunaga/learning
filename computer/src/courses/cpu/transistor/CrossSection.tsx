import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from "motion/react";
import { T, useT, type Bi } from "../../../i18n";
import { V_MAX, V_TH, channelOf, clamp01 } from "./gateCharge";

const gatherOf = (v: number) => clamp01(v / V_TH);

type Phase = "off" | "gathering" | "on";
const phaseOf = (v: number): Phase => (v > V_TH + 1e-9 ? "on" : v > 0.02 ? "gathering" : "off");
const PHASE_TEXT: Record<Phase, Bi> = {
  off: {
    en: "OFF. No voltage on the gate, so there is no channel. The p-type silicon blocks the path and no current flows.",
    ja: "OFF。ゲートに電圧がないので、チャネルはありません。p型シリコンが道をふさいでいて、電流は流れません。",
  },
  gathering: {
    en: `Still OFF. The gate pulls a few electrons up and pushes holes away, but below the threshold voltage of ${V_TH} V there aren't enough electrons to connect the source to the drain.`,
    ja: `まだOFF。ゲートが電子を少し引き寄せ、正孔を押しのけています。でも、しきい値電圧（${V_TH} V）より下では、ソースとドレインをつなぐのに十分な電子が集まりません。`,
  },
  on: {
    en: "ON. Enough electrons collect under the gate to form a channel. Electrons flow from the source to the drain, and the bulb lights.",
    ja: "ON。ゲートの下に十分な電子が集まって、チャネルができました。ソースからドレインへ電子が流れ、電球が光ります。",
  },
};

const LOOP: readonly (readonly [number, number])[] = [
  [150, 176],
  [232, 164],
  [408, 164],
  [490, 176],
  [490, 34],
  [150, 34],
  [150, 176],
];
const SEGMENTS = LOOP.slice(1).map((b, i) => {
  const a = LOOP[i]!;
  return { a, b, len: Math.hypot(b[0] - a[0], b[1] - a[1]) };
});
const TOTAL = SEGMENTS.reduce((sum, s) => sum + s.len, 0);

function pointAt(u: number): readonly [number, number] {
  let d = (((u % 1) + 1) % 1) * TOTAL;
  for (const { a, b, len } of SEGMENTS) {
    if (d <= len) return [a[0] + ((b[0] - a[0]) * d) / len, a[1] + ((b[1] - a[1]) * d) / len];
    d -= len;
  }
  return LOOP[0]!;
}

const FLOW_DOTS = Array.from({ length: 18 }, (_, i) => i / 18);
const GATHER_DOTS = Array.from({ length: 7 }, (_, i) => ({ x: 250 + i * 23, deep: 222 + ((i * 29) % 66) }));
const SUBSTRATE_HOLES = [
  [60, 252],
  [110, 292],
  [186, 268],
  [252, 204],
  [300, 228],
  [356, 206],
  [394, 240],
  [458, 270],
  [520, 290],
  [574, 240],
  [328, 292],
  [200, 296],
] as const;
const underGate = (x: number, y: number) => x > 235 && x < 405 && y < 250;
const SOURCE_E = [
  [84, 172],
  [112, 192],
  [140, 206],
  [176, 172],
  [204, 196],
  [100, 210],
  [190, 210],
] as const;
const DRAIN_E = SOURCE_E.map(([x, y]) => [x + 350, y] as const);

function FlowDot({ progress, offset, visible }: { progress: MotionValue<number>; offset: number; visible: number }) {
  const cx = useTransform(progress, (p) => pointAt(p + offset)[0]);
  const cy = useTransform(progress, (p) => pointAt(p + offset)[1]);
  return <motion.circle cx={cx} cy={cy} r={4.5} fill="var(--electron)" initial={false} animate={{ opacity: visible }} />;
}

function Jiggle({ x, y, i }: { x: number; y: number; i: number }) {
  return (
    <motion.circle
      cx={x}
      cy={y}
      r={4.5}
      fill="var(--electron)"
      animate={{ x: [0, 2.5, -2, 0], y: [0, -2, 2, 0] }}
      transition={{ duration: 1.4 + (i % 4) * 0.2, repeat: Infinity, ease: "easeInOut" }}
    />
  );
}

function Faucet({ open }: { open: number }) {
  const t = useT();
  const percent = Math.round(open * 100);
  return (
    <svg viewBox="0 0 170 124" width={170} className="tr-faucet" role="img" aria-label={t({ en: `Faucet ${percent}% open`, ja: `蛇口の開き ${percent}%` })}>
      <rect x={0} y={34} width={104} height={16} rx={3} fill="#94a3b8" />
      <path d="M96 34 h10 a14 14 0 0 1 14 14 v22 h-16 v-20 h-8 z" fill="#94a3b8" />
      <rect x={48} y={24} width={20} height={12} rx={2} fill="#64748b" />
      <g transform={`rotate(${-70 * open} 58 20)`}>
        <rect x={52} y={14} width={40} height={10} rx={5} fill={open > 0 ? "var(--accent)" : "#cbd5e1"} />
      </g>
      <circle cx={58} cy={20} r={6} fill="#475569" />
      <rect x={112 - (2 + 10 * open) / 2} y={70} width={2 + 10 * open} height={50} rx={3} fill="var(--electron)" opacity={open > 0 ? 0.85 : 0} />
      <text x={2} y={80} fontSize={12} fill="var(--muted)">
        <T en="handle = gate" ja="ハンドル = ゲート" />
      </text>
      <text x={2} y={96} fontSize={12} fill="var(--muted)">
        <T en="water = electrons" ja="水 = 電子" />
      </text>
    </svg>
  );
}

export function CrossSection() {
  const t = useT();
  const [volts, setVolts] = useState(0);
  const flip = useRef<{ stop: () => void } | null>(null);
  useEffect(() => () => flip.current?.stop(), []);
  const reduce = useReducedMotion();
  const progress = useMotionValue(0);

  const channel = channelOf(volts);
  const gather = gatherOf(volts);
  const phase = phaseOf(volts);
  const on = phase === "on";
  const plusCount = Math.round(volts * 6);

  useAnimationFrame((_, delta) => {
    if (reduce || channel === 0) return;
    progress.set(progress.get() + (Math.min(delta, 50) / 1000) * 0.16 * channel);
  });

  const setByHand = (v: number) => {
    flip.current?.stop();
    setVolts(v);
  };
  const toggle = () => {
    flip.current?.stop();
    flip.current = animate(volts, on ? 0 : V_MAX, { duration: 0.7, ease: "easeInOut", onUpdate: setVolts });
  };

  return (
    <>
      <svg viewBox="0 0 640 330" width="100%" role="img" aria-label={t({
          en: `MOSFET cross-section, gate at ${volts.toFixed(2)} volts, ${on ? "on" : "off"}`,
          ja: `MOSFETの断面図、ゲート電圧 ${volts.toFixed(2)} V、${on ? "ON" : "OFF"}`,
        })}>
        <defs>
          <radialGradient id="tr-bulb">
            <stop offset="0%" stopColor="#fef9c3" />
            <stop offset="60%" stopColor="#fde047" />
            <stop offset="100%" stopColor="#fde047" stopOpacity={0} />
          </radialGradient>
        </defs>

        <path d="M150 158 V34 H226 M238 34 H395 M425 34 H490 V158" stroke="var(--muted)" strokeWidth={2.5} fill="none" />
        <line x1={226} x2={226} y1={26} y2={42} stroke="var(--muted)" strokeWidth={3} />
        <line x1={238} x2={238} y1={18} y2={50} stroke="var(--muted)" strokeWidth={3} />
        <text x={218} y={22} textAnchor="middle" fontSize={13} fill="var(--muted)">
          −
        </text>
        <text x={248} y={22} textAnchor="middle" fontSize={13} fill="var(--muted)">
          +
        </text>
        <text x={232} y={68} textAnchor="middle" fontSize={12} fill="var(--muted)">
          <T en="battery" ja="電池" />
        </text>
        <circle cx={410} cy={34} r={34} fill="url(#tr-bulb)" opacity={channel} />
        <circle cx={410} cy={34} r={15} fill="var(--panel)" stroke="#cbd5e1" strokeWidth={2} />
        <path d="M402 38 q4 -10 8 0 q4 10 8 0" stroke={on ? "#fde047" : "#64748b"} strokeWidth={2} fill="none" />
        <text x={410} y={68} textAnchor="middle" fontSize={12} fill="var(--muted)">
          <T en="bulb" ja="電球" />
        </text>

        <text x={24} y={148} fontSize={12} fontWeight={800} fill="var(--text)">
          <T en="nMOS transistor" ja="nMOSトランジスタ" />
        </text>
        <rect x={30} y={158} width={580} height={162} rx={10} fill="var(--warn)" fillOpacity={0.1} stroke="var(--warn)" strokeOpacity={0.35} />
        {SUBSTRATE_HOLES.map(([x, y]) => (
          <motion.circle
            key={`${x}-${y}`}
            cx={x}
            r={5}
            fill="none"
            stroke="var(--warn)"
            strokeWidth={2}
            initial={false}
            animate={{ cy: underGate(x, y) ? y + 50 * gather : y }}
            transition={{ type: "spring", stiffness: 120, damping: 18 }}
          />
        ))}
        <text x={320} y={312} textAnchor="middle" fontSize={13} fill="var(--warn)">
          <T en="p-type silicon (holes, almost no free electrons)" ja="p型シリコン（正孔はあるが、自由電子はほとんどない）" />
        </text>

        <path d="M60 158 H232 V206 Q232 222 216 222 H76 Q60 222 60 206 Z" fill="var(--electron)" fillOpacity={0.22} stroke="var(--electron)" strokeOpacity={0.5} />
        <path d="M408 158 H580 V206 Q580 222 564 222 H424 Q408 222 408 206 Z" fill="var(--electron)" fillOpacity={0.22} stroke="var(--electron)" strokeOpacity={0.5} />
        {SOURCE_E.map(([x, y], i) => (
          <Jiggle key={`s${i}`} x={x} y={y} i={i} />
        ))}
        {DRAIN_E.map(([x, y], i) => (
          <Jiggle key={`d${i}`} x={x} y={y} i={i + 2} />
        ))}
        <text x={146} y={240} textAnchor="middle" fontSize={14} fontWeight={700} fill="var(--electron)">
          <T en="Source (n-type)" ja="ソース（n型）" />
        </text>
        <text x={494} y={240} textAnchor="middle" fontSize={14} fontWeight={700} fill="var(--electron)">
          <T en="Drain (n-type)" ja="ドレイン（n型）" />
        </text>

        <motion.rect x={232} y={159} width={176} height={11} fill="var(--electron)" initial={false} animate={{ opacity: channel * 0.75 }} />
        {GATHER_DOTS.map((d, i) => (
          <motion.circle
            key={i}
            cx={d.x}
            r={4.5}
            fill="var(--electron)"
            initial={false}
            animate={{ cy: gather >= (i + 1) / (GATHER_DOTS.length + 1) ? 164 : d.deep, opacity: gather > 0 ? 1 : 0 }}
            transition={{ type: "spring", stiffness: 140, damping: 16 }}
          />
        ))}
        <motion.text x={320} y={190} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--electron)" initial={false} animate={{ opacity: on ? 1 : 0 }}>
          <T en="channel" ja="チャネル" />
        </motion.text>

        <rect x={232} y={146} width={176} height={12} fill="var(--oxide)" />
        <text x={414} y={141} fontSize={11} fill="var(--muted)">
          <tspan x={414}>
            <T en="◂ oxide" ja="◂ 酸化膜" />
          </tspan>
          <tspan x={426} dy={13}>
            <T en="(insulator)" ja="（絶縁体）" />
          </tspan>
        </text>
        <rect x={246} y={116} width={148} height={30} rx={4} fill="#64748b" />
        <rect x={246} y={116} width={148} height={30} rx={4} fill="var(--accent)" opacity={volts * 0.85} />
        <AnimatePresence>
          {Array.from({ length: plusCount }, (_, k) => (
            <motion.text
              key={k}
              x={262 + k * 23}
              y={136}
              textAnchor="middle"
              fontSize={16}
              fontWeight={800}
              fill="#0b1020"
              initial={{ opacity: 0, scale: 0.3 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.3 }}
            >
              +
            </motion.text>
          ))}
        </AnimatePresence>
        <line x1={320} x2={320} y1={116} y2={90} stroke={volts > 0 ? "var(--accent)" : "var(--muted)"} strokeWidth={2.5} />
        <circle cx={320} cy={86} r={5} fill={volts > 0 ? "var(--accent)" : "var(--muted)"} />
        <text x={332} y={91} fontSize={14} fontWeight={700} fill="var(--text)">
          <T en="Gate" ja="ゲート" /> {volts.toFixed(2)} V
        </text>

        {FLOW_DOTS.map((offset) => (
          <FlowDot key={offset} progress={progress} offset={offset} visible={channel > 0 ? 0.4 + 0.6 * channel : 0} />
        ))}
      </svg>

      <div className="controls tr-controls">
        <div className="tr-dial">
          <label className="tr-slider">
            <T en="Gate voltage" ja="ゲート電圧" />
            <input type="range" min={0} max={V_MAX} step={0.01} value={volts} onChange={(e) => setByHand(Number(e.target.value))} />
            <span className="tr-value">{volts.toFixed(2)} V</span>
          </label>
          <div className="controls">
            <button type="button" className="btn primary" onClick={toggle}>
              {on ? <T en="Turn it OFF" ja="OFFにする" /> : <T en="Turn it ON" ja="ONにする" />}
            </button>
            <span className={on ? "tr-badge on" : "tr-badge"}>{on ? "ON" : "OFF"}</span>
            <span className="tr-note">{t({ en: `turns on above ${V_TH} V`, ja: `${V_TH} Vを超えるとON` })}</span>
          </div>
        </div>
        <Faucet open={channel} />
      </div>
      <p className="tr-caption">{t(PHASE_TEXT[phase])}</p>
    </>
  );
}
