import { useMemo, useState } from "react";
import { clamp, linspace } from "../../../lib/math";
import { T, useT, type Bi } from "../../../i18n";
import { Choice, Handle, Plot, Readout, Stats, plural, toneColor, useRun, type Frame, type Point } from "../../../components/viz";
import { contour } from "../shared/contour";
import { Mark, MarkLegend } from "../shared/marks";
import { hedgedPercent } from "../shared/percent";
import { DATASETS, DOMAIN, probability, train, type Classifier, type DatasetId, type FeatureSet, type Fit, type Flower, type Label } from "./classifier";

const KIND = {
  0: { shape: "circle", tone: 1, name: { en: "Versicolor", ja: "Versicolor" } },
  1: { shape: "triangle", tone: 2, name: { en: "Virginica", ja: "Virginica" } },
} as const satisfies Record<Label, unknown>;

const DATA: Readonly<Record<DatasetId, Bi>> = {
  iris: { en: "100 real flowers", ja: "本物の花100本" },
  island: { en: "Made-up island", ja: "架空の島" },
  empty: { en: "Start empty", ja: "空から始める" },
};
const FEATURES: Readonly<Record<FeatureSet, Bi>> = {
  plain: { en: "Length and width", ja: "長さと幅" },
  squares: { en: "Also their squares and product", ja: "2乗と積も加える" },
};

const XS = linspace(DOMAIN.x[0], DOMAIN.x[1], 61);
const YS = linspace(DOMAIN.y[0], DOMAIN.y[1], 41);
/** How sure the model is, in bands from "surely versicolor" to "surely virginica". */
const BANDS = [0.05, 0.2, 0.5, 0.8, 0.95];
const BAND_LOOK = [
  { tone: 1, opacity: 0.32 },
  { tone: 1, opacity: 0.2 },
  { tone: 1, opacity: 0.08 },
  { tone: 2, opacity: 0.08 },
  { tone: 2, opacity: 0.2 },
  { tone: 2, opacity: 0.32 },
] as const;

/** Colors the plane by the model's probability and draws the line where it is exactly one half. */
function Belief({ frame: f, model }: { frame: Frame; model: Classifier }) {
  const cells: string[][] = BAND_LOOK.map(() => []);
  const [dx, dy] = [(XS[1]! - XS[0]!) / 2, (YS[1]! - YS[0]!) / 2];
  for (let i = 0; i + 1 < XS.length; i++)
    for (let j = 0; j + 1 < YS.length; j++) {
      const p = probability(model, [XS[i]! + dx, YS[j]! + dy]);
      const band = BANDS.filter((b) => p > b).length;
      cells[band]!.push(`M${f.x(XS[i]!).toFixed(1)} ${f.y(YS[j]!).toFixed(1)}H${f.x(XS[i + 1]!).toFixed(1)}V${f.y(YS[j + 1]!).toFixed(1)}H${f.x(XS[i]!).toFixed(1)}Z`);
    }
  const border = contour((x, y) => probability(model, [x, y]), XS, YS, 0.5);
  return (
    <g pointerEvents="none">
      {cells.map((c, i) => (
        <path key={i} d={c.join("")} shapeRendering="crispEdges" style={{ fill: toneColor(BAND_LOOK[i]!.tone), fillOpacity: BAND_LOOK[i]!.opacity }} />
      ))}
      <path d={border.map(([a, b]) => `M${f.x(a[0])} ${f.y(a[1])}L${f.x(b[0])} ${f.y(b[1])}`).join("")} style={{ stroke: "var(--text)" }} strokeWidth={2.5} strokeLinecap="round" />
    </g>
  );
}

