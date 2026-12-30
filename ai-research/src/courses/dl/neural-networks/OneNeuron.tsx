import { useState } from "react";
import { motion } from "motion/react";
import { linspace, sigmoid } from "../../../lib/math";
import { T, useT, type Bi } from "../../../i18n";
import { Canvas, Choice, Plot, Readout, Slider, plain, plural, toneColor } from "../../../components/viz";
import { ClassKey, Example, Heat, ZeroLine } from "../shared/Heat";
import { CORNERS, RULES, correct, fire, total, type Neuron, type RuleId, type V2 } from "./neuron";

const RULE_NAMES: Readonly<Record<RuleId, Bi>> = {
  and: { en: "AND: both on", ja: "AND（両方オン）" },
  or: { en: "OR: at least one on", ja: "OR（少なくとも片方がオン）" },
  xor: { en: "XOR: exactly one on", ja: "XOR（片方だけオン）" },
};
type CornerId = "0" | "1" | "2" | "3";
const CORNER_NAMES: Readonly<Record<CornerId, Bi>> = {
  0: { en: "(0, 0)", ja: "(0, 0)" },
  1: { en: "(0, 1)", ja: "(0, 1)" },
  2: { en: "(1, 0)", ja: "(1, 0)" },
  3: { en: "(1, 1)", ja: "(1, 1)" },
};
const CURVE = linspace(-6, 6, 25);

/** The neuron itself. A thicker line is a larger weight. Orange pushes toward yes and blue toward no. */
function Wiring({ n, x }: { n: Neuron; x: V2 }) {
  const t = useT();
  const s = total(n, x);
  const y = sigmoid(s);
  return (
    <Canvas
      height={230}
      maxWidth={440}
      label={{ en: "Two inputs flow through weighted lines into a sum, then through a curve", ja: "2つの入力が、重みのついた線を通って足し合わされ、曲線を通る" }}
    >
      {({ w }) => {
        const [xIn, xSum, xCurve] = [24, w * 0.46, w * 0.76];
        const mid = 122;
        const rows = [
          { y: 72, v: x[0], weight: n.w1, name: "x₁" },
          { y: 172, v: x[1], weight: n.w2, name: "x₂" },
        ];
        const lineTone = (v: number) => toneColor(v < 0 ? 1 : 2);
        const box = 34;
        const at = (v: number, p: number) => [xCurve + (Math.max(-6, Math.min(6, v)) / 6) * box, mid + box - p * box * 2] as const;
        return (
          <>
            {rows.map((r) => (
              <g key={r.name}>
                <line
                  x1={xIn}
                  y1={r.y}
                  x2={xSum}
                  y2={mid}
                  style={{ stroke: lineTone(r.weight) }}
                  strokeWidth={0.8 + Math.abs(r.weight) * 2}
                  strokeDasharray={r.weight < 0 ? "7 4" : undefined}
                />
                <g style={{ fill: "var(--text)" }}>
                  <motion.circle
                    key={`${r.v}${r.weight}`}
                    r={r.v ? 5 : 0}
                    initial={{ cx: xIn, cy: r.y }}
                    animate={{ cx: xSum, cy: mid }}
                    transition={{ duration: 0.7, ease: "easeIn" }}
                  />
                </g>
                <circle cx={xIn} cy={r.y} r={20} style={{ fill: r.v ? "var(--accent)" : "var(--panel-2)", stroke: "var(--muted)" }} />
                <text x={xIn} y={r.y + 5} textAnchor="middle" fontWeight={700} style={{ fill: r.v ? "var(--on-accent)" : "var(--text)" }}>
                  {r.v}
                </text>
                <text x={xIn} y={r.y === 72 ? r.y - 27 : r.y + 38} textAnchor="middle" className="viz-tick">
                  {r.name}
                </text>
                <text x={(xIn + xSum) / 2 + 4} y={r.y === 72 ? 76 : 180} textAnchor="middle">
                  × {plain(r.weight)}
                </text>
              </g>
            ))}
            <line
              x1={xSum}
              y1={38}
              x2={xSum}
              y2={mid}
              style={{ stroke: lineTone(n.b) }}
              strokeWidth={0.8 + Math.abs(n.b) * 1.2}
              strokeDasharray={n.b < 0 ? "7 4" : undefined}
            />
            <text x={xSum} y={26} textAnchor="middle">
              {t({ en: "bias", ja: "バイアス" })} {plain(n.b)}
            </text>
            <line x1={xSum} y1={mid} x2={w - 24} y2={mid} style={{ stroke: "var(--muted)" }} strokeWidth={2} />
            <circle cx={xSum} cy={mid} r={26} style={{ fill: "var(--panel-2)", stroke: "var(--muted)" }} />
            <text x={xSum} y={mid + 5} textAnchor="middle" fontWeight={700}>
              {plain(s)}
            </text>
            <text x={xSum} y={mid + 44} textAnchor="middle" className="viz-tick">
              {t({ en: "sum", ja: "合計" })}
            </text>
            <rect x={xCurve - box - 5} y={mid - box - 5} width={box * 2 + 10} height={box * 2 + 10} rx={8} style={{ fill: "var(--panel-2)", stroke: "var(--muted)" }} />
            <path
              d={CURVE.map(
                (v, i) =>
                  `${i ? "L" : "M"}${at(v, sigmoid(v))
                    .map((p) => p.toFixed(1))
                    .join(" ")}`,
              ).join("")}
              className="viz-line"
              style={{ stroke: "var(--text)" }}
            />
            <g style={{ fill: "var(--accent)" }}>
              <motion.circle r={6} initial={false} animate={{ cx: at(s, y)[0], cy: at(s, y)[1] }} transition={{ type: "spring", stiffness: 160, damping: 20 }} />
            </g>
            <text x={xCurve} y={mid + 58} textAnchor="middle" className="viz-tick">
              {t({ en: "curve", ja: "曲線" })}
            </text>
            <text x={w - 4} y={mid - 10} textAnchor="end" fontWeight={700}>
              {y.toFixed(2)}
            </text>
          </>
        );
      }}
    </Canvas>
  );
}

