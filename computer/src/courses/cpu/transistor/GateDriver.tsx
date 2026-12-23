import { useState } from "react";
import { motion, useAnimationFrame, useMotionValue, useReducedMotion, useTransform, type MotionValue } from "motion/react";
import { T, useT, type Bi } from "../../../i18n";
import { RAIL_VOLTS, channelOf, chargeStep, currentInto, gatePhaseOf, type GatePhase, type Rail } from "./gateCharge";

const PHASE_TEXT: Record<GatePhase, Bi> = {
  charging: {
    en: "Charging. Electrons leave the gate through the wire, toward the power line. The gate turns more positive, and once it passes the threshold voltage, the channel forms.",
    ja: "充電中。電子が配線を通ってゲートから出ていき、電源線へ向かいます。ゲートはだんだんプラスになり、しきい値電圧を超えるとチャネルができます。",
  },
  on: {
    en: "ON, and holding. The gate has reached the power line's voltage, so the current stops. The oxide blocks the path into the silicon, so the transistor stays ON without drawing current.",
    ja: "ONのまま保持。ゲートが電源線と同じ電圧になったので、電流は止まりました。酸化膜がシリコンへの道をふさいでいるので、トランジスタは電流を使わずにONのままでいられます。",
  },
  discharging: {
    en: "Discharging. Electrons flow back onto the gate from ground. The gate's voltage falls, and once it drops below the threshold voltage, the channel disappears.",
    ja: "放電中。電子がグラウンドからゲートへ戻ってきます。ゲートの電圧が下がり、しきい値電圧より下になるとチャネルが消えます。",
  },
  off: {
    en: "OFF, and holding. The gate sits at 0 V, the same as ground, so no current flows and there is no channel.",
    ja: "OFFのまま保持。ゲートはグラウンドと同じ0 Vなので、電流は流れず、チャネルもありません。",
  },
};

const PIVOT = [210, 130] as const;
const LEVER_END: Record<Rail, readonly [number, number]> = { supply: [160, 62], ground: [160, 198] };
const PATH: readonly (readonly [number, number])[] = [
  [480, 168],
  [480, 130],
  PIVOT,
];
const SEGS = PATH.slice(1).map((b, i) => {
  const a = PATH[i]!;
  return { a, b, len: Math.hypot(b[0] - a[0], b[1] - a[1]) };
});
const LEN = SEGS.reduce((sum, s) => sum + s.len, 0);

function pointAt(u: number): readonly [number, number] {
  let d = (((u % 1) + 1) % 1) * LEN;
  for (const { a, b, len } of SEGS) {
    if (d <= len) return [a[0] + ((b[0] - a[0]) * d) / len, a[1] + ((b[1] - a[1]) * d) / len];
    d -= len;
  }
  return PATH[0]!;
}

const DOTS = Array.from({ length: 10 }, (_, i) => i / 10);

function WireDot({ progress, offset, visible }: { progress: MotionValue<number>; offset: number; visible: number }) {
  const cx = useTransform(progress, (p) => pointAt(p + offset)[0]);
  const cy = useTransform(progress, (p) => pointAt(p + offset)[1]);
  return <motion.circle cx={cx} cy={cy} r={4} fill="var(--electron)" initial={false} animate={{ opacity: visible }} />;
}

