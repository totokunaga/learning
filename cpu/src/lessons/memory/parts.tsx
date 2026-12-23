import { motion, useReducedMotion } from "motion/react";
import type { Point } from "../gates/svg";

/** An input pin: a label above a circle that shows 0 or 1. */
export function Pin({ at, on, label }: { at: Point; on: boolean; label: string }) {
  const color = on ? "var(--accent)" : "var(--muted)";
  return (
    <g>
      <text x={at.x - 13} y={at.y - 20} fontSize={13} fontWeight={800} style={{ fill: color, transition: "fill .3s" }}>
        {label}
      </text>
      <circle
        cx={at.x}
        cy={at.y}
        r={13}
        strokeWidth={2.5}
        style={{
          fill: on ? "color-mix(in srgb, var(--accent) 30%, var(--panel))" : "var(--off)",
          stroke: on ? "var(--accent)" : "var(--line)",
          transition: "fill .3s, stroke .3s",
        }}
      />
      <text x={at.x} y={at.y + 5} textAnchor="middle" fontSize={14} fontWeight={800} style={{ fill: color, fontFamily: "var(--mono)" }}>
        {on ? 1 : 0}
      </text>
    </g>
  );
}

/** A padlock that opens its shackle when a latch lets its input through. */
export function Padlock({ at, open, scale = 1 }: { at: Point; open: boolean; scale?: number }) {
  return (
    <g transform={`translate(${at.x} ${at.y}) scale(${scale})`}>
      <g style={{ color: open ? "var(--accent)" : "var(--warn)", transition: "color .3s" }}>
        <motion.path
          d="M-5 -1 V-6 A5 5 0 0 1 5 -6 V-1"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.6}
          strokeLinecap="round"
          initial={false}
          animate={{ y: open ? -5 : 0 }}
          transition={{ type: "spring", stiffness: 500, damping: 24 }}
        />
        <rect x={-8} y={-1} width={16} height={12} rx={3} fill="currentColor" />
      </g>
    </g>
  );
}

/** A dot that runs along a polyline at constant speed, once or forever. */
export function Pulse({
  route,
  seconds,
  delay = 0,
  forever = false,
  on,
}: {
  route: readonly Point[];
  seconds: number;
  delay?: number;
  forever?: boolean;
  on: boolean;
}) {
  const reduce = useReducedMotion();
  if (reduce) return null;
  const lengths = route.slice(1).map((p, i) => Math.hypot(p.x - route[i]!.x, p.y - route[i]!.y));
  const total = lengths.reduce((a, b) => a + b, 0) || 1;
  const times = [0];
  for (const l of lengths) times.push(times[times.length - 1]! + l / total);
  const move = { duration: seconds, times, ease: "linear", delay, repeat: forever ? Infinity : 0 } as const;
  return (
    <g style={{ color: on ? "var(--accent)" : "var(--muted)" }}>
      <motion.g
        initial={{ x: route[0]!.x, y: route[0]!.y, opacity: 0 }}
        animate={{ x: route.map((p) => p.x), y: route.map((p) => p.y), opacity: forever ? 1 : [0, 1, 1, 0] }}
        transition={{ x: move, y: move, opacity: forever ? { delay } : { duration: seconds + 0.15, delay, times: [0, 0.05, 0.85, 1] } }}
        style={{ pointerEvents: "none" }}
      >
        <circle r={7} fill="currentColor" style={{ filter: "drop-shadow(0 0 5px currentColor)" }} />
      </motion.g>
    </g>
  );
}
