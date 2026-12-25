import { useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { T, useT } from "../../../i18n";
import { COMPARE, PROPERTIES, tbRange, type Property } from "./parts";
import { useClock } from "./useClock";

const W = 280;
const H = 218;
const HUB = { x: 108, y: 92 } as const;
const PIVOT = { x: 236, y: 158 } as const;
const MAX_TB = 10;
const BAR = { x: 24, y: 198, w: 232, h: 12 } as const;

const ARM = { length: 126, deg: -128 } as const;
const SHAKE = { x: [0, -9, 9, -7, 7, -4, 4, 0] };
const SHAKE_TIME = { duration: 0.6 };

function Bubble({ children, label }: { children: ReactNode; label: ReactNode }) {
  return (
    <motion.g initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: "spring", stiffness: 220, damping: 20 }}>
      <rect x={136} y={8} width={136} height={100} rx={14} fill="#0b1020" stroke="var(--accent-2)" strokeWidth={2} />
      {children}
      <text x={204} y={100} textAnchor="middle" fontSize={11} fill="var(--muted)">
        {label}
      </text>
    </motion.g>
  );
}

function CostBar({ drive }: { drive: "hdd" | "ssd" }) {
  const [fewest, most] = tbRange(drive);
  const x = (tb: number) => (BAR.w * tb) / MAX_TB;
  return (
    <g>
      <rect x={BAR.x} y={BAR.y} width={BAR.w} height={BAR.h} rx={6} fill="var(--line)" />
      <motion.rect x={BAR.x} y={BAR.y} height={BAR.h} rx={6} fill="var(--accent)" opacity={0.35} initial={{ width: 0 }} animate={{ width: x(most) }} transition={{ duration: 0.9, ease: "easeOut" }} />
      <motion.rect x={BAR.x} y={BAR.y} height={BAR.h} rx={6} fill="var(--accent)" initial={{ width: 0 }} animate={{ width: x(fewest) }} transition={{ duration: 0.9, ease: "easeOut" }} />
      {[0, 5, 10].map((tb) => (
        <text key={tb} x={BAR.x + x(tb)} y={BAR.y - 5} textAnchor={tb === 0 ? "start" : tb === MAX_TB ? "end" : "middle"} fontSize={10} fill="var(--muted)">
          {tb} TB
        </text>
      ))}
    </g>
  );
}

function HddMini({ property, bump }: { property: Property; bump: number }) {
  const reduce = useReducedMotion();
  const clock = useClock(!reduce && property === "moving");
  const spin = property === "moving" && !reduce ? -clock * 140 : 0;
  const swing = property === "moving" && !reduce ? 7 * Math.sin(clock * 3) : 0;
  const crashed = property === "shock";
  const armDeg = ARM.deg + swing + (crashed ? 4 : 0);
  const tip = { x: PIVOT.x + ARM.length * Math.cos((armDeg * Math.PI) / 180), y: PIVOT.y + ARM.length * Math.sin((armDeg * Math.PI) / 180) };
  const tipR = Math.hypot(tip.x - HUB.x, tip.y - HUB.y);
  return (
    <motion.g key={property === "shock" ? bump : property} animate={property === "shock" && !reduce ? SHAKE : undefined} transition={SHAKE_TIME}>
      <rect x={8} y={6} width={252} height={168} rx={12} fill="#3b4457" stroke="#5b6680" />
      <circle cx={HUB.x} cy={HUB.y} r={78} fill="#aeb8ca" stroke="#6b7489" />
      <g transform={`rotate(${spin} ${HUB.x} ${HUB.y})`}>
        {[0, 120, 240].map((a) => (
          <line
            key={a}
            x1={HUB.x + 24 * Math.cos((a * Math.PI) / 180)}
            y1={HUB.y + 24 * Math.sin((a * Math.PI) / 180)}
            x2={HUB.x + 74 * Math.cos((a * Math.PI) / 180)}
            y2={HUB.y + 74 * Math.sin((a * Math.PI) / 180)}
            stroke="#ffffff"
            strokeOpacity={0.55}
            strokeWidth={3}
          />
        ))}
      </g>
      <circle cx={HUB.x} cy={HUB.y} r={18} fill="#8a94a8" stroke="#5f687c" />
      <g transform={`rotate(${armDeg} ${PIVOT.x} ${PIVOT.y}) translate(${PIVOT.x} ${PIVOT.y})`}>
        <path d="M0 -12 L120 -4 L120 4 L0 12 Z" fill="#c9d0dc" stroke="#5f687c" />
        <rect x={116} y={-5} width={10} height={10} rx={1} fill="#1f2433" stroke="#e2b34d" />
        <circle r={14} fill="#aab3c4" stroke="#5f687c" />
      </g>
      {crashed && (
        <motion.g initial={{ opacity: 0, scale: 0.2 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: reduce ? 0 : 0.35, duration: 0.25 }}>
          <path
            d={`M${HUB.x + tipR * Math.cos(-2.4)} ${HUB.y + tipR * Math.sin(-2.4)} A${tipR} ${tipR} 0 0 1 ${HUB.x + tipR * Math.cos(-0.3)} ${HUB.y + tipR * Math.sin(-0.3)}`}
            stroke="var(--bad)"
            strokeWidth={3}
            fill="none"
            strokeDasharray="5 3"
          />
          <path
            transform={`translate(${tip.x} ${tip.y})`}
            d="M0 -16 L4 -5 L15 -8 L7 1 L14 11 L2 6 L-2 16 L-5 5 L-15 9 L-7 0 L-14 -9 L-3 -5 Z"
            fill="var(--bad)"
            opacity={0.9}
          />
        </motion.g>
      )}
      {property === "bit" && (
        <Bubble label={<T en="cobalt alloy film" ja="コバルト合金の膜" fr="alliage de cobalt" />}>
          {[0, 1, 2, 3, 4].map((i) => {
            const up = [true, false, false, true, false][i];
            const x = 150 + i * 22;
            return (
              <g key={i}>
                <rect x={x} y={24} width={20} height={28} fill={up ? "#f87171" : "#38bdf8"} />
                <rect x={x} y={52} width={20} height={28} fill={up ? "#38bdf8" : "#f87171"} />
                <text x={x + 10} y={57} textAnchor="middle" fontSize={20} fontWeight={800} fill="#0b1020" dominantBaseline="middle">
                  {up ? "↑" : "↓"}
                </text>
              </g>
            );
          })}
        </Bubble>
      )}
      {property === "cost" && <CostBar drive="hdd" />}
    </motion.g>
  );
}