export function GateDriver() {
  const t = useT();
  const reduce = useReducedMotion();
  const [rail, setRail] = useState<Rail>("ground");
  const [volts, setVolts] = useState(0);
  const progress = useMotionValue(0);

  const current = currentInto(volts, rail);
  const phase = gatePhaseOf(volts, rail);
  const channel = channelOf(volts);
  const on = channel > 0;
  const plusCount = Math.round(volts * 5);

  useAnimationFrame((_, delta) => {
    if (phase === "on" || phase === "off") return;
    if (reduce) {
      setVolts(RAIL_VOLTS[rail]);
      return;
    }
    const dt = Math.min(delta, 50) / 1000;
    setVolts((v) => chargeStep(v, rail, dt));
    progress.set(progress.get() + dt * 0.9 * current);
  });

  const [lx, ly] = LEVER_END[rail];

  return (
    <>
      <svg
        viewBox="0 0 640 260"
        width="100%"
        role="img"
        aria-label={t({
          en: `Gate wired to the ${rail === "supply" ? "power line" : "ground"}, gate at ${volts.toFixed(2)} volts`,
          ja: `ゲートは${rail === "supply" ? "電源線" : "グラウンド"}につながっている、ゲート電圧 ${volts.toFixed(2)} V`,
        })}
      >
        <line x1={20} x2={160} y1={52} y2={52} stroke="var(--accent)" strokeWidth={4} />
        <line x1={160} x2={160} y1={52} y2={66} stroke="var(--accent)" strokeWidth={3} />
        <text x={20} y={38} fontSize={13} fontWeight={700} fill="var(--accent)">
          <T en="power line, 1 V" ja="電源線 1 V" />
        </text>
        <line x1={20} x2={160} y1={208} y2={208} stroke="var(--muted)" strokeWidth={4} />
        <line x1={160} x2={160} y1={194} y2={208} stroke="var(--muted)" strokeWidth={3} />
        <text x={20} y={232} fontSize={13} fontWeight={700} fill="var(--muted)">
          <T en="ground, 0 V" ja="グラウンド 0 V" />
        </text>

        <motion.line
          x1={PIVOT[0]}
          y1={PIVOT[1]}
          initial={false}
          animate={{ x2: lx, y2: ly }}
          transition={{ type: "spring", stiffness: 260, damping: 22 }}
          stroke="var(--text)"
          strokeWidth={4}
          strokeLinecap="round"
        />
        <circle cx={PIVOT[0]} cy={PIVOT[1]} r={6} fill="var(--text)" />
        <text x={30} y={126} fontSize={12} fill="var(--muted)">
          <tspan x={30}>
            <T en="other transistors" ja="ほかのトランジスタが" />
          </tspan>
          <tspan x={30} dy={15}>
            <T en="pick a line" ja="線を選ぶ" />
          </tspan>
        </text>

        <rect x={PIVOT[0]} y={125} width={276} height={10} rx={3} fill="#c2773a" />
        <text x={340} y={116} textAnchor="middle" fontSize={12} fill="var(--muted)">
          <T en="copper wire" ja="銅の配線" />
        </text>
        <rect x={474} y={130} width={12} height={38} fill="#8b95a5" />
        <text x={494} y={152} fontSize={12} fill="var(--muted)">
          <T en="tungsten plug" ja="タングステンの柱" />
        </text>

        <rect x={360} y={200} width={250} height={48} rx={6} fill="var(--warn)" fillOpacity={0.1} stroke="var(--warn)" strokeOpacity={0.35} />
        <text x={485} y={238} textAnchor="middle" fontSize={12} fill="var(--warn)">
          <T en="silicon" ja="シリコン" />
        </text>
        <motion.rect x={420} y={201} width={120} height={8} fill="var(--electron)" initial={false} animate={{ opacity: channel * 0.75 }} />
        <rect x={420} y={192} width={120} height={8} fill="var(--oxide)" />
        <text x={546} y={199} fontSize={11} fill="var(--muted)">
          <T en="◂ oxide" ja="◂ 酸化膜" />
        </text>
        <rect x={420} y={168} width={120} height={24} rx={3} fill="#64748b" />
        <rect x={420} y={168} width={120} height={24} rx={3} fill="var(--accent)" opacity={volts * 0.85} />
        {Array.from({ length: plusCount }, (_, k) => (
          <text key={k} x={436 + k * 22} y={186} textAnchor="middle" fontSize={15} fontWeight={800} fill="#0b1020">
            +
          </text>
        ))}
        <text x={412} y={184} textAnchor="end" fontSize={13} fontWeight={700} fill="var(--text)">
          <T en="gate" ja="ゲート" />
        </text>

        {DOTS.map((offset) => (
          <WireDot key={offset} progress={progress} offset={offset} visible={Math.min(1, Math.abs(current) * 3)} />
        ))}
      </svg>

      <div className="controls">
        <button type="button" className="btn primary" onClick={() => setRail(rail === "supply" ? "ground" : "supply")}>
          {rail === "supply" ? <T en="Connect to ground" ja="グラウンドにつなぐ" /> : <T en="Connect to the power line" ja="電源線につなぐ" />}
        </button>
        <span className="tr-value">{volts.toFixed(2)} V</span>
        <span className={on ? "tr-badge on" : "tr-badge"}>{on ? "ON" : "OFF"}</span>
        <span className="tr-note">
          {phase === "charging" || phase === "discharging" ? (
            <T en="current flowing in the wire" ja="配線に電流が流れている" />
          ) : (
            <T en="no current in the wire" ja="配線に電流は流れていない" />
          )}
        </span>
      </div>
      <p className="tr-caption">{t(PHASE_TEXT[phase])}</p>
    </>
  );
}
