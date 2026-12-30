import { useMemo, useState } from "react";
import { linspace } from "../../../lib/math";
import { T, type Bi } from "../../../i18n";
import { Bars, Choice, Plot, Readout, Slider, percent, toneColor } from "../../../components/viz";
import { Mark, MarkLegend } from "../shared/marks";
import { BENCHMARK, trainWithLeak, type ModelId } from "./leak";

const KIND = [
  { shape: "circle", tone: 1, name: { en: "Answer: blue", ja: "答えは青" } },
  { shape: "triangle", tone: 2, name: { en: "Answer: orange", ja: "答えはオレンジ" } },
] as const;

const MODELS: Readonly<Record<ModelId, Bi>> = {
  memorizer: { en: "Memorizer", ja: "丸暗記モデル" },
  line: { en: "Straight line", ja: "直線モデル" },
};

/** Wide enough to show all 100 benchmark questions. */
const WIDE = [-4.4, 3.6] as const;
const TALL = [-3.2, 3.2] as const;
const XS = linspace(...WIDE, 73);
const YS = linspace(...TALL, 57);

const outcomes = new Map<number, ReturnType<typeof trainWithLeak>>();
const outcomeOf = (leaked: number) => {
  const known = outcomes.get(leaked) ?? trainWithLeak(leaked);
  outcomes.set(leaked, known);
  return known;
};

export function Leaked() {
  const [leaked, setLeaked] = useState(0);
  const [shown, setShown] = useState<ModelId>("memorizer");
  const outcome = outcomeOf(leaked);
  const { rule } = outcome[shown];
  const areas = useMemo(() => {
    const [dx, dy] = [XS[1]! - XS[0]!, YS[1]! - YS[0]!];
    return XS.slice(0, -1).flatMap((x) => YS.slice(0, -1).map((y) => ({ x, y, answer: rule([x + dx / 2, y + dy / 2]) })));
  }, [rule]);
  const misses = BENCHMARK.filter((q) => rule(q.at) !== q.answer).length;
  const ahead = outcome.memorizer.benchmark > outcome.line.benchmark;

  return (
    <div>
      <div className="controls ev-slider">
        <Slider label={{ en: "Benchmark questions that leaked into training", ja: "学習データに漏れたベンチマークの問題" }} min={0} max={100} step={10} value={leaked} format={(v) => `${v} / 100`} onChange={setLeaked} />
      </div>
      <div className="ev-leak">
        <div>
          <Choice label={{ en: "Look inside", ja: "中身を見る" }} options={MODELS} value={shown} onChange={setShown} />
          <Plot
            x={WIDE}
            y={TALL}
            height={350}
            maxWidth={520}
            xLabel={{ en: "Feature 1", ja: "特徴量1" }}
            yLabel={{ en: "Feature 2", ja: "特徴量2" }}
            label={{ en: "The answer the model gives everywhere, and the 100 benchmark questions", ja: "モデルが各場所で出す答えと、ベンチマークの100問" }}
          >
            {(f) => (
              <g pointerEvents="none" clipPath={f.clip}>
                {([0, 1] as const).map((answer) => (
                  <path
                    key={answer}
                    shapeRendering="crispEdges"
                    d={areas.filter((a) => a.answer === answer).map((a) => `M${f.x(a.x).toFixed(1)} ${f.y(a.y).toFixed(1)}H${f.x(a.x + XS[1]! - XS[0]!).toFixed(1)}V${f.y(a.y + YS[1]! - YS[0]!).toFixed(1)}H${f.x(a.x).toFixed(1)}Z`).join("")}
                    style={{ fill: toneColor(KIND[answer].tone), fillOpacity: 0.22 }}
                  />
                ))}
                {BENCHMARK.map((q, i) => {
                  const look = KIND[q.answer];
                  const [x, y] = [f.x(q.at[0]), f.y(q.at[1])];
                  return (
                    <g key={i}>
                      {i < leaked && <rect x={x - 8} y={y - 8} width={16} height={16} rx={3} fill="none" style={{ stroke: "var(--text)" }} strokeWidth={1.5} />}
                      <Mark x={x} y={y} shape={look.shape} tone={look.tone} r={4.5} hollow={rule(q.at) !== q.answer} />
                    </g>
                  );
                })}
              </g>
            )}
          </Plot>
          <MarkLegend items={[...KIND, { shape: "circle", tone: 1, hollow: true, name: { en: "Hollow: answered wrong", ja: "中抜きの印：不正解" } }]} />
          <p className="ev-note">
            <span className="ev-box" aria-hidden />
            <T en="In a box: this question leaked" ja="枠つき：漏れた問題" />
          </p>
        </div>
        <div>
          <h4>
            <T en="Score on the benchmark" ja="ベンチマークの点数" />
          </h4>
          <Bars
            max={1}
            format={percent}
            bars={(["memorizer", "line"] as const).map((id) => ({ id, name: MODELS[id], value: outcome[id].benchmark, tone: id === "memorizer" ? 4 : 3 }))}
          />
          <h4>
            <T en="Score on 1,000 new questions" ja="新しい1,000問での点数" />
          </h4>
          <Bars
            max={1}
            format={percent}
            bars={(["memorizer", "line"] as const).map((id) => ({ id, name: MODELS[id], value: outcome[id].fresh, tone: id === "memorizer" ? 4 : 3 }))}
          />
        </div>
      </div>
      <Readout>
        {leaked === 0 ? (
          <T
            en="Nothing leaked. The benchmark ranks the two models in the same order as the new questions do, and its scores are close to the real ones."
            ja="漏れた問題はありません。ベンチマークの順位は新しい問題での順位と同じで、点数も実力に近い値です。"
          />
        ) : (
          <>
            {shown === "memorizer" ? (
              <T
                en={`Each leaked question sits in its own patch of the right color, so the memorizer cannot miss it. ${misses ? `It gets only ${misses} of 100 wrong.` : "It gets all 100 right."} `}
                ja={`漏れた問題は、どれも正しい色の領域に入っているため、丸暗記モデルが間違えることはありません。${misses ? `不正解は100問中${misses}問だけです。` : "100問すべてに正解します。"}`}
              />
            ) : (
              <T
                en={`A straight line cannot bend around single questions, so knowing their answers hardly helps it. It gets ${misses} of 100 wrong. `}
                ja={`直線は、1問ずつに合わせて曲がれないので、答えを知っていてもほとんど役に立ちません。不正解は100問中${misses}問です。`}
              />
            )}
            {ahead ? (
              <T en="The memorizer now leads the benchmark, yet it is still worse on new questions." ja="丸暗記モデルがベンチマークで1位になりましたが、新しい問題では今も負けています。" />
            ) : (
              <T en="The straight line is losing its lead on the benchmark, although the scores on new questions have hardly moved." ja="新しい問題での点数はほとんど変わっていないのに、ベンチマークでは直線モデルのリードが縮まってきました。" />
            )}
          </>
        )}
      </Readout>
    </div>
  );
}