function SsdMini({ property, bump }: { property: Property; bump: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.g key={property === "shock" ? bump : property} animate={property === "shock" && !reduce ? SHAKE : undefined} transition={SHAKE_TIME}>
      <rect x={30} y={40} width={210} height={58} rx={4} fill="#1d6b45" stroke="#2f9a63" />
      {Array.from({ length: 8 }, (_, i) => (
        <rect key={i} x={32} y={44 + i * 6.5} width={8} height={3.5} fill="#e8b84a" />
      ))}
      <rect x={52} y={54} width={30} height={30} rx={2} fill="#1f2433" />
      <rect x={92} y={56} width={14} height={26} rx={2} fill="#1f2433" />
      <rect x={118} y={48} width={52} height={42} rx={2} fill="#1f2433" />
      <rect x={178} y={48} width={52} height={42} rx={2} fill="#1f2433" />
      {property === "shock" && (
        <motion.g initial={{ opacity: 0, scale: 0.4 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: reduce ? 0 : 0.6 }}>
          <circle cx={135} cy={136} r={18} fill="var(--good)" fillOpacity={0.2} stroke="var(--good)" strokeWidth={2} />
          <path d="M126 136 l6 6 l12 -13" stroke="var(--good)" strokeWidth={3.5} fill="none" strokeLinecap="round" />
        </motion.g>
      )}
      {property === "bit" && (
        <Bubble label={<T en="flash cell" ja="フラッシュのセル" fr="cellule flash" />}>
          <rect x={166} y={22} width={76} height={14} rx={2} fill="#64748b" />
          <rect x={166} y={38} width={76} height={20} rx={2} fill="#1e293b" stroke="var(--electron)" strokeOpacity={0.6} />
          <rect x={166} y={60} width={76} height={16} rx={2} fill="var(--warn)" opacity={0.35} />
          {[176, 190, 204, 218, 232].map((x, i) => (
            <motion.circle key={x} cx={x} cy={48} r={4} fill="var(--electron)" animate={reduce ? undefined : { y: [0, -2, 2, 0] }} transition={{ duration: 1.2 + i * 0.1, repeat: Infinity }} />
          ))}
        </Bubble>
      )}
      {property === "cost" && <CostBar drive="ssd" />}
    </motion.g>
  );
}

export function Compare() {
  const t = useT();
  const [property, setProperty] = useState<Property>("moving");
  const [bump, setBump] = useState(0);
  const info = COMPARE[property];
  const pick = (p: Property) => {
    setProperty(p);
    if (p === "shock") setBump((b) => b + 1);
  };

  return (
    <>
      <div className="mat-pills" role="group" aria-label={t({ en: "Property to compare", ja: "くらべる性質", fr: "Propriété à comparer" })}>
        {PROPERTIES.map((p) => (
          <button key={p} type="button" className={p === property ? "mat-pill active" : "mat-pill"} aria-pressed={p === property} onClick={() => pick(p)}>
            {t(COMPARE[p].label)}
          </button>
        ))}
        {property === "shock" && (
          <button type="button" className="btn" onClick={() => setBump((b) => b + 1)}>
            <T en="Bump again" ja="もう一度ゆらす" fr="Nouveau choc" />
          </button>
        )}
      </div>
      <div className="mat-compare">
        {(["hdd", "ssd"] as const).map((drive) => (
          <figure key={drive} className="mat-side">
            <figcaption className="mat-side-name">{drive === "hdd" ? "HDD" : "SSD"}</figcaption>
            <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={t(info[drive].headline)}>
              {drive === "hdd" ? <HddMini property={property} bump={bump} /> : <SsdMini property={property} bump={bump} />}
            </svg>
            <div className="mat-side-headline">{t(info[drive].headline)}</div>
            <p className="mat-side-detail">{t(info[drive].detail)}</p>
          </figure>
        ))}
      </div>
    </>
  );
}
