import { useState } from "react";
import { motion } from "motion/react";
import { T, useT, type Bi } from "../../../i18n";
import { Canvas, Legend, Readout, Slider, toneColor } from "../../../components/viz";
import { EXAMPLE, FRESH, NEEDS, ORDER, START, run, visit, type Example, type Unit, type WeightId } from "./tiny";
import { GradientTag, num } from "../shared/GradientTag";
import { NAME, explain } from "./words";

type NodeId = Unit | "x1" | "x2" | "target";
type Edge = { from: NodeId; to: Unit; weight?: WeightId; at: number };
/** `at` is where the label sits along the line, from 0 to 1. Crossing lines keep theirs apart. */
const EDGES: readonly Edge[] = [
  { from: "x1", to: "h1", weight: "x1h1", at: 0.56 },
  { from: "x2", to: "h1", weight: "x2h1", at: 0.27 },
  { from: "x1", to: "h2", weight: "x1h2", at: 0.27 },
  { from: "x2", to: "h2", weight: "x2h2", at: 0.56 },
  { from: "h1", to: "y", weight: "h1y", at: 0.5 },
  { from: "h2", to: "y", weight: "h2y", at: 0.5 },
  { from: "y", to: "loss", at: 0.5 },
  { from: "target", to: "loss", at: 0.5 },
];
const CAPTION: Readonly<Record<NodeId, Bi>> = {
  x1: { en: "x₁", ja: "x₁" },
  x2: { en: "x₂", ja: "x₂" },
  h1: { en: "h₁", ja: "h₁" },
  h2: { en: "h₂", ja: "h₂" },
  y: { en: "ŷ", ja: "ŷ" },
  loss: { en: "loss L", ja: "損失 L" },
  target: { en: "target", ja: "目標" },
};
const H = 340;
const R = 23;

