import { motion, useReducedMotion } from "motion/react";
import { GATES, type GateKind } from "./logic";

export type Point = { x: number; y: number };
export type Box = { x: number; y: number; w: number; h: number };

const BUBBLE_R = 6;

type Shape = { body: "and" | "or" | "not"; bubble: boolean; xorCurve: boolean };

const SHAPES: Record<GateKind, Shape> = {
  NOT: { body: "not", bubble: true, xorCurve: false },
  AND: { body: "and", bubble: false, xorCurve: false },
  OR: { body: "or", bubble: false, xorCurve: false },
  NAND: { body: "and", bubble: true, xorCurve: false },
  XOR: { body: "or", bubble: false, xorCurve: true },
};

function bodyPath(body: Shape["body"], w: number, h: number): string {
  switch (body) {
    case "and":
      return `M0 0 H${w - h / 2} A${h / 2} ${h / 2} 0 0 1 ${w - h / 2} ${h} H0 Z`;
    case "or":
      return `M0 0 Q${w * 0.62} 0 ${w} ${h / 2} Q${w * 0.62} ${h} 0 ${h} Q${w * 0.28} ${h / 2} 0 0 Z`;
    case "not":
      return `M0 0 L${w * 0.75} ${h / 2} L0 ${h} Z`;
  }
}

function bodyTip(body: Shape["body"], w: number): number {
  return body === "not" ? w * 0.75 : w;
}

/** Returns the points where wires attach. Input points are just inside the body, which is drawn on top of them. */
export function gatePorts(kind: GateKind, { x, y, w, h }: Box): { inputs: Point[]; output: Point } {
  const shape = SHAPES[kind];
  const inX = x + w * 0.3;
  const inputs =
    GATES[kind].arity === 1
      ? [{ x: inX, y: y + h / 2 }]
      : [
          { x: inX, y: y + h * 0.28 },
          { x: inX, y: y + h * 0.72 },
        ];
  const tip = x + bodyTip(shape.body, w) + (shape.bubble ? BUBBLE_R * 2 : 0);
  return { inputs, output: { x: tip, y: y + h / 2 } };
}

export function GateSymbol({ kind, box, on }: { kind: GateKind; box: Box; on: boolean }) {
  const { w, h } = box;
  const shape = SHAPES[kind];
  const stroke = on ? "var(--accent)" : "var(--accent-2)";
  const strokeStyle = { stroke, transition: "stroke .3s" };
  return (
    <g transform={`translate(${box.x} ${box.y})`}>
      {shape.xorCurve && (
        <path
          d={`M${-w * 0.12} 0 Q${w * 0.16} ${h / 2} ${-w * 0.12} ${h}`}
          fill="none"
          strokeWidth={3}
          style={strokeStyle}
        />
      )}
      <path d={bodyPath(shape.body, w, h)} strokeWidth={3} strokeLinejoin="round" style={{ ...strokeStyle, fill: "var(--panel-2)" }} />
      {shape.bubble && (
        <circle
          cx={bodyTip(shape.body, w) + BUBBLE_R}
          cy={h / 2}
          r={BUBBLE_R - 1}
          strokeWidth={3}
          style={{ ...strokeStyle, fill: "var(--panel-2)" }}
        />
      )}
      <text
        x={shape.body === "not" ? w * 0.27 : w * 0.45}
        y={h / 2 + 5}
        textAnchor="middle"
        fontSize={shape.body === "not" ? 11 : 14}
        fontWeight={700}
        style={{ fill: "var(--muted)", fontFamily: "var(--mono)" }}
      >
        {kind}
      </text>
    </g>
  );
}

export function Wire({ d, on, delay = 0, width = 5 }: { d: string; on: boolean; delay?: number; width?: number }) {
  const reduce = useReducedMotion();
  const common = { d, fill: "none", strokeWidth: width, strokeLinecap: "round", strokeLinejoin: "round" } as const;
  return (
    <g>
      <path {...common} style={{ stroke: "var(--off)" }} />
      <motion.path
        {...common}
        style={{ stroke: "var(--accent)", filter: "drop-shadow(0 0 4px var(--accent))" }}
        initial={false}
        animate={{ pathLength: on ? 1 : 0, opacity: on ? 1 : 0 }}
        transition={{ duration: reduce ? 0 : 0.3, delay: reduce ? 0 : delay, ease: "easeOut" }}
      />
    </g>
  );
}

export function Dot({ at, on }: { at: Point; on: boolean }) {
  return (
    <circle cx={at.x} cy={at.y} r={5} style={{ fill: on ? "var(--accent)" : "var(--off)", transition: "fill .3s" }} />
  );
}

export function Led({ at, on, label, r = 17 }: { at: Point; on: boolean; label?: string; r?: number }) {
  return (
    <g>
      <motion.g animate={{ scale: on ? [1, 1.18, 1] : 1 }} transition={{ duration: 0.35 }}>
        <circle
          cx={at.x}
          cy={at.y}
          r={r}
          strokeWidth={3}
          style={{
            fill: on ? "color-mix(in srgb, var(--accent) 30%, var(--panel))" : "var(--off)",
            stroke: on ? "var(--accent)" : "var(--line)",
            filter: on ? "drop-shadow(0 0 10px var(--accent))" : "none",
            transition: "fill .3s, stroke .3s, filter .3s",
          }}
        />
      </motion.g>
      <text
        x={at.x}
        y={at.y + 6}
        textAnchor="middle"
        fontSize={17}
        fontWeight={800}
        style={{ fill: on ? "var(--accent)" : "var(--muted)", fontFamily: "var(--mono)" }}
      >
        {on ? 1 : 0}
      </text>
      {label && (
        <text x={at.x} y={at.y - r - 8} textAnchor="middle" fontSize={12} fontWeight={700} style={{ fill: "var(--muted)" }}>
          {label}
        </text>
      )}
    </g>
  );
}
