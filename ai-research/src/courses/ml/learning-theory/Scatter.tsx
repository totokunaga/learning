import { useMemo, useState } from "react";
import { linspace, mean, range, rng } from "../../../lib/math";
import { T, useT } from "../../../i18n";
import { Plot, Readout, Slider, Stats, toneColor, type Point, type Series, type Tone } from "../../../components/viz";
import { EXAMPLES, SIZES, drawSet, errorsAt, fit, truth, valueOf, type Errors } from "./fits";

const MOST = 40;
/** The same forty training sets every time, so only the number of parameters changes between two pictures. */
const SETS = (() => {
  const rand = rng(31);
  return range(MOST).map(() => drawSet(rand));
})();
const XS = linspace(0, 1, 90);

const memo = new Map<number, Errors>();
const errors = (p: number): Errors => {
  const known = memo.get(p) ?? errorsAt(p);
  memo.set(p, known);
  return known;
};

const LINES: readonly { id: keyof Errors; tone: Tone; name: { en: string; ja: string }; dashed?: boolean }[] = [
  { id: "test", tone: 1, name: { en: "Error on new data", ja: "新しいデータでの誤差" } },
  { id: "bias", tone: 3, name: { en: "Bias part", ja: "バイアスの部分" }, dashed: true },
  { id: "variance", tone: 2, name: { en: "Variance part", ja: "バリアンスの部分" }, dashed: true },
  { id: "train", tone: 4, name: { en: "Error on the training set", ja: "学習データでの誤差" } },
];

