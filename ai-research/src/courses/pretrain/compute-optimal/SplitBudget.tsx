import { useState } from "react";
import { T, useT, type Bi } from "../../../i18n";
import { Choice, Plot, Readout, Slider, Stats, toneColor } from "../../../components/viz";
import "../shared/pretrain.css";
import { flopsOfModel, LAWS, lossAt, MODELS, optimum, tokensFor, type LawId } from "./chinchilla";
import { sci } from "../shared/format";

const LAW_NAMES: Readonly<Record<LawId, Bi>> = {
  hoffmann: { en: "Hoffmann 2022, as published", ja: "Hoffmann 2022（公表値）" },
  besiroglu: { en: "Besiroglu 2024 refit", ja: "Besiroglu 2024の再推定" },
};
const C_MIN = 18;
const C_MAX = 26;
const N_MIN = 7;
const N_MAX = 13;
/** Budgets and sizes are set on a log scale, in steps of a tenth of a power of ten. */
const snap = (v: number) => Math.round(v * 10) / 10;
const short = (v: number) => (v >= 1e12 ? `${(v / 1e12).toPrecision(3)}T` : v >= 1e9 ? `${(v / 1e9).toPrecision(3)}B` : `${(v / 1e6).toPrecision(3)}M`);

export function SplitBudget() {
  const t = useT();
  const [law, setLaw] = useState<LawId>("hoffmann");
  const [logC, setLogC] = useState(23.8);
  const [logN, setLogN] = useState(11.4);
  const c = 10 ** logC;
  const n = 10 ** logN;
  const l = LAWS[law];
  const best = optimum(l, c);
  const other = optimum(LAWS[law === "hoffmann" ? "besiroglu" : "hoffmann"], c);
  const d = tokensFor(c, n);
  const mine = lossAt(l, c, n);
  const low = lossAt(l, c, best.n);
  const ratio = n / best.n;
  const pick = (m: (typeof MODELS)[number]) => {
    setLogC(snap(Math.log10(flopsOfModel(m))));
    setLogN(snap(Math.log10(m.n)));
  };

  return (
    <div>
      <Choice label={{ en: "Fitted law", ja: "当てはめた法則" }} options={LAW_NAMES} value={law} onChange={setLaw} />
      <div className="controls">
        <Slider label={{ en: "Compute budget C", ja: "計算量の予算 C" }} value={logC} min={C_MIN} max={C_MAX} step={0.1} format={(v) => `${sci(10 ** v)} FLOPs`} onChange={(v) => setLogC(snap(v))} />
        <Slider label={{ en: "Your model size N", ja: "あなたのモデルの大きさ N" }} value={logN} min={N_MIN} max={N_MAX} step={0.1} format={(v) => t({ en: `${short(10 ** v)} parameters`, ja: `${short(10 ** v)}パラメータ` })} onChange={(v) => setLogN(snap(v))} />
      </div>
      <div className="co-models" role="group" aria-label={t({ en: "Real models", ja: "実在のモデル" })}>
        <span className="viz-choice-label">{t({ en: "Load a real model", ja: "実在のモデルを読み込む" })}</span>
        {MODELS.map((m) => (
          <button key={m.id} type="button" className="viz-pill" onClick={() => pick(m)}>
            {m.name}
          </button>
        ))}
      </div>
      <Plot
        x={[10 ** N_MIN, 10 ** N_MAX]}
        y={[low - 0.05, low + 0.6]}
        xScale="log"
        height={280}
        xLabel={{ en: "Parameters N", ja: "パラメータ数 N" }}
        yLabel={{ en: "Loss predicted by the fit", ja: "当てはめた法則が予測する損失" }}
        label={{ en: "Predicted loss of every model size on one compute budget", ja: "1つの計算量の予算での、各モデルの大きさの予測損失" }}
        series={[{ id: "iso", name: { en: "same budget, every size", ja: "同じ予算、さまざまな大きさ" }, tone: 1, y: (x: number) => lossAt(l, c, x) }]}
      >
        {(f) => (
          <>
            <g style={{ stroke: toneColor(2) }} fill="none">
              <circle cx={f.x(best.n)} cy={f.y(low)} r={8} strokeWidth={3} />
            </g>
            <g style={{ fill: toneColor(3) }}>
              <circle cx={f.x(n)} cy={f.y(Math.min(mine, low + 0.6))} r={6} />
            </g>
          </>
        )}
      </Plot>
      <p className="pre-note">{t({ en: "Each size gets the tokens the budget leaves: D = C / 6N.", ja: "どの大きさのモデルも、予算の残りの分だけトークンを読みます。D = C / 6N です。" })}</p>
      <div className="pre-key">
        <span>
          <i className="dot" style={{ borderColor: toneColor(2) }} />
          {t({ en: "compute-optimal size", ja: "計算量最適な大きさ" })}
        </span>
        <span>
          <i className="dot" style={{ background: toneColor(3), borderColor: toneColor(3) }} />
          {t({ en: "your model", ja: "あなたのモデル" })}
        </span>
      </div>
      <Stats
        items={[
          { name: { en: "Your tokens D", ja: "あなたのトークン数 D" }, value: t({ en: `${short(d)}, ${(d / n).toFixed(d / n < 10 ? 1 : 0)} per parameter`, ja: `${short(d)}、1パラメータあたり${(d / n).toFixed(d / n < 10 ? 1 : 0)}` }) },
          { name: { en: "Optimum by this fit", ja: "この法則での最適" }, value: t({ en: `${short(best.n)} on ${short(best.d)}, ${(best.d / best.n).toFixed(0)} per parameter`, ja: `${short(best.n)}を${short(best.d)}で、1パラメータあたり${(best.d / best.n).toFixed(0)}` }) },
          { name: { en: "Optimum by the other fit", ja: "もう一方の法則での最適" }, value: t({ en: `${short(other.n)}, ${(other.d / other.n).toFixed(0)} per parameter`, ja: `${short(other.n)}、1パラメータあたり${(other.d / other.n).toFixed(0)}` }) },
          { name: { en: "Your loss above the optimum", ja: "最適との損失の差" }, value: `+${(mine - low).toFixed(3)}` },
        ]}
      />
      <Readout>
        {ratio > 1.6 ? (
          <T
            en={`Your model is ${ratio.toFixed(1)} times larger than this fit's optimum, so it reads only ${(d / n).toFixed(1)} tokens per parameter. The same compute spent on a smaller model trained longer would reach a loss ${(mine - low).toFixed(3)} lower.`}
            ja={`あなたのモデルは、この法則での最適より${ratio.toFixed(1)}倍大きいので、1パラメータあたり${(d / n).toFixed(1)}トークンしか読めません。同じ計算量を、もっと小さなモデルを長く学習させることに使えば、損失は${(mine - low).toFixed(3)}低くなります。`}
          />
        ) : ratio < 1 / 1.6 ? (
          <T
            en={`Your model is ${(1 / ratio).toFixed(1)} times smaller than the optimum and reads ${(d / n).toFixed(0)} tokens per parameter. For this budget its loss is ${(mine - low).toFixed(3)} higher, but every answer it gives later costs ${(1 / ratio).toFixed(1)} times less to compute.`}
            ja={`あなたのモデルは最適より${(1 / ratio).toFixed(1)}倍小さく、1パラメータあたり${(d / n).toFixed(0)}トークンを読みます。この予算での損失は${(mine - low).toFixed(3)}高くなりますが、あとで答えを1つ出すたびの計算量は${(1 / ratio).toFixed(1)}分の1で済みます。`}
          />
        ) : (
          <T en="Your model is close to this fit's optimum: near the bottom, the curve is so flat that a size 1.6 times off costs little." ja="あなたのモデルは、この法則での最適に近い大きさです。底の近くでは曲線がとても平らなので、大きさが1.6倍ずれても、損はわずかです。" />
        )}
      </Readout>
    </div>
  );
}
