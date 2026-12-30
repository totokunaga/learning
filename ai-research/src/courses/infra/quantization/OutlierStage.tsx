import { useState } from "react";
import { motion } from "motion/react";
import { range } from "../../../lib/math";
import { T, useT, type Bi } from "../../../i18n";
import { Plot, Choice, Readout, Slider, Stats, percent, toneColor } from "../../../components/viz";
import { WITH_OUTLIER } from "./gpt2";
import { bitsPerWeight, errors, outlierThreshold, quantize, quantizeKeepingOutliers } from "./quantize";

type Method = "one" | "g64" | "g16" | "keep";
const METHODS: Readonly<Record<Method, Bi>> = {
  one: { en: "One scale for all 256", ja: "256個で1つのスケール" },
  g64: { en: "A scale per 64", ja: "64個ごとにスケール" },
  g16: { en: "A scale per 16", ja: "16個ごとにスケール" },
  keep: { en: "Outliers kept in 16 bits", ja: "外れ値は16ビットで保持" },
};
const GROUP: Readonly<Record<Method, number>> = { one: 256, g64: 64, g16: 16, keep: 256 };
const LIMIT = 0.3;
const meanSize = WITH_OUTLIER.reduce((a, b) => a + Math.abs(b), 0) / WITH_OUTLIER.length;
const move = { type: "spring", stiffness: 160, damping: 22 } as const;

export function OutlierStage() {
  const t = useT();
  const [method, setMethod] = useState<Method>("one");
  const [bits, setBits] = useState(4);
  const group = GROUP[method];
  const kept = method === "keep" ? quantizeKeepingOutliers(WITH_OUTLIER, bits, outlierThreshold(WITH_OUTLIER)) : null;
  const q = kept ?? quantize(WITH_OUTLIER, bits, "symmetric", group);
  const err = errors(WITH_OUTLIER, q.values);
  const extra = kept ? (kept.outliers.length * (16 + 8)) / WITH_OUTLIER.length : 0;
  const perWeight = bitsPerWeight(bits, group, "symmetric") + extra;
  const off = WITH_OUTLIER.map((v, i) => [v, i] as const).filter(([v]) => Math.abs(v) > LIMIT);

  return (
    <div>
      <div className="ix-two">
        <Choice label={{ en: "Scales", ja: "スケールの持ち方" }} options={METHODS} value={method} onChange={setMethod} />
        <Slider label={{ en: "Bits per weight", ja: "重み1つあたりのビット数" }} value={bits} min={3} max={8} step={1} onChange={setBits} />
      </div>
      <Plot
        x={[0, 256]}
        y={[-LIMIT, LIMIT]}
        height={260}
        xLabel={{ en: "Position among the 256 (0 is row 256 of the column)", ja: "256個の中での位置（0が列の256行目）" }}
        yLabel={{ en: "Weight value", ja: "重みの値" }}
        label={{ en: "Each weight of a GPT-2 column and the value it reads back as", ja: "GPT-2の1列の各重みと、読み戻した値" }}
      >
        {(f) => (
          <>
            {group < 256 &&
              range(256 / group - 1).map((k) => (
                <line key={k} x1={f.x((k + 1) * group)} x2={f.x((k + 1) * group)} y1={f.top} y2={f.bottom} className="quant-group" />
              ))}
            <g style={{ fill: toneColor(1) }}>
              {WITH_OUTLIER.map((v, i) => (Math.abs(v) <= LIMIT ? <circle key={i} cx={f.x(i + 0.5)} cy={f.y(v)} r={2.4} /> : null))}
            </g>
            <g style={{ fill: toneColor(2) }}>
              {q.values.map((v, i) =>
                Math.abs(v) <= LIMIT ? (
                  <motion.rect key={i} initial={false} animate={{ y: f.y(v) - 2.2 }} transition={move} x={f.x(i + 0.5) - 2.2} width={4.4} height={4.4} />
                ) : null,
              )}
            </g>
            {off.map(([v, i]) => (
              <text key={i} x={i > 128 ? f.x(i) - 6 : f.x(i) + 6} y={v > 0 ? f.top + 12 : f.bottom - 6} textAnchor={i > 128 ? "end" : "start"} className="quant-tick ix-halo">
                {t({ en: `row ${256 + i}: ${v.toFixed(2)}, off the chart`, ja: `${256 + i}行目：${v.toFixed(2)}（図の外）` })}
              </text>
            ))}
          </>
        )}
      </Plot>
      <p className="ix-note">
        <T
          en="Round dots are 256 original weights from one column of GPT-2 small. Squares are what they read back as. Dashed lines mark the groups that share a scale."
          ja="丸い点は、GPT-2 smallの1つの列から取った、256個の元の重みです。四角は、それを読み戻した値です。破線は、スケールを共有するグループの境目です。"
        />
      </p>
      <Stats
        items={[
          { name: { en: "Weights that became 0", ja: "0になった重み" }, value: `${err.zeroed} / 256` },
          { name: { en: "Average error, as a share of the average size", ja: "平均の誤差（重みの平均の大きさに対する割合）" }, value: percent(err.meanAbs / meanSize) },
          { name: { en: "Bits per weight, scales included", ja: "スケールを含めた重み1つあたりのビット数" }, value: perWeight.toFixed(2) },
        ]}
      />
      <Readout>
        {method === "one" ? (
          <T
            en={`The scale must reach 1.79, so the ${2 ** (bits - 1) - 1} positive steps are ${q.scales[0]!.toFixed(3)} apart. Every weight smaller in size than half a step, ${(q.scales[0]! / 2).toFixed(3)}, becomes 0. That is ${err.zeroed} of the 256.`}
            ja={`スケールは1.79まで届かなければならないので、正の側の${2 ** (bits - 1) - 1}段の間隔は${q.scales[0]!.toFixed(3)}になります。大きさが半段の${(q.scales[0]! / 2).toFixed(3)}より小さい重みはすべて0になり、256個のうち${err.zeroed}個がそうなります。`}
          />
        ) : method === "keep" ? (
          <T
            en={`The ${kept!.outliers.length} weights more than 10 times the median size stay in 16 bits, with their positions. The other ${256 - kept!.outliers.length} share a scale of ${q.scales[0]!.toFixed(3)}, which fits them.`}
            ja={`大きさが中央値の10倍を超える${kept!.outliers.length}個の重みは、位置と一緒に16ビットで保持します。残りの${256 - kept!.outliers.length}個は、自分たちの範囲に合った${q.scales[0]!.toFixed(3)}というスケールを共有します。`}
          />
        ) : (
          <T
            en={`Each group of ${group} has its own scale, so a large weight widens the steps of its own group only. The groups that hold the two large weights, rows 266 and 480, have the widest steps, so their small weights are rounded most coarsely. The price is a 16-bit scale per ${group} weights, ${(16 / group).toFixed(2)} extra bits each.`}
            ja={`${group}個ずつのグループが、それぞれ自分のスケールを持つので、大きな重みが刻みを広げるのは自分のグループだけです。2つの大きな重み（266行目と480行目）を含むグループは刻みがいちばん広く、その中の小さな重みはいちばん粗く丸められます。その代わり、${group}個の重みごとに16ビットのスケールが1つ要るので、重み1つあたり${(16 / group).toFixed(2)}ビット増えます。`}
          />
        )}
      </Readout>
    </div>
  );
}
