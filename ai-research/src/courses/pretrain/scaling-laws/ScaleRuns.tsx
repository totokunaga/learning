import { useState } from "react";
import { T, useT, type Bi } from "../../../i18n";
import { Choice, Plot, Readout, Slider, Stats, plain, toneColor } from "../../../components/viz";
import { TrainingBar } from "../shared/TrainingBar";
import { useLadder } from "../shared/useLadder";
import "../shared/pretrain.css";
import { fitFloor, fitLine, predict, type Fit } from "./fit";
import { CLOSE, LADDERS, SMALL, whyMissed, type Axis } from "./ladder";

const AXES: Readonly<Record<Axis, Bi>> = {
  size: { en: "Model size N", ja: "モデルの大きさ N" },
  data: { en: "Data D", ja: "データ量 D" },
};
const KINDS = { line: { en: "Straight line", ja: "直線" }, floor: { en: "Line above a floor", ja: "下限つきの直線" } } as const;
type Kind = keyof typeof KINDS;
const VIEWS = { log: { en: "Log-log", ja: "両対数" }, linear: { en: "Linear", ja: "線形" } } as const;
type View = keyof typeof VIEWS;

const X_RANGE: Readonly<Record<Axis, readonly [number, number]>> = { size: [300, 30_000], data: [500, 200_000] };
const Y_RANGE = [1.55, 3.2] as const;
const lg = Math.log10;

export function ScaleRuns() {
  const t = useT();
  const [axis, setAxis] = useState<Axis>("size");
  const [kind, setKind] = useState<Kind>("line");
  const [view, setView] = useState<View>("log");
  const [use, setUse] = useState(SMALL);
  const { losses, busy, train } = useLadder<Axis>();
  const rungs = LADDERS[axis];
  const configs = rungs.map((r) => r.config);
  const have = losses[axis] ?? [];
  const points = have.map((y, i) => [rungs[i]!.x, y] as const);
  /** The slider offers only runs that exist: the small ones first, then the big ones once they are trained. The largest is never used. */
  const most = Math.max(SMALL, Math.min(have.length, rungs.length - 1));
  const k = Math.min(use, have.length);
  const fit: Fit | null = k >= 3 ? (kind === "line" ? fitLine(points.slice(0, k)) : fitFloor(points.slice(0, k))) : null;
  const largest = rungs.at(-1)!;
  const guess = fit ? predict(fit, largest.x) : null;
  const actual = have.length === rungs.length ? have.at(-1)! : null;

  const log = view === "log";
  const ty = (v: number) => (log ? lg(v) : v);
  const [x0, x1] = X_RANGE[axis];
  const xDomain = log ? ([x0, x1] as const) : ([0, x1] as const);
  const yDomain = log ? ([lg(Y_RANGE[0]), lg(Y_RANGE[1])] as const) : Y_RANGE;
  const name = axis === "size" ? { en: "Parameters N", ja: "パラメータ数 N" } : { en: "Training examples D", ja: "学習の例の数 D" };

  return (
    <div>
      <Choice label={{ en: "Grow", ja: "大きくするもの" }} options={AXES} value={axis} onChange={setAxis} />
      <div className="controls">
        <button type="button" className="btn primary" disabled={busy !== null || have.length >= SMALL} onClick={() => train(axis, configs, SMALL)}>
          <T en={`Train the ${SMALL} small runs`} ja={`小さな学習を${SMALL}つ行う`} />
        </button>
        <button type="button" className="btn" disabled={busy !== null || have.length < SMALL || have.length >= rungs.length} onClick={() => train(axis, configs)}>
          <T en="Train the big ones to check" ja="大きな学習も行って確かめる" />
        </button>
      </div>
      {busy && <TrainingBar share={busy.share} />}
      <Choice label={{ en: "Fit", ja: "当てはめ" }} options={KINDS} value={kind} onChange={setKind} />
      <div className="controls">
        <Slider
          label={{ en: "Runs used for the fit", ja: "当てはめに使う学習" }}
          value={Math.min(use, most)}
          min={3}
          max={most}
          step={1}
          format={(v) => t({ en: `the smallest ${v}`, ja: `小さいほうから${v}つ` })}
          onChange={setUse}
        />
      </div>
      <Choice label={{ en: "Axes", ja: "目盛り" }} options={VIEWS} value={view} onChange={setView} />
      <Plot
        x={xDomain}
        y={yDomain}
        xScale={log ? "log" : "linear"}
        height={300}
        yFormat={log ? (v) => (10 ** v).toFixed(2) : (v) => plain(v)}
        xFormat={log ? undefined : (v) => (v >= 1000 ? `${plain(v / 1000)}k` : plain(v))}
        xLabel={name}
        yLabel={log ? { en: "Validation loss (log scale)", ja: "検証データの損失（対数目盛り）" } : { en: "Validation loss", ja: "検証データの損失" }}
        label={{ en: "Validation loss of each run against its scale, with the fitted law", ja: "各学習の規模と検証データの損失、当てはめた法則" }}
        series={fit ? [{ id: "fit", name: { en: "fitted law, extended", ja: "当てはめた法則（延長）" }, tone: 1, y: (x: number) => ty(predict(fit, Math.max(x, 1))) }] : []}
      >
        {(f) => (
          <>
            {fit && (
              <line className="viz-axis" x1={f.x(rungs[k - 1]!.x)} x2={f.x(rungs[k - 1]!.x)} y1={f.top} y2={f.bottom} strokeDasharray="3 5" />
            )}
            {rungs.map((r, i) =>
              i < have.length ? (
                <g key={r.x} style={{ fill: i < k ? toneColor(2) : "none", stroke: toneColor(2) }}>
                  <circle cx={f.x(r.x)} cy={f.y(ty(have[i]!))} r={5.5} strokeWidth={2} />
                </g>
              ) : fit ? (
                <g key={r.x} style={{ stroke: toneColor(1) }}>
                  <path d={`M${f.x(r.x) - 5} ${f.y(ty(predict(fit, r.x))) - 5}l10 10m0 -10l-10 10`} strokeWidth={2} />
                </g>
              ) : null,
            )}
          </>
        )}
      </Plot>
      <div className="pre-key">
        <span>
          <i className="dot" style={{ background: toneColor(2), borderColor: toneColor(2) }} />
          {t({ en: "run used for the fit", ja: "当てはめに使った学習" })}
        </span>
        <span>
          <i className="dot" style={{ borderColor: toneColor(2) }} />
          {t({ en: "run held out", ja: "当てはめに使わなかった学習" })}
        </span>
        <span>
          <b style={{ color: toneColor(1) }}>✕</b>
          {t({ en: "prediction for a run not trained yet", ja: "まだ行っていない学習の予測" })}
        </span>
      </div>
      <Stats
        items={[
          {
            name: { en: "Fitted law", ja: "当てはめた法則" },
            value: !fit ? "–" : fit.kind === "line" ? `L = ${fit.a.toFixed(2)} · x^−${fit.alpha.toFixed(3)}` : `L = ${fit.E.toFixed(2)} + ${fit.A.toFixed(1)} · x^−${fit.alpha.toFixed(2)}`,
          },
          { name: { en: "Predicted for the largest", ja: "いちばん大きな学習の予測" }, value: guess === null ? "–" : guess.toFixed(3) },
          { name: { en: "Measured", ja: "実測" }, value: actual === null ? "–" : actual.toFixed(3) },
        ]}
      />
      <Readout>
        <Verdict axis={axis} kind={kind} have={have.length} k={k} guess={guess} actual={actual} />
      </Readout>
    </div>
  );
}

