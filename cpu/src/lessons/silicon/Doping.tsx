import { useState } from "react";
import { motion, useAnimationFrame, useMotionValue, useReducedMotion } from "motion/react";
import { useTicker } from "../../components/ui";

type Doping = "pure" | "n" | "p";

type DopingInfo = {
  label: string;
  dopant: { symbol: string; color: string } | null;
  carrier: "electron" | "hole" | null;
  caption: { off: string; on: string };
};

const DOPINGS: Record<Doping, DopingInfo> = {
  pure: {
    label: "Pure silicon",
    dopant: null,
    carrier: null,
    caption: {
      off: "Every silicon atom shares its 4 outer electrons with its 4 neighbors. Each bond holds 2 electrons, and every electron is locked in place.",
      on: "The battery is connected, but nothing moves. Every electron is stuck in a bond, so pure silicon barely conducts.",
    },
  },
  n: {
    label: "n-type (add phosphorus)",
    dopant: { symbol: "P", color: "var(--electron)" },
    carrier: "electron",
    caption: {
      off: "Phosphorus has 5 outer electrons. Four fit into bonds, and the fifth is left over, free to wander through the crystal.",
      on: "The free electrons drift toward the + side. Current flows! This is n-type silicon, n for the negative electrons that carry the current.",
    },
  },
  p: {
    label: "p-type (add boron)",
    dopant: { symbol: "B", color: "var(--warn)" },
    carrier: "hole",
    caption: {
      off: "Boron has only 3 outer electrons, so one bond is an electron short. That gap is a hole. Neighboring electrons hop into it at random.",
      on: "Electrons hop rightward into the hole, toward the + side, so the hole itself moves left. This is p-type silicon, p for the holes that act like positive charges.",
    },
  },
};
const MODES: readonly Doping[] = ["pure", "n", "p"];

const COLS = 8;
const ROWS = 3;
const S = 70;
const OX = 75;
const OY = 55;
const ax = (c: number) => OX + c * S;
const ay = (r: number) => OY + r * S;
const SITES = [
  { c: 1, r: 0 },
  { c: 4, r: 1 },
  { c: 6, r: 2 },
] as const;
const isSite = (c: number, r: number) => SITES.some((s) => s.c === c && s.r === r);
const hMid = (b: number) => OX + (b - 0.5) * S;
const vMid = (b: number) => OY + (b - 0.5) * S;
const slotX = (b: number) => hMid(b) + 6;
const BONDED = "var(--electron)";

type Hole = { r: number; b: number; from: number | null; hop: number };

const START_HOLES: readonly Hole[] = SITES.map((s) => ({ r: s.r, b: s.c + 1, from: null, hop: 0 }));

function hop(holes: readonly Hole[], battery: boolean): readonly Hole[] {
  return holes.map((h) => {
    const dir = battery ? -1 : Math.random() < 0.5 ? -1 : 1;
    const next = h.b + dir;
    const b = next < 1 ? COLS - 1 : next > COLS - 1 ? 1 : next;
    return { r: h.r, b, from: Math.abs(b - h.b) > 1 ? null : h.b, hop: h.hop + 1 };
  });
}

const H_BONDS = Array.from({ length: ROWS }, (_, r) => Array.from({ length: COLS + 1 }, (_, b) => ({ r, b }))).flat();
const V_BONDS = Array.from({ length: COLS }, (_, c) => Array.from({ length: ROWS + 1 }, (_, b) => ({ c, b }))).flat();
const ATOMS = Array.from({ length: ROWS }, (_, r) => Array.from({ length: COLS }, (_, c) => ({ r, c }))).flat();

function Lattice({ dopant, holes }: { dopant: DopingInfo["dopant"]; holes: readonly Hole[] }) {
  return (
    <g>
      {H_BONDS.map(({ r, b }) => (
        <line key={`h${r}-${b}`} x1={hMid(b) - S / 2} x2={hMid(b) + S / 2} y1={ay(r)} y2={ay(r)} stroke="var(--line)" strokeWidth={8} strokeLinecap="round" />
      ))}
      {V_BONDS.map(({ c, b }) => (
        <line key={`v${c}-${b}`} x1={ax(c)} x2={ax(c)} y1={vMid(b) - S / 2} y2={vMid(b) + S / 2} stroke="var(--line)" strokeWidth={8} strokeLinecap="round" />
      ))}
      {V_BONDS.map(({ c, b }) => (
        <g key={`ve${c}-${b}`} fill={BONDED} opacity={0.6}>
          <circle cx={ax(c)} cy={vMid(b) - 6} r={4} />
          <circle cx={ax(c)} cy={vMid(b) + 6} r={4} />
        </g>
      ))}
      {H_BONDS.map(({ r, b }) => {
        const empty = holes.some((h) => h.r === r && h.b === b);
        return (
          <g key={`he${r}-${b}`} fill={BONDED} opacity={0.6}>
            <circle cx={hMid(b) - 6} cy={ay(r)} r={4} />
            <motion.circle
              cx={slotX(b)}
              cy={ay(r)}
              r={4}
              initial={false}
              animate={{ opacity: empty ? 0 : 1 }}
              transition={{ duration: 0, delay: empty ? 0 : 0.3 }}
            />
          </g>
        );
      })}
      {ATOMS.map(({ r, c }) => {
        const special = dopant && isSite(c, r);
        return (
          <g key={`a${r}-${c}`}>
            <circle cx={ax(c)} cy={ay(r)} r={19} fill={special ? dopant.color : "#8b9dc3"} style={{ transition: "fill .3s" }} />
            <text x={ax(c)} y={ay(r)} dy="0.35em" textAnchor="middle" fontSize={14} fontWeight={700} fill="#0b1020">
              {special ? dopant.symbol : "Si"}
            </text>
          </g>
        );
      })}
    </g>
  );
}

