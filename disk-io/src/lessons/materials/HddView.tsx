import { useState } from "react";
import { useReducedMotion } from "motion/react";
import { useT } from "../../i18n";
import { HDD, HDD_PARTS, type HddPart } from "./parts";
import { PartButtons, PartCard, partProps } from "./PartCard";
import { useClock } from "./useClock";

const PLATTER = { x: 226, y: 211, r: 180 } as const;
const PIVOT = { x: 498, y: 292 } as const;
const ARM_DEG = -136;
const SCREWS = Array.from({ length: 6 }, (_, i) => (i * Math.PI) / 3);
const SHEEN = Array.from({ length: 6 }, (_, i) => i * 60);

const spins = (p: HddPart) => p === "platter" || p === "spindle";
const swings = (p: HddPart) => p === "arm" || p === "voiceCoil" || p === "head";

/** The top view of a 3.5-inch drive with its lid off. */
export function HddView() {
  const t = useT();
  const reduce = useReducedMotion();
  const [part, setPart] = useState<HddPart>("platter");
  const clock = useClock(!reduce && (spins(part) || swings(part)));
  const spin = spins(part) && !reduce ? -clock * 90 : 0;
  const swing = swings(part) && !reduce ? 9 * Math.sin(clock * 2.4) : 0;
  const props = (id: HddPart) => partProps(id, t(HDD[id].name), part, setPart);

  return (
    <>
      <PartButtons ids={HDD_PARTS} table={HDD} selected={part} onSelect={setPart} />
      <svg viewBox="0 0 640 436" width="100%" className="mat-svg" role="group" aria-label={t({ en: "Hard disk drive with its lid off", ja: "ふたを外したハードディスクドライブ" })}>
        <defs>
          <radialGradient id="mat-platter" cx="45%" cy="40%" r="70%">
            <stop offset="0%" stopColor="#eef2f8" />
            <stop offset="55%" stopColor="#b8c1d1" />
            <stop offset="100%" stopColor="#7d879b" />
          </radialGradient>
          <linearGradient id="mat-steel" x1="0" x2="1">
            <stop offset="0%" stopColor="#c9d0dc" />
            <stop offset="100%" stopColor="#8a94a8" />
          </linearGradient>
        </defs>

        <g {...props("board")}>
          <rect x={50} y={40} width={562} height={390} rx={10} fill="#1d6b45" stroke="#2f9a63" />
          <rect x={592} y={286} width={20} height={96} rx={3} fill="#111827" />
          {Array.from({ length: 9 }, (_, i) => (
            <rect key={i} x={598} y={292 + i * 10} width={10} height={4} fill="#e2b34d" />
          ))}
          <circle cx={120} cy={418} r={4} fill="#9ae6b4" opacity={0.6} />
          <circle cx={540} cy={418} r={4} fill="#9ae6b4" opacity={0.6} />
        </g>

        <g {...props("case")}>
          <rect x={30} y={16} width={560} height={390} rx={14} fill="#3b4457" stroke="#5b6680" strokeWidth={2} />
          <rect x={44} y={28} width={532} height={366} rx={10} fill="#262d3d" />
          {[
            [46, 30],
            [574, 30],
            [46, 392],
            [574, 392],
          ].map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r={6} fill="#8c96ab" />
          ))}
        </g>

        <g {...props("voiceCoil")}>
          <rect x={482} y={276} width={98} height={110} rx={18} fill="#4b5568" stroke="#7a859c" />
          <g transform={`rotate(${ARM_DEG + swing} ${PIVOT.x} ${PIVOT.y}) translate(${PIVOT.x} ${PIVOT.y})`}>
            <path d="M-22 -16 L-96 -30 Q-104 0 -96 30 L-22 16 Z" fill="none" stroke="#c97b3f" strokeWidth={9} strokeLinejoin="round" />
          </g>
        </g>

        <g {...props("platter")}>
          <circle cx={PLATTER.x} cy={PLATTER.y} r={PLATTER.r} fill="url(#mat-platter)" stroke="#6b7489" strokeWidth={2} />
          {[70, 95, 120, 145, 170].map((r) => (
            <circle key={r} cx={PLATTER.x} cy={PLATTER.y} r={r} fill="none" stroke="#6b7489" strokeOpacity={0.25} />
          ))}
          <g transform={`rotate(${spin} ${PLATTER.x} ${PLATTER.y})`}>
            {SHEEN.map((a) => (
              <path
                key={a}
                d={`M${PLATTER.x} ${PLATTER.y} L${PLATTER.x + 176 * Math.cos(((a - 4) * Math.PI) / 180)} ${PLATTER.y + 176 * Math.sin(((a - 4) * Math.PI) / 180)} A176 176 0 0 1 ${PLATTER.x + 176 * Math.cos(((a + 4) * Math.PI) / 180)} ${PLATTER.y + 176 * Math.sin(((a + 4) * Math.PI) / 180)} Z`}
                fill="#ffffff"
                opacity={0.12}
              />
            ))}
          </g>
        </g>

        <g {...props("spindle")}>
          <circle cx={PLATTER.x} cy={PLATTER.y} r={40} fill="url(#mat-steel)" stroke="#5f687c" strokeWidth={2} />
          <g transform={`rotate(${spin} ${PLATTER.x} ${PLATTER.y})`}>
            {SCREWS.map((a) => (
              <circle key={a} cx={PLATTER.x + 27 * Math.cos(a)} cy={PLATTER.y + 27 * Math.sin(a)} r={5} fill="#6b7489" />
            ))}
          </g>
          <circle cx={PLATTER.x} cy={PLATTER.y} r={13} fill="#9aa4b8" stroke="#5f687c" />
        </g>

        <g transform={`rotate(${ARM_DEG + swing} ${PIVOT.x} ${PIVOT.y}) translate(${PIVOT.x} ${PIVOT.y})`}>
          <g {...props("arm")}>
            <path d="M0 -24 L172 -9 L172 9 L0 24 Z" fill="url(#mat-steel)" stroke="#5f687c" />
            <rect x={60} y={-7} width={46} height={14} rx={7} fill="#262d3d" opacity={0.6} />
            <path d="M166 -6 L236 -3 L236 3 L166 6 Z" fill="#dfe5ee" stroke="#8a94a8" />
            <circle cx={0} cy={0} r={27} fill="#aab3c4" stroke="#5f687c" strokeWidth={2} />
            <circle cx={0} cy={0} r={10} fill="#5f687c" />
          </g>
          <g {...props("head")}>
            <rect x={230} y={-8} width={18} height={16} rx={2} fill="#1f2433" stroke="#e2b34d" strokeWidth={1.5} />
            <rect x={244} y={-8} width={4} height={16} fill="#e2b34d" />
          </g>
        </g>
      </svg>
      <PartCard info={HDD[part]} />
    </>
  );
}