export function RunNetwork() {
  const t = useT();
  const [e, setE] = useState<Example>(EXAMPLE);
  const [p, setP] = useState(FRESH);
  const w = START;
  const r = run(w, e);
  const back = p.pass === "backward";
  const finished = back && p.done.length === ORDER.backward.length;
  const known = (id: NodeId) => id === "x1" || id === "x2" || id === "target" || back || p.done.includes(id);
  const hasGrad = (u: Unit) => back && p.done.includes(u);
  const next = ORDER[p.pass].find((u) => !p.done.includes(u));
  const ready = (id: NodeId) => id in NAME && !p.done.includes(id as Unit) && NEEDS[p.pass][id as Unit].every((n) => p.done.includes(n));
  const valueOf = (id: NodeId) => (id === "x1" || id === "x2" || id === "target" ? e[id] : r.value[id]);
  const moved = p.last && !p.last.missing.length && p.done.length + (back ? 4 : 0) > 0 ? p.last : null;

  return (
    <div>
      <Canvas
        height={H}
        maxWidth={720}
        label={{
          en: "A network with two inputs, two hidden neurons, one output, and a loss. Click a neuron to compute it",
          ja: "入力2つ、隠れニューロン2個、出力1つ、損失からなるネットワーク。ニューロンをクリックすると計算する",
        }}
      >
        {({ w: width }) => {
          const col = (k: number) => 28 + k * (width - 62);
          const pos: Readonly<Record<NodeId, readonly [number, number]>> = {
            x1: [col(0), 80],
            x2: [col(0), 250],
            h1: [col(0.4), 80],
            h2: [col(0.4), 250],
            y: [col(0.73), 165],
            loss: [col(1), 165],
            target: [col(1), 285],
          };
          return (
            <>
              {EDGES.map((g) => {
                const [[x1, y1], [x2, y2]] = [pos[g.from], pos[g.to]];
                const lit = known(g.from) && known(g.to);
                const grad = g.weight ? hasGrad(g.to) : g.from !== "target" && hasGrad(g.to);
                const [lx, ly] = [x1 + (x2 - x1) * g.at, y1 + (y2 - y1) * g.at];
                return (
                  <g key={`${g.from}${g.to}`}>
                    <line x1={x1} y1={y1} x2={x2} y2={y2} style={{ stroke: lit ? toneColor(1) : "var(--line)" }} strokeWidth={lit ? 3 : 2} />
                    {grad && <line x1={x1} y1={y1 + 5} x2={x2} y2={y2 + 5} style={{ stroke: toneColor(2) }} strokeWidth={2.5} strokeDasharray="6 4" />}
                    {g.weight && (
                      <>
                        <rect x={lx - 23} y={ly - 13} width={46} height={20} rx={6} style={{ fill: "var(--panel)", stroke: "var(--line)" }} />
                        <text x={lx} y={ly + 2} textAnchor="middle">
                          ×{num(w[g.weight])}
                        </text>
                        {grad && <GradientTag x={lx} y={ly + 20} v={r.grad[g.weight]} />}
                      </>
                    )}
                  </g>
                );
              })}
              {moved &&
                EDGES.filter((g) => (moved.pass === "forward" ? g.to === moved.unit : g.from === moved.unit)).map((g) => {
                  const [a, b] = moved.pass === "forward" ? [pos[g.from], pos[g.to]] : [pos[g.to], pos[g.from]];
                  return (
                    <g key={`${p.pass}${p.done.length}${g.from}${g.to}`} style={{ fill: toneColor(moved.pass === "forward" ? 1 : 2), stroke: "var(--text)" }}>
                      <motion.circle
                        r={7}
                        initial={{ cx: a[0], cy: a[1], opacity: 1 }}
                        animate={{ cx: b[0], cy: b[1], opacity: 0 }}
                        transition={{ duration: 0.8, opacity: { delay: 0.7, duration: 0.1 } }}
                      />
                    </g>
                  );
                })}
              {(Object.keys(pos) as NodeId[]).map((id) => {
                const [x, y] = pos[id];
                const unit = id in NAME ? (id as Unit) : null;
                const act = unit ? () => setP(visit(p, unit)) : undefined;
                return (
                  <g
                    key={id}
                    role={unit ? "button" : undefined}
                    tabIndex={unit ? 0 : undefined}
                    aria-label={unit ? t(CAPTION[id]) : undefined}
                    className={unit ? "bp-unit" : undefined}
                    onClick={act}
                    onKeyDown={act && ((k) => (k.key === "Enter" || k.key === " ") && (k.preventDefault(), act()))}
                  >
                    {ready(id) && (
                      <g style={{ stroke: toneColor(back ? 2 : 1) }} fill="none">
                        <motion.circle cx={x} cy={y} r={R + 6} strokeWidth={2.5} animate={{ opacity: [1, 0.25, 1] }} transition={{ duration: 1.6, repeat: Infinity }} />
                      </g>
                    )}
                    <circle
                      cx={x}
                      cy={y}
                      r={R}
                      style={{ fill: known(id) ? "var(--panel-2)" : "var(--bg)", stroke: known(id) ? "var(--text)" : "var(--muted)" }}
                      strokeWidth={1.5}
                      strokeDasharray={known(id) ? undefined : "4 3"}
                    />
                    <text x={x} y={y + 5} textAnchor="middle" fontWeight={700}>
                      {known(id) ? num(valueOf(id)) : "?"}
                    </text>
                    <text x={x} y={id === "x2" || id === "target" ? y + R + 17 : y - R - 10} textAnchor="middle" className="viz-tick">
                      {t(CAPTION[id])}
                    </text>
                    {unit && hasGrad(unit) && <GradientTag x={x} y={y + R + 13} v={r.grad[unit]} />}
                  </g>
                );
              })}
            </>
          );
        }}
      </Canvas>
      <Legend
        items={[
          { tone: 1, name: { en: "Values, going forward", ja: "前へ進む値" } },
          { tone: 2, dashed: true, name: { en: "Gradients, going backward", ja: "後ろへ戻る勾配" } },
        ]}
      />
      <Readout>{t(explain(p, r, w, e))}</Readout>
      <div className="controls">
        <button type="button" className="btn primary" disabled={!next} onClick={() => next && setP(visit(p, next))}>
          {finished ? <T en="Done" ja="完了" /> : <T en="Do the next one for me" ja="次の1つを計算してもらう" />}
        </button>
        <button type="button" className="btn" disabled={!p.last} onClick={() => setP(FRESH)}>
          <T en="Start over" ja="最初から" />
        </button>
      </div>
      <div className="controls">
        <Slider label={{ en: "Input x₁", ja: "入力 x₁" }} min={-3} max={3} step={0.5} value={e.x1} onChange={(x1) => setE({ ...e, x1 })} />
        <Slider label={{ en: "Input x₂", ja: "入力 x₂" }} min={-3} max={3} step={0.5} value={e.x2} onChange={(x2) => setE({ ...e, x2 })} />
        <Slider label={{ en: "Target", ja: "目標" }} min={-3} max={3} step={0.5} value={e.target} onChange={(target) => setE({ ...e, target })} />
      </div>
    </div>
  );
}