function Verdict({ axis, kind, have, k, guess, actual }: { axis: Axis; kind: Kind; have: number; k: number; guess: number | null; actual: number | null }) {
  if (have === 0) return <T en="Press the first button. Your browser trains four small runs of the letter model, one after another." ja="最初のボタンを押すと、ブラウザの中で文字モデルの小さな学習を4つ、順に行います。" />;
  if (guess === null) return <T en="Training. A fit needs at least three runs." ja="学習中です。当てはめには、少なくとも3つの学習が必要です。" />;
  if (actual === null)
    return (
      <T
        en={`The law fitted to ${k} runs says the largest run will reach ${guess.toFixed(3)}. Write that down, then train the big ones to check.`}
        ja={`${k}つの学習に当てはめた法則によると、いちばん大きな学習の損失は${guess.toFixed(3)}になります。この数を書き留めてから、大きな学習も行って確かめましょう。`}
      />
    );
  const miss = guess - actual;
  const reason = whyMissed(axis, kind, miss);
  const head = Math.abs(miss) < CLOSE ? (
    <T en={`Off by only ${Math.abs(miss).toFixed(3)}. `} ja={`ずれはわずか${Math.abs(miss).toFixed(3)}です。`} />
  ) : miss < 0 ? (
    <T en={`The law predicted ${(-miss).toFixed(3)} lower than the run reached. `} ja={`法則の予測は、実際の損失より${(-miss).toFixed(3)}低すぎました。`} />
  ) : (
    <T en={`The law predicted ${miss.toFixed(3)} higher than the run reached. `} ja={`法則の予測は、実際の損失より${miss.toFixed(3)}高すぎました。`} />
  );
  const why =
    reason === "dataLimit" ? (
      <T
        en="The last two runs draw 51,200 and 102,400 examples from only 62,000 letters of training text, so they read much of it again, and the fixed size of the model starts to hold them back. Small runs never meet these limits, so no fit to them can see the bend."
        ja="最後の2つの学習は、62,000文字しかない学習テキストから、51,200個と102,400個の例を取り出すので、同じ文章を何度も読みます。しかも、大きさが決まったモデルが足かせになり始めます。小さな学習はこうした限界にぶつからないので、それに当てはめた法則からは、この曲がりは見えません。"
      />
    ) : reason === "bend" ? (
      <T
        en="The measured points bend upward from the straight line, because the loss is heading toward a floor. Try the fit with a floor."
        ja="実測の点は、直線から上にそれていきます。損失が下限に近づいているのです。下限つきの当てはめを試しましょう。"
      />
    ) : reason === "fewPoints" ? (
      <T en="With so few points, many floors fit about equally well, and this one is wrong. Add one more run to the fit." ja="点がこれだけ少ないと、いろいろな下限がほぼ同じくらいよく当てはまってしまいます。実際、この下限は外れています。当てはめに使う学習を1つ増やしましょう。" />
    ) : (
      <T
        en="With a floor and enough runs, the small runs predict the largest one. Here the floor is partly the data: every model reads the same 48,000 examples."
        ja="下限を入れ、十分な数の学習を使えば、小さな学習からいちばん大きな学習を予測できます。ただしここでの下限には、データの量も混じっています。どのモデルも、同じ48,000個の例しか読まないからです。"
      />
    );
  return (
    <>
      {head}
      {why}
    </>
  );
}
