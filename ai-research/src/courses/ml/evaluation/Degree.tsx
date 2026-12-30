import { useMemo, useState } from "react";
import { linspace, range } from "../../../lib/math";
import { T, useT, type Bi } from "../../../i18n";
import { Choice, Plot, Readout, Slider, Stats, toneColor, type Point, type Series } from "../../../components/viz";
import { Mark, MarkLegend } from "../shared/marks";
import { EXAMPLES, TOP_DEGREE, UNSEEN, evaluate, testError, valueOf, verdict } from "./curves";

const TRAIN = { shape: "circle", tone: 1, name: { en: "Training point", ja: "学習用の点" } } as const;
const HELD = { shape: "diamond", tone: 2, name: { en: "Held-out point, with its miss", ja: "検証用の点と、そのずれ" } } as const;

const FIFTHS = {
  "0": { en: "1st fifth", ja: "1組目" },
  "1": { en: "2nd", ja: "2組目" },
  "2": { en: "3rd", ja: "3組目" },
  "3": { en: "4th", ja: "4組目" },
  "4": { en: "5th", ja: "5組目" },
  all: { en: "All in turn", ja: "順番に全部" },
} as const satisfies Record<string, Bi>;
type Fifth = keyof typeof FIFTHS;

const STRENGTHS = [0, 0.001, 0.01, 0.1, 0.3, 1, 3, 10, 30] as const;
const XS = linspace(0, 1, 161);
const TOP_MISS = 1.5;