export function OneNeuron() {
  const [rule, setRule] = useState<RuleId>("and");
  const [corner, setCorner] = useState<CornerId>("3");
  const [n, setN] = useState<Neuron>({ w1: 1, w2: -1, b: 0 });
  const x = CORNERS[Number(corner)]!;
  const ok = correct(n, rule);
  const right = ok.filter(Boolean).length;
  const s = total(n, x);
  const y = fire(n, x);

  return (
    <div>
      <Choice label={{ en: "Rule to learn", ja: "覚えさせたい規則" }} options={RULE_NAMES} value={rule} onChange={setRule} />
      <div className="dl-two">
        <div>
          <Plot
            x={[-0.5, 1.5]}
            y={[-0.5, 1.5]}
            height={300}
            maxWidth={360}
            xLabel={{ en: "Input 1", ja: "入力1" }}
            yLabel={{ en: "Input 2", ja: "入力2" }}
            label={{ en: "The input plane, shaded by the neuron's answer, with the four inputs", ja: "ニューロンの答えで色分けした入力の平面と、4つの入力" }}
          >
            {(f) => (
              <>
                <Heat frame={f} answer={(a, b) => fire(n, [a, b])} />
                <g clipPath={f.clip} style={{ stroke: "var(--accent)" }} strokeWidth={3}>
                  <ZeroLine frame={f} a={n.w1} b={n.w2} c={n.b} />
                </g>
                {CORNERS.map((c, i) => (
                  <g key={i}>
                    {String(i) === corner && <circle cx={f.x(c[0])} cy={f.y(c[1])} r={17} fill="none" style={{ stroke: "var(--text)" }} strokeWidth={2} />}
                    <Example at={[f.x(c[0]), f.y(c[1])]} label={RULES[rule][i]!} size={10} />
                    <text x={f.x(c[0])} y={f.y(c[1]) + 32} textAnchor="middle" fontWeight={700}>
                      {ok[i] ? "✓" : "✗"}
                    </text>
                  </g>
                ))}
              </>
            )}
          </Plot>
          <ClassKey yes={{ en: "Should be yes", ja: "「はい」が正解" }} no={{ en: "Should be no", ja: "「いいえ」が正解" }} />
        </div>
        <div>
          <Wiring n={n} x={x} />
          <Choice label={{ en: "Send in", ja: "入れる値" }} options={CORNER_NAMES} value={corner} onChange={setCorner} />
        </div>
      </div>
      <div className="controls">
        <Slider label={{ en: "Weight for input 1", ja: "入力1の重み" }} min={-4} max={4} step={0.5} value={n.w1} onChange={(w1) => setN({ ...n, w1 })} />
        <Slider label={{ en: "Weight for input 2", ja: "入力2の重み" }} min={-4} max={4} step={0.5} value={n.w2} onChange={(w2) => setN({ ...n, w2 })} />
        <Slider label={{ en: "Bias", ja: "バイアス" }} min={-6} max={6} step={0.5} value={n.b} onChange={(b) => setN({ ...n, b })} />
      </div>
      <Readout>
        <T
          en={`Input (${x.join(", ")}) gives the sum ${plain(s)}, and the curve turns it into ${y.toFixed(2)}. ${Math.abs(s) < 1e-9 ? "That is exactly on the line, so the neuron cannot decide." : y > 0.5 ? "The neuron says yes." : "The neuron says no."} `}
          ja={`入力 (${x.join(", ")}) の合計は${plain(s)}で、曲線を通すと${y.toFixed(2)}になります。${Math.abs(s) < 1e-9 ? "ちょうど境界線の上なので、ニューロンは決められません。" : y > 0.5 ? "ニューロンの答えは「はい」です。" : "ニューロンの答えは「いいえ」です。"}`}
        />
        <b>
          <T en={`${right} of 4 inputs ${plural(right, "is", "are")} right.`} ja={`4つの入力のうち、正解は${right}つです。`} />
        </b>{" "}
        {right === 4 && <T en="One line was enough for this rule." ja="この規則なら、1本の線で分けられました。" />}
        {right === 3 && rule === "xor" && <T en="For XOR, 3 is the most that one line can do." ja="XORでは、1本の線で正解できるのは3つまでです。" />}
      </Readout>
    </div>
  );
}
