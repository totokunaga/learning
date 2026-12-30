import { useState } from "react";
import { T, type Bi } from "../../../i18n";
import { MatrixGrid, Plot, Readout, Slider, Stats, toneColor } from "../../../components/viz";
import { EXAMPLE, START, WEIGHT_IDS, lossWith, run, step } from "./tiny";
import { num } from "../shared/GradientTag";
import { WEIGHT_NAMES } from "./words";

const REACH = 0.6;
const RATE = 0.01;
const signed = (v: number) => (v > 0 ? `+${num(v)}` : num(v));

export function Nudge() {
  const [w, setW] = useState(START);
  const [steps, setSteps] = useState(0);
  const [pick, setPick] = useState(3);
  const [nudge, setNudge] = useState(-0.2);
  const id = WEIGHT_IDS[pick]!;
  const now = run(w, EXAMPLE);
  const loss = now.value.loss;
  const slope = now.grad[id];
  const predicted = slope * nudge;
  const real = lossWith(w, EXAMPLE, id, w[id] + nudge) - loss;
  const close = Math.abs(predicted - real) < 0.05;
  const gain: Bi = close
    ? { en: "The two almost agree.", ja: "2つの値はほとんど同じです。" }
    : {
        en: "They drift apart, because the loss is a curve and the gradient is only its slope at one point.",
        ja: "2つの値はずれています。損失は曲線なのに、勾配はその1点での傾きにすぎないからです。",
      };

  return (
    <div>
      <p className="dl-cap">
        <T en="Gradient of the loss for each weight. Pick one." ja="それぞれの重みについての損失の勾配。1つ選びましょう。" />
      </p>
      <MatrixGrid
        data={[WEIGHT_IDS.map((k) => now.grad[k])]}
        cols={WEIGHT_IDS.map((k) => WEIGHT_NAMES[k])}
        label={{ en: "Gradient of each weight", ja: "それぞれの重みの勾配" }}
        max={6}
        kind="div"
        format={num}
        active={(_, c) => c === pick}
        onCell={(_, c) => setPick(c)}
      />
      <Plot
        x={[-REACH, REACH]}
        y={[0, 6]}
        height={280}
        maxWidth={620}
        xLabel={{ en: "Change in this weight", ja: "この重みの変化" }}
        yLabel={{ en: "Loss", ja: "損失" }}
        label={{ en: "The real loss as one weight changes, and the straight line the gradient predicts", ja: "1つの重みを変えたときの実際の損失と、勾配が予測する直線" }}
        series={[
          { id: "real", tone: 1, name: { en: "Real loss", ja: "実際の損失" }, y: (d) => lossWith(w, EXAMPLE, id, w[id] + d) },
          { id: "guess", tone: 2, dashed: true, name: { en: "What the gradient predicts", ja: "勾配による予測" }, y: (d) => loss + slope * d },
        ]}
      >
        {(f) => (
          <g clipPath={f.clip}>
            <line x1={f.x(nudge)} x2={f.x(nudge)} y1={f.y(loss + predicted)} y2={f.y(loss + real)} style={{ stroke: "var(--text)" }} strokeWidth={2} />
            <circle cx={f.x(0)} cy={f.y(loss)} r={5} style={{ fill: "var(--text)" }} />
            <circle cx={f.x(nudge)} cy={f.y(loss + real)} r={7} style={{ fill: toneColor(1), stroke: "var(--panel)" }} strokeWidth={2} />
            <rect x={f.x(nudge) - 6} y={f.y(loss + predicted) - 6} width={12} height={12} style={{ fill: toneColor(2), stroke: "var(--panel)" }} strokeWidth={2} />
          </g>
        )}
      </Plot>
      <div className="controls">
        <Slider label={{ en: "Nudge", ja: "重みをずらす量" }} min={-REACH} max={REACH} step={0.05} value={nudge} onChange={setNudge} format={signed} />
        <button
          type="button"
          className="btn primary"
          onClick={() => {
            setW(step(w, EXAMPLE, RATE));
            setSteps(steps + 1);
          }}
        >
          <T en="Move all 6 weights downhill" ja="6つの重みをすべて下り坂へ動かす" />
        </button>
        <button
          type="button"
          className="btn"
          disabled={steps === 0}
          onClick={() => {
            setW(START);
            setSteps(0);
          }}
        >
          <T en="Reset" ja="元に戻す" />
        </button>
      </div>
      <Stats
        items={[
          { name: { en: "Predicted change", ja: "予測した変化" }, value: signed(predicted) },
          { name: { en: "Real change", ja: "実際の変化" }, value: signed(real) },
          { name: { en: "Loss now", ja: "現在の損失" }, value: num(loss) },
          { name: { en: "Steps taken", ja: "動かした回数" }, value: steps },
        ]}
      />
      <Readout>
        <T
          en={`This weight's gradient is ${num(slope)}. For a nudge of ${signed(nudge)} it predicts ${num(slope)} × ${num(nudge)} = ${num(predicted)}, and the loss really changes by ${num(real)}. ${gain.en}`}
          ja={`この重みの勾配は${num(slope)}です。${signed(nudge)}ずらしたときの予測は ${num(slope)} × ${num(nudge)} = ${num(predicted)} で、損失は実際には${num(real)}変わります。${gain.ja}`}
        />
      </Readout>
    </div>
  );
}