export function Degree() {
  const t = useT();
  const [degree, setDegree] = useState(1);
  const [seen, setSeen] = useState<ReadonlySet<number>>(new Set([1]));
  const [strength, setStrength] = useState(0);
  const [fifth, setFifth] = useState<Fifth>("0");
  /** How often the test set was opened, and the settings it was opened for last. */
  const [test, setTest] = useState<{ times: number; degree: number; strength: number } | null>(null);

  const lambda = STRENGTHS[strength]!;
  const held = fifth === "all" ? ("all" as const) : Number(fifth);
  const now = evaluate(degree, lambda, held);
  const kind = verdict(degree, lambda, held);
  const opened = test !== null && test.degree === degree && test.strength === strength;
  const paths = useMemo(() => evaluate(degree, lambda, held).curves.map((c) => ({ ...c, line: XS.map((x): Point => [x, valueOf(c.curve, x)]) })), [degree, lambda, held]);

  const move = (to: number) => {
    setSeen(new Set([...seen, ...range(Math.abs(to - degree) + 1).map((i) => Math.min(to, degree) + i)]));
    setDegree(to);
  };

  const known = [...seen].sort((a, b) => a - b);
  const errors = known.map((d) => evaluate(d, lambda, held));
  const series: Series[] = [
    { id: "train", tone: 1, name: { en: "Training error", ja: "学習データでの誤差" }, y: known.map((d, i) => [d, errors[i]!.train] as const) },
    { id: "validation", tone: 2, name: held === "all" ? { en: "Validation error, average of 5", ja: "検証誤差（5回の平均）" } : { en: "Validation error", ja: "検証誤差" }, y: known.map((d, i) => [d, errors[i]!.validation] as const) },
  ];
  const testMiss = opened ? testError(degree, lambda) : null;

  return (
    <div>
      <Plot
        x={[0, 1]}
        y={[-1.3, 1.8]}
        height={320}
        xLabel={{ en: "Input x", ja: "入力 x" }}
        yLabel={{ en: "Output y", ja: "出力 y" }}
        label={{ en: "Twenty points and the curve fitted to the training points", ja: "20個の点と、学習用の点に当てはめた曲線" }}
      >
        {(f) => (
          <g pointerEvents="none">
            {opened && UNSEEN.map(([x, y], i) => <circle key={i} cx={f.x(x)} cy={f.y(y)} r={2.5} style={{ fill: "var(--muted)", fillOpacity: 0.55 }} />)}
            <g clipPath={f.clip}>
              {paths.map(({ fold, curve, line }) => (
                <g key={fold}>
                  {EXAMPLES.filter((e) => e.fold === fold).map((e) => (
                    <line key={e.at[0]} x1={f.x(e.at[0])} x2={f.x(e.at[0])} y1={f.y(e.at[1])} y2={f.y(valueOf(curve, e.at[0]))} style={{ stroke: toneColor(2) }} strokeWidth={3} strokeOpacity={0.7} />
                  ))}
                  <path d={f.path(line)} fill="none" style={{ stroke: "var(--text)" }} strokeWidth={held === "all" ? 1.5 : 2.5} strokeOpacity={held === "all" ? 0.65 : 1} />
                </g>
              ))}
            </g>
            {EXAMPLES.map((e) => {
              const look = held === "all" || e.fold === held ? HELD : TRAIN;
              return <Mark key={e.at[0]} x={f.x(e.at[0])} y={f.y(e.at[1])} shape={look.shape} tone={look.tone} r={6} />;
            })}
          </g>
        )}
      </Plot>
      <MarkLegend items={held === "all" ? [HELD] : [TRAIN, HELD]} />
      <div className="controls">
        <Slider label={{ en: "Degree", ja: "次数" }} min={0} max={TOP_DEGREE} step={1} value={degree} onChange={move} />
        <Slider label={{ en: "Regularization λ", ja: "正則化の強さ λ" }} min={0} max={STRENGTHS.length - 1} step={1} value={strength} format={(v) => (v === 0 ? t({ en: "off", ja: "なし" }) : String(STRENGTHS[v]!))} onChange={setStrength} />
      </div>
      <div className="ev-hold">
        <Choice label={{ en: "Hold out", ja: "検証に回す組" }} options={FIFTHS} value={fifth} onChange={setFifth} />
      </div>
      <div className="ev-errors">
        <Plot
          x={[0, TOP_DEGREE]}
          y={[0, TOP_MISS]}
          height={230}
          xLabel={{ en: "Degree", ja: "次数" }}
          yLabel={{ en: "Typical miss", ja: "ずれの目安" }}
          label={{ en: "Training and validation error for each degree you have tried", ja: "試した次数ごとの、学習データでの誤差と検証誤差" }}
          series={series}
        >
          {(f) => (
            <g pointerEvents="none">
              <circle cx={f.x(degree)} cy={f.y(now.train)} r={5} style={{ fill: toneColor(1), stroke: "var(--panel)", strokeWidth: 2 }} />
              {now.validation <= TOP_MISS ? (
                <circle cx={f.x(degree)} cy={f.y(now.validation)} r={6} style={{ fill: toneColor(2), stroke: "var(--panel)", strokeWidth: 2 }} />
              ) : (
                <text x={Math.min(f.x(degree), f.right) - 8} y={f.top + 14} textAnchor="end" fontWeight={700}>
                  {t({ en: `off the chart: ${now.validation.toFixed(1)} ↑`, ja: `グラフの外：${now.validation.toFixed(1)} ↑` })}
                </text>
              )}
              {testMiss !== null && <Mark x={f.x(degree)} y={f.y(Math.min(testMiss, TOP_MISS))} shape="square" tone={4} r={6} />}
            </g>
          )}
        </Plot>
        {opened && <MarkLegend items={[{ shape: "square", tone: 4, name: { en: "Test error", ja: "テスト誤差" } }]} />}
      </div>
      <div className="controls">
        <button type="button" className="btn" disabled={opened} onClick={() => setTest({ times: (test?.times ?? 0) + 1, degree, strength })}>
          <T en="Open the test set with this setting" ja="この設定でテストデータを開く" />
        </button>
      </div>
      <Stats
        items={[
          { name: { en: "Training error", ja: "学習データでの誤差" }, value: now.train.toFixed(2) },
          { name: { en: "Validation error", ja: "検証誤差" }, value: now.validation.toFixed(2) },
          { name: { en: "Test error", ja: "テスト誤差" }, value: testMiss === null ? t({ en: "sealed", ja: "未開封" }) : testMiss.toFixed(2) },
        ]}
      />
      <Readout>
        {testMiss !== null ? (
          test!.times === 1 ? (
            <T
              en={`On 200 points that played no part in any choice (gray dots), the typical miss is ${testMiss.toFixed(2)}, against ${now.validation.toFixed(2)} in validation. This is the number to report, and the work ends here.`}
              ja={`どの選択にも使わなかった200個の点（灰色）では、ずれの目安は${testMiss.toFixed(2)}でした（検証では${now.validation.toFixed(2)}）。報告するのはこの数で、作業はここで終わりです。`}
            />
          ) : (
            <T
              en={`The test error is ${testMiss.toFixed(2)}. But you have opened the test set ${test!.times} times. If you now keep the setting with the lowest test error, the test set has turned into another validation set, and its score is partly luck.`}
              ja={`テスト誤差は${testMiss.toFixed(2)}です。しかし、テストデータを開いたのは、これで${test!.times}回目です。ここでテスト誤差がもっとも小さい設定を選ぶと、テストデータは2つ目の検証データになってしまい、その点数には運がまじります。`}
            />
          )
        ) : kind === "simple" ? (
          strength >= 7 && degree > 2 ? (
            <T en="The penalty is so strong that the curve hardly bends. It misses the training points too." ja="罰が強すぎて、曲線がほとんど曲がりません。学習用の点からも外れています。" />
          ) : (
            <T en="Too simple. The curve misses the training points and the held-out points alike. This is underfitting." ja="単純すぎます。曲線は、学習用の点からも検証用の点からも外れています。これが学習不足（アンダーフィッティング）です。" />
          )
        ) : kind === "good" ? (
          <T
            en="A good setting. The curve follows the shape of the data, and the held-out points lie close to it."
            ja="よい設定です。曲線はデータの形に沿っていて、検証用の点もその近くにあります。"
          />
        ) : kind === "lucky" ? (
          <T
            en="Careful. These four held-out points happen to lie near the curve, but the other fifths disagree. Hold out another fifth, or all in turn."
            ja="注意が必要です。この4個の検証用の点は、たまたま曲線の近くにありますが、ほかの組では結果が違います。別の組に替えるか、「順番に全部」を選んでみましょう。"
          />
        ) : kind === "unlucky" ? (
          <T
            en={`Careful. These four held-out points happen to lie far from the curve, and it misses them by ${now.validation.toFixed(2)}. Over all five fifths in turn, this setting does well. Hold out another fifth, or all in turn.`}
            ja={`注意が必要です。この4個の検証用の点は、たまたま曲線から遠く、ずれは${now.validation.toFixed(2)}です。5つの組を順番に全部使うと、この設定の結果はよくなります。別の組に替えるか、「順番に全部」を選んでみましょう。`}
          />
        ) : (
          <T
            en={`Overfitting. On the points it trained on, the curve misses by only ${now.train.toFixed(2)}. On the points it never saw, it misses by ${now.validation.toFixed(2)}.`}
            ja={`過学習です。学習に使った点でのずれは${now.train.toFixed(2)}しかないのに、見ていない点でのずれは${now.validation.toFixed(2)}もあります。`}
          />
        )}
      </Readout>
    </div>
  );
}
