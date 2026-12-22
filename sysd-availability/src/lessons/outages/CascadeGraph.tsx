import { useEffect, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { useT, type Bi } from "../../i18n";
import { downAt, type Graph } from "./cascade";
import "../Outages.css";

/** Seconds between one wave of failures and the next. */
export const WAVE_S = 0.45;

export type GraphNode<Id extends string> = {
  readonly id: Id;
  readonly x: number;
  readonly y: number;
  readonly icon: string;
  /** A node with a label is a box. A node without one is a face. */
  readonly label?: Bi;
  readonly w?: number;
  readonly h?: number;
  /** The goal the student watches, such as "the website". It cannot be broken by clicking. */
  readonly target?: boolean;
  /** A service that many others use, drawn in a different color. */
  readonly shared?: boolean;
  /** Lines to this node are not drawn, because the backdrop shows the link another way. */
  readonly silent?: boolean;
};

/** True when the viewport is phone-sized, so a graph can switch to its tall layout. */
export function useNarrow(query = "(max-width: 620px)") {
  const [narrow, setNarrow] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const m = window.matchMedia(query);
    const update = () => setNarrow(m.matches);
    m.addEventListener("change", update);
    return () => m.removeEventListener("change", update);
  }, [query]);
  return narrow;
}

const delay = (wave: number | undefined) => ({ "--d": `${(wave ?? 0) * WAVE_S}s` }) as CSSProperties;

const STATE_TEXT: Record<"up" | "broken" | "down", Bi> = {
  up: { en: "working", ja: "稼働中" },
  broken: { en: "broken", ja: "故障中" },
  down: { en: "down because something it needs is down", ja: "必要な部品が止まったため停止中" },
};

/**
 * Draws parts and the parts they need. Clicking a part breaks or fixes it, and the failure
 * spreads one wave at a time to everything that needed it.
 */
export function CascadeGraph<Id extends string>({
  graph,
  nodes,
  width,
  height,
  broken,
  onToggle,
  label,
  backdrop,
}: {
  graph: Graph<Id>;
  nodes: readonly GraphNode<Id>[];
  width: number;
  height: number;
  broken: ReadonlySet<Id>;
  onToggle: (id: Id) => void;
  label: Bi;
  /** Drawn behind everything else, such as the outline of a building. */
  backdrop?: ReactNode;
}) {
  const t = useT();
  const reduce = useReducedMotion();
  const down = downAt(graph, broken);
  const at = new Map(nodes.map((n) => [n.id, n]));
  const edges = nodes.flatMap((n) =>
    graph[n.id].flatMap((group) => group.map((need) => [n, at.get(need)!] as const).filter(([, to]) => !to.silent)),
  );

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="cg" role="group" aria-label={t(label)}>
      {backdrop}
      {edges.map(([from, to]) => {
        const wave = down.get(to.id);
        return (
          <line
            key={`${from.id}>${to.id}`}
            x1={from.x}
            y1={from.y}
            x2={to.x}
            y2={to.y}
            className={wave === undefined ? "cg-edge" : "cg-edge cut"}
            style={delay(wave)}
          />
        );
      })}
      {!reduce &&
        edges.map(([from, to]) => {
          const wave = down.get(to.id);
          if (wave === undefined) return null;
          return (
            <motion.circle
              key={`${from.id}>${to.id}`}
              className="cg-spark"
              r={5}
              initial={{ cx: to.x, cy: to.y, opacity: 0 }}
              animate={{ cx: from.x, cy: from.y, opacity: [0, 1, 1, 0] }}
              transition={{ delay: wave * WAVE_S, duration: WAVE_S, ease: "easeIn" }}
            />
          );
        })}
      {nodes.map((n) => {
        const wave = down.get(n.id);
        const state = broken.has(n.id) ? "broken" : wave === undefined ? "up" : "down";
        if (!n.label)
          return (
            <g key={n.id} className={`cg-face ${state}`} style={delay(wave)} transform={`translate(${n.x} ${n.y})`}>
              <text className="cg-face-happy" textAnchor="middle" dominantBaseline="central" fontSize={24}>
                🙂
              </text>
              <text className="cg-face-sad" textAnchor="middle" dominantBaseline="central" fontSize={24}>
                😣
              </text>
            </g>
          );
        const w = n.w ?? 104;
        const h = n.h ?? 56;
        const name = t(n.label);
        const toggle = () => onToggle(n.id);
        const onKey = (e: KeyboardEvent) => {
          if (e.key !== "Enter" && e.key !== " ") return;
          e.preventDefault();
          toggle();
        };
        return (
          <g
            key={n.id}
            className={`cg-node ${state}${n.target ? " target" : ""}${n.shared ? " shared" : ""}`}
            style={delay(wave)}
            transform={`translate(${n.x} ${n.y})`}
            {...(n.target
              ? { role: "img", "aria-label": `${name}: ${t(STATE_TEXT[state])}` }
              : {
                  role: "button",
                  tabIndex: 0,
                  "aria-pressed": state === "broken",
                  "aria-label": `${name}: ${t(STATE_TEXT[state])}`,
                  onClick: toggle,
                  onKeyDown: onKey,
                })}
          >
            {state === "broken" && !reduce && (
              <motion.rect
                className="cg-glow"
                x={-w / 2 - 5}
                y={-h / 2 - 5}
                width={w + 10}
                height={h + 10}
                rx={14}
                animate={{ opacity: [0.9, 0.15, 0.9] }}
                transition={{ duration: 1.4, repeat: Infinity }}
              />
            )}
            <rect className="cg-box" x={-w / 2} y={-h / 2} width={w} height={h} rx={10} />
            <text className="cg-icon" y={-h / 2 + 19} textAnchor="middle" dominantBaseline="central" fontSize={18}>
              {state === "broken" ? "💥" : n.icon}
            </text>
            <text className="cg-label" y={h / 2 - 15} textAnchor="middle" dominantBaseline="central" fontSize={13}>
              {name}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
