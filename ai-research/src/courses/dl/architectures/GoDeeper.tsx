import { useRef, useState } from "react";
import { clamp } from "../../../lib/math";
import { T, type Bi } from "../../../i18n";
import { Canvas, Choice, Plot, Readout, Slider, toneColor, useTicker, type Tone } from "../../../components/viz";
import { STEPS, advance, begin, verdict, type Run } from "./deep";

type Kind = "plain" | "residual";
const KINDS: Readonly<Record<Kind, Bi>> = {
  plain: { en: "Off", ja: "なし" },
  residual: { en: "On", ja: "あり" },
};
const TONES: Readonly<Record<Kind, Tone>> = { plain: 1, residual: 2 };
const NAMES: Readonly<Record<Kind, Bi>> = {
  plain: { en: "Without residual connections", ja: "残差接続なし" },
  residual: { en: "With residual connections", ja: "残差接続あり" },
};
const PER_TICK = 10;
type Runs = Readonly<Record<Kind, Run>>;
const both = (depth: number, seed: number): Runs => ({ plain: begin(depth, false, seed), residual: begin(depth, true, seed) });

/** The layers in a row. A bar's height is the size of the gradient that its weights get, on a log scale. */
function Layers({ run, kind }: { run: Run; kind: Kind }) {
  const n = run.gradient.length;
  return (
    <Canvas height={150} label={{ en: "One bar per layer. A taller bar gets a larger gradient", ja: "棒1本が1つの層。高いほど大きな勾配が届いている" }}>
      {({ w }) => {
        const s = Math.max(0, Math.min((w - 20) / n, 60));
        const left = (w - s * n) / 2;
        const base = 142;
        return (
          <>
            <line x1={left - 8} x2={left + s * n + 8} y1={base} y2={base} className="viz-axis" />
            {run.gradient.map((g, i) => {
              const h = 2 + 88 * clamp((Math.log10(g + 1e-12) + 5) / 5, 0, 1);
              const [a, b] = [left + i * s, left + (i + 1) * s];
              return (
                <g key={i} style={{ fill: toneColor(TONES[kind]) }}>
                  <rect x={a + s * 0.15} width={s * 0.7} y={base - h} height={h} rx={Math.min(3, s * 0.2)} />
                  {kind === "residual" && (
                    <path d={`M${a} 44Q${(a + b) / 2} ${44 - Math.min(38, 12 + s)} ${b} 44`} fill="none" style={{ stroke: "var(--accent)" }} strokeWidth={2} />
                  )}
                </g>
              );
            })}
          </>
        );
      }}
    </Canvas>
  );
}

export function GoDeeper() {
  const [depth, setDepth] = useState(4);
  const [kind, setKind] = useState<Kind>("plain");
  const [on, setOn] = useState(false);
  const seed = useRef(1);
  const [runs, setRuns] = useState<Runs>(() => both(4, 1));
  const run = runs[kind];
  const done = run.step >= STEPS;
  const loss = run.history.at(-1)![1];
  const reset = (d: number) => {
    setOn(false);
    setDepth(d);
    setRuns(both(d, seed.current));
  };
  useTicker(on && !done, 60, () => setRuns({ ...runs, [kind]: advance(run, PER_TICK) }));

  return (
    <div>
      <Choice label={{ en: "Residual connections", ja: "残差接続" }} options={KINDS} value={kind} onChange={(k) => (setKind(k), setOn(false))} />
      <p className="dl-cap">
        <T en={`${depth} hidden layers, and the size of the gradient each one gets (log scale)`} ja={`${depth}個の隠れ層と、それぞれに届く勾配の大きさ（対数目盛り）`} />
      </p>
      <Layers run={run} kind={kind} />
      <Plot
        x={[0, STEPS]}
        y={[0, 1]}
        height={230}
        xLabel={{ en: "Training steps", ja: "学習のステップ数" }}
        yLabel={{ en: "Loss on the training points", ja: "学習データでの損失" }}
        label={{ en: "Loss while training, with and without residual connections", ja: "残差接続がある場合とない場合の、学習中の損失" }}
        series={(["plain", "residual"] as const).map((k) => ({ id: k, tone: TONES[k], name: NAMES[k], dashed: k === "residual", y: runs[k].history }))}
      />
      <div className="controls">
        <button type="button" className="btn primary" disabled={done} onClick={() => setOn(!on)}>
          {on && !done ? <T en="Pause" ja="一時停止" /> : <T en="Train" ja="学習する" />}
        </button>
        <button type="button" className="btn" onClick={() => (seed.current++, reset(depth))}>
          <T en="New random start" ja="別の乱数でやり直す" />
        </button>
        <Slider label={{ en: "Hidden layers", ja: "隠れ層の数" }} min={2} max={40} step={2} value={depth} onChange={reset} />
      </div>
      <Readout>
        {
          {
            untrained: (
              <T
                en="Not trained yet. A loss of about 0.69 is what you get by always answering 50%."
                ja="まだ学習していません。約0.69という損失は、いつも50%と答えたときの値です。"
              />
            ),
            learned: (
              <T
                en={`It learned the ring. The loss is ${loss.toFixed(3)} after ${run.step} steps.`}
                ja={`輪を学習できました。${run.step}ステップで、損失は${loss.toFixed(3)}です。`}
              />
            ),
            relapsed: (
              <T
                en={`The loss fell under 0.1, then jumped back up, and it is now ${loss.toFixed(2)}. The step size is fixed, so the curves can jump like this.`}
                ja={`損失はいったん0.1を下回りましたが、そのあと跳ね上がり、いまは${loss.toFixed(2)}です。ステップ幅が固定されているので、曲線はこのように跳ね上がることがあります。`}
              />
            ),
            stuck: (
              <T
                en={`It is stuck at a loss of ${loss.toFixed(2)}, even on the points it trained on. This is not overfitting. The network has more layers than it needs, but training cannot make use of them.`}
                ja={`学習に使った点でさえ、損失が${loss.toFixed(2)}のまま下がりません。これは過学習ではありません。層は十分すぎるほどあるのに、学習でそれを生かせていないのです。`}
              />
            ),
            unsettled: (
              <T
                en={`After ${STEPS} steps the loss is ${loss.toFixed(2)}, and it is still moving. It has not learned the ring.`}
                ja={`${STEPS}ステップたっても損失は${loss.toFixed(2)}で、まだ落ち着いていません。輪はまだ学習できていません。`}
              />
            ),
            training: <T en={`Training. The loss is ${loss.toFixed(2)} after ${run.step} steps.`} ja={`学習中です。${run.step}ステップで、損失は${loss.toFixed(2)}です。`} />,
          }[verdict(run)]
        }
      </Readout>
    </div>
  );
}