export function Scatter() {
  const t = useT();
  const [at, setAt] = useState(1);
  const [drawnSets, setDrawnSets] = useState(1);
  const [seen, setSeen] = useState<ReadonlySet<number>>(new Set([1]));

  const p = SIZES[at]!;
  const curves = useMemo(() => SETS.map((s) => fit(s, p)).map((w) => XS.map((x) => valueOf(w, x))), [p]);
  const visible = curves.slice(0, drawnSets);
  const average: Point[] = XS.map((x, i) => [x, mean(visible.map((c) => c[i]!))]);
  const last = drawnSets - 1;
  const e = errors(p);

  const move = (to: number) => {
    setSeen(new Set([...seen, ...range(Math.abs(to - at) + 1).map((i) => Math.min(to, at) + i)]));
    setAt(to);
  };
  const known = [...seen].sort((a, b) => a - b);
  const series: Series[] = LINES.map((l) => ({ id: l.id, tone: l.tone, name: l.name, dashed: l.dashed, y: known.map((i) => [SIZES[i]!, errors(SIZES[i]!)[l.id]] as const) }));

  return (
    <div>
      <Plot
        x={[0, 1]}
        y={[-2, 2]}
        height={300}
        xLabel={{ en: "Input", ja: "入力" }}
        yLabel={{ en: "Output", ja: "出力" }}
        label={{ en: "The true rule, and one fitted curve for each training set", ja: "本当の規則と、学習データごとに1本ずつ当てはめた曲線" }}
      >
        {(f) => (
          <>
            <g clipPath={f.clip} fill="none" pointerEvents="none">
              {visible.map((c, i) => (
                <path key={i} d={f.path(c.map((y, j) => [XS[j]!, y] as const))} style={{ stroke: toneColor(2) }} strokeWidth={i === last ? 2.5 : 1.2} strokeOpacity={i === last ? 0.95 : 0.35} />
              ))}
              {drawnSets > 2 && <path d={f.path(average)} style={{ stroke: toneColor(3) }} strokeWidth={3} strokeDasharray="7 5" />}
              <path d={f.path(truth)} style={{ stroke: "var(--text)" }} strokeWidth={3} />
              {SETS[last]!.map(([x, y], i) => (
                <circle key={i} cx={f.x(x)} cy={f.y(y)} r={4.5} style={{ fill: toneColor(2), stroke: "var(--panel)", strokeWidth: 1.5 }} />
              ))}
            </g>
          </>
        )}
      </Plot>
      <div className="viz-legend">
        <span>
          <i style={{ color: "var(--text)" }} />
          <T en="True rule" ja="本当の規則" />
        </span>
        <span>
          <i style={{ color: toneColor(2) }} />
          <T en="One fit per training set, the newest with its points" ja="学習データごとの曲線（最新のものは点つき）" />
        </span>
        <span>
          <i className="dashed" style={{ color: toneColor(3) }} />
          <T en="Average of the fits" ja="曲線の平均" />
        </span>
      </div>
      <div className="controls">
        <button type="button" className="btn primary" disabled={drawnSets === MOST} onClick={() => setDrawnSets(drawnSets + 1)}>
          <T en="Draw another training set" ja="別の学習データを取る" />
        </button>
        <button type="button" className="btn" disabled={drawnSets === MOST} onClick={() => setDrawnSets(MOST)}>
          <T en={`Draw ${MOST}`} ja={`${MOST}組まで取る`} />
        </button>
        <button type="button" className="btn" disabled={drawnSets === 1} onClick={() => setDrawnSets(1)}>
          <T en="Back to one" ja="1組に戻す" />
        </button>
        <Slider label={{ en: "Parameters in the model", ja: "モデルのパラメータの数" }} min={0} max={SIZES.length - 1} step={1} value={at} format={(v) => String(SIZES[v]!)} onChange={move} />
      </div>
      <div className="lt-errors">
        <Plot
          x={[1, 100]}
          y={[0, 0.4]}
          height={240}
          xScale="log"
          xFormat={(v) => String(Math.round(v))}
          yFormat={(v) => String(Number(v.toFixed(3)))}
          xLabel={{ en: "Parameters (each step to the right multiplies them)", ja: "パラメータの数（右へ進むほど何倍にも増える）" }}
          yLabel={{ en: "Squared error, average of 200 training sets", ja: "2乗誤差（200組の学習データの平均）" }}
          label={{ en: "Errors for each number of parameters you have tried", ja: "試したパラメータの数ごとの誤差" }}
          series={series}
        >
          {(f) => (
            <g pointerEvents="none">
              {seen.has(SIZES.indexOf(12)) && (
                <>
                  <line className="viz-cross" x1={f.x(EXAMPLES)} x2={f.x(EXAMPLES)} y1={f.top} y2={f.bottom} />
                  <text className="viz-tick" x={f.x(EXAMPLES) + 6} y={f.top + 12}>
                    {t({ en: "as many as examples", ja: "例の数と同じ" })}
                  </text>
                </>
              )}
              <circle cx={f.x(p)} cy={f.y(e.test)} r={6} style={{ fill: toneColor(1), stroke: "var(--panel)", strokeWidth: 2 }} />
            </g>
          )}
        </Plot>
      </div>
      <Stats
        items={[
          { name: { en: "Error on the training set", ja: "学習データでの誤差" }, value: e.train.toFixed(3) },
          { name: { en: "Error on new data", ja: "新しいデータでの誤差" }, value: e.test.toFixed(3) },
        ]}
      />
      <Readout>
        {p <= 3 ? (
          <T
            en="Too simple. Whatever training set you draw, the curves agree with each other and miss the truth in the same places. This is high bias."
            ja="単純すぎます。どの学習データを取っても、曲線どうしはよく似ていて、同じ場所で本当の規則から外れます。バイアスが大きい状態です。"
          />
        ) : p <= 6 ? (
          <T en="A good size for 12 examples. The curves follow the truth and stay close to each other." ja="12個の例には、ちょうどよい大きさです。曲線は本当の規則に沿っていて、互いにも近くにまとまっています。" />
        ) : p < EXAMPLES ? (
          <T
            en="The curves start to chase the noise in their own 12 examples, so each training set gives a different answer. This is high variance."
            ja="それぞれの曲線が、自分の12個の例に含まれるノイズを追いかけ始めました。そのため、学習データが変わるたびに答えも変わります。バリアンスが大きい状態です。"
          />
        ) : p <= 16 ? (
          <T
            en="The hump between the two valleys. There are about as many parameters as examples, so almost only one curve hits every point, and it has to swing wildly to do it. The training error is 0."
            ja="2つの谷の間にある山です。パラメータの数が例の数とほぼ同じなので、すべての点を通る曲線はほとんど1本に決まり、その曲線は大きく振れざるを得ません。学習データでの誤差は0です。"
          />
        ) : (
          <T
            en="Now many curves hit every point, and the training picks the one with the smallest weights, which is calm. The error on new data falls again. In this small demo it stays above the first valley."
            ja="今度は、すべての点を通る曲線がたくさんあります。学習では、その中から重みがいちばん小さい、おだやかな曲線が選ばれるので、新しいデータでの誤差はふたたび下がります。ただし、この小さなデモでは、最初の谷ほどには下がりません。"
          />
        )}
      </Readout>
    </div>
  );
}