export function Flowers() {
  const t = useT();
  const [dataset, setDataset] = useState<DatasetId>("iris");
  const [added, setAdded] = useState<readonly Flower[]>([]);
  const [set, setSet] = useState<FeatureSet>("plain");
  const [fresh, setFresh] = useState<Point>([4.6, 2.4]);
  const run = useRun<Fit>(60);

  const data = useMemo(() => [...DATASETS[dataset], ...added], [dataset, added]);
  const fit = run.frame;
  const bothKinds = data.some((d) => d.label === 0) && data.some((d) => d.label === 1);
  const p = fit && probability(fit.model, fresh);

  const add = (label: Label) => {
    setAdded([...added, { at: fresh, label }]);
    run.clear();
    setFresh([clamp(fresh[0] + 0.25, ...DOMAIN.x), fresh[1]]);
  };

  return (
    <div>
      <Choice
        label={{ en: "Data", ja: "データ" }}
        options={DATA}
        value={dataset}
        onChange={(d) => {
          setDataset(d);
          setAdded([]);
          run.clear();
        }}
      />
      <Choice
        label={{ en: "Features", ja: "特徴量" }}
        options={FEATURES}
        value={set}
        onChange={(s) => {
          setSet(s);
          run.clear();
        }}
      />
      <Plot
        x={DOMAIN.x}
        y={DOMAIN.y}
        height={360}
        maxWidth={620}
        xLabel={{ en: "Petal length (cm)", ja: "花びらの長さ（cm）" }}
        yLabel={{ en: "Petal width (cm)", ja: "花びらの幅（cm）" }}
        label={{ en: "Flowers of two species, and the boundary the model has learned", ja: "2つの種の花と、モデルが学習した境界" }}
      >
        {(f) => (
          <>
            {fit && <Belief frame={f} model={fit.model} />}
            {data.map((d, i) => {
              const miss = fit !== null && probability(fit.model, d.at) > 0.5 !== (d.label === 1);
              return (
                <g key={i}>
                  <Mark x={f.x(d.at[0])} y={f.y(d.at[1])} shape={KIND[d.label].shape} tone={KIND[d.label].tone} />
                  {miss && <circle cx={f.x(d.at[0])} cy={f.y(d.at[1])} r={10} fill="none" style={{ stroke: "var(--bad)" }} strokeWidth={2} />}
                </g>
              );
            })}
            <Handle frame={f} at={fresh} step={0.1} tone={4} label={{ en: "A new flower", ja: "新しい花" }} onMove={(x, y) => setFresh([clamp(x, ...DOMAIN.x), clamp(y, ...DOMAIN.y)])} />
            <text x={clamp(f.x(fresh[0]), f.left + 44, f.right - 44)} y={f.y(fresh[1]) - 16 < f.top + 12 ? f.y(fresh[1]) + 26 : f.y(fresh[1]) - 14} textAnchor="middle" fontWeight={700} pointerEvents="none">
              {t({ en: "New flower", ja: "新しい花" })}
            </text>
          </>
        )}
      </Plot>
      <MarkLegend items={[KIND[0], KIND[1]]} />
      <div className="controls">
        <button type="button" className="btn primary" disabled={run.running || !bothKinds} onClick={() => run.start(train(data, set))}>
          <T en="Train" ja="学習する" />
        </button>
        <button type="button" className="btn" onClick={() => add(0)}>
          <T en="Add it as versicolor" ja="versicolorとして加える" />
        </button>
        <button type="button" className="btn" onClick={() => add(1)}>
          <T en="Add it as virginica" ja="virginicaとして加える" />
        </button>
      </div>
      <Stats
        items={[
          { name: { en: "Training steps", ja: "学習ステップ" }, value: fit ? fit.step.toLocaleString("en-US") : "–" },
          { name: { en: "Loss", ja: "損失" }, value: fit ? fit.loss.toFixed(3) : "–" },
          { name: { en: "On the right side", ja: "正しい側にある花" }, value: fit ? `${fit.right} / ${data.length}` : "–" },
        ]}
      />
      <Readout>
        {!bothKinds ? (
          <T
            en="The model needs at least one flower of each kind. Drag the new flower somewhere and add it."
            ja="モデルの学習には、両方の種類の花が少なくとも1本ずつ必要です。新しい花を好きな場所へ動かして、加えましょう。"
          />
        ) : p === null ? (
          <T en="Not trained yet, so the model knows nothing about these flowers." ja="まだ学習していないので、モデルはこれらの花について何も知りません。" />
        ) : (
          <>
            <T
              en={`The model says the new flower is virginica with a probability of ${hedgedPercent(p).en}. `}
              ja={`モデルは、新しい花がvirginicaである確率を${hedgedPercent(p).ja}と予測しています。`}
            />
            {fit!.right === data.length ? (
              <T en="Every training flower is on its own side of the thick boundary line." ja="学習用の花は、すべて境界線の正しい側にあります。" />
            ) : (
              <T
                en={`${data.length - fit!.right} training ${plural(data.length - fit!.right, "flower, ringed in red, sits", "flowers, ringed in red, sit")} on the wrong side of the boundary.`}
                ja={`赤い丸で囲んだ${data.length - fit!.right}本の学習用の花は、境界線の間違った側にあります。`}
              />
            )}
          </>
        )}
      </Readout>
    </div>
  );
}