const DRIFT = 60;

function FreeElectron({ x0, y0, seed, battery }: { x0: number; y0: number; seed: number; battery: boolean }) {
  const x = useMotionValue(x0);
  const y = useMotionValue(y0);
  const reduce = useReducedMotion();
  useAnimationFrame((time, delta) => {
    if (reduce) return;
    const dt = Math.min(delta, 50) / 1000;
    const t = time / 1000;
    let next = x.get() + ((battery ? DRIFT : 0) + 50 * Math.sin(t * 0.8 + seed)) * dt;
    if (next > 612) next -= 584;
    if (next < 28) next += 584;
    x.set(next);
    y.set(y0 + 10 * Math.sin(t * 2.1 + seed * 3));
  });
  return <motion.circle cx={x} cy={y} r={6.5} fill="var(--electron)" filter="url(#si-glow)" />;
}

function Holes({ holes }: { holes: readonly Hole[] }) {
  return (
    <g>
      {holes.map((h) => (
        <g key={h.r}>
          {h.from !== null && (
            <motion.circle
              key={h.hop}
              cy={ay(h.r)}
              r={4}
              fill={BONDED}
              initial={{ cx: slotX(h.b), opacity: 1 }}
              animate={{ cx: slotX(h.from), opacity: [1, 1, 0] }}
              transition={{ duration: 0.34, ease: "easeInOut", times: [0, 0.88, 1] }}
            />
          )}
          <motion.circle
            cy={ay(h.r)}
            r={6.5}
            fill="var(--panel)"
            stroke="var(--warn)"
            strokeWidth={2.5}
            filter="url(#si-glow)"
            initial={false}
            animate={{ cx: slotX(h.b) }}
            transition={h.from === null ? { duration: 0 } : { duration: 0.3, ease: "easeInOut" }}
          />
        </g>
      ))}
    </g>
  );
}

function Battery({ on }: { on: boolean }) {
  return (
    <g opacity={on ? 1 : 0.3} style={{ transition: "opacity .3s" }}>
      <rect x={4} y={18} width={10} height={214} rx={3} fill="var(--bad)" />
      <rect x={626} y={18} width={10} height={214} rx={3} fill="var(--good)" />
      <text x={9} y={254} textAnchor="middle" fontSize={20} fontWeight={800} fill="var(--bad)">
        −
      </text>
      <text x={631} y={254} textAnchor="middle" fontSize={20} fontWeight={800} fill="var(--good)">
        +
      </text>
      <path d="M9 260 V276 H310 M330 276 H631 V260" stroke="var(--muted)" strokeWidth={2} fill="none" />
      <line x1={312} x2={312} y1={270} y2={282} stroke="var(--muted)" strokeWidth={3} />
      <line x1={328} x2={328} y1={264} y2={288} stroke="var(--muted)" strokeWidth={3} />
    </g>
  );
}

export function Doping() {
  const [mode, setMode] = useState<Doping>("pure");
  const [battery, setBattery] = useState(false);
  const [holes, setHoles] = useState(START_HOLES);
  const reduce = useReducedMotion();
  const info = DOPINGS[mode];
  const shownHoles = info.carrier === "hole" ? holes : [];

  useTicker(info.carrier === "hole" && !reduce, battery ? 650 : 1100, () => setHoles((hs) => hop(hs, battery)));

  const choose = (m: Doping) => {
    setMode(m);
    setHoles(START_HOLES);
  };

  return (
    <>
      <div className="si-pills" role="group" aria-label="Material">
        {MODES.map((m) => (
          <button key={m} type="button" className={m === mode ? "si-pill active" : "si-pill"} onClick={() => choose(m)} aria-pressed={m === mode}>
            {DOPINGS[m].label}
          </button>
        ))}
      </div>
      <svg viewBox="0 0 640 292" width="100%" role="img" aria-label={`${info.label} crystal lattice`}>
        <defs>
          <filter id="si-glow" x="-100%" y="-100%" width="300%" height="300%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <Battery on={battery} />
        <Lattice dopant={info.dopant} holes={shownHoles} />
        {info.carrier === "electron" &&
          SITES.map((s, i) => (
            <FreeElectron key={i} x0={ax(s.c) + S / 2} y0={s.r < ROWS - 1 ? ay(s.r) + S / 2 : ay(s.r) - S / 2} seed={i * 2.1} battery={battery} />
          ))}
        <Holes holes={shownHoles} />
      </svg>
      <div className="si-legend" aria-hidden>
        <span>
          <i className="si-dot" /> electron in a bond
        </span>
        <span>
          <i className="si-dot free" /> free electron
        </span>
        <span>
          <i className="si-dot hole" /> hole (missing electron)
        </span>
      </div>
      <p className="si-caption">{battery ? info.caption.on : info.caption.off}</p>
      <div className="controls">
        <button type="button" className={battery ? "btn primary" : "btn"} onClick={() => setBattery((b) => !b)} aria-pressed={battery}>
          {battery ? "Disconnect battery" : "Connect a battery"}
        </button>
      </div>
    </>
  );
}
