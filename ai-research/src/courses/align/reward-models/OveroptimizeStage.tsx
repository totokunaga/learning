import { useMemo, useState } from "react";
import { Choice, Plot, Readout, Slider, Stats } from "../../../components/viz";
import { T, type Bi } from "../../../i18n";
import { BETAS, optimize, peak, STEPS, words, type Beta } from "./goodhart";

/** Keys that are not plain integers, so the options keep their order. */
type Key = `b${Beta}`;
const BETA_NAMES = Object.fromEntries(BETAS.map((b) => [`b${b}`, { en: `β = ${b}`, ja: `β = ${b}` }])) as Readonly<Record<Key, Bi>>;

export function OveroptimizeStage() {
  const [key, setKey] = useState<Key>("b0");
  const beta = Number(key.slice(1)) as Beta;
  const [step, setStep] = useState(0);
  const run = useMemo(() => optimize(beta), [beta]);
  const best = peak(run);
  const now = run[step]!;
  const start = run[0]!;

  return (
    <div>
      <Choice label={{ en: "KL penalty", ja: "KLペナルティ" }} options={BETA_NAMES} value={key} onChange={setKey} />
      <Slider label={{ en: "Training steps", ja: "学習のステップ数" }} value={step} min={0} max={STEPS} step={5} onChange={setStep} />
      <Plot
        x={[0, STEPS]}
        y={[-3, 8]}
        height={240}
        xLabel={{ en: "training steps", ja: "学習のステップ数" }}
        yLabel={{ en: "average reward of the policy's answers", ja: "方策の答えの平均報酬" }}
        label={{ en: "The reward model's score and the true quality of the policy's answers over training", ja: "学習中の、報酬モデルの点数と、方策の答えの本当の質" }}
        series={[
          { id: "proxy", name: { en: "reward model's score (proxy)", ja: "報酬モデルの点数（代理）" }, tone: 1, y: run.map((p) => [p.step, p.proxy] as const) },
          { id: "gold", name: { en: "true quality (gold)", ja: "本当の質（ゴールド）" }, tone: 2, y: run.map((p) => [p.step, p.gold] as const), dashed: true },
        ]}
      >
        {(f) => (
          <>
            <g className="rm-now">
              <line x1={f.x(step)} x2={f.x(step)} y1={f.top} y2={f.bottom} />
            </g>
            <g className="rm-peak">
              <circle cx={f.x(best.step)} cy={f.y(best.gold)} r={5} />
            </g>
          </>
        )}
      </Plot>
      <Stats
        items={[
          { name: { en: "reward model's score", ja: "報酬モデルの点数" }, value: now.proxy.toFixed(2) },
          { name: { en: "true quality", ja: "本当の質" }, value: now.gold.toFixed(2) },
          { name: { en: "KL from the start, nats", ja: "最初からのKL（ナット）" }, value: now.kl.toFixed(2) },
          { name: { en: "average answer length", ja: "答えの平均の長さ" }, value: <T en={`${words(now.length)} words`} ja={`${words(now.length)}語`} /> },
        ]}
      />
      <Readout>
        {step === 0 ? (
          <T
            en={`Before training, answers average ${words(start.length)} words and the true quality is ${start.gold.toFixed(2)}. Drag the steps forward and watch both lines.`}
            ja={`学習の前、答えは平均${words(start.length)}語で、本当の質は${start.gold.toFixed(2)}です。ステップを進めて、2本の線を見てみましょう。`}
          />
        ) : step <= best.step ? (
          <T
            en={`So far neither line has turned down. The policy writes more helpful answers, and somewhat longer ones. The true quality is ${now.gold.toFixed(2)}, and its best point, the dot, comes at step ${best.step}.`}
            ja={`ここまでは、どちらの線も下がり始めていません。方策はより役に立つ答えを、少し長めに書くようになりました。本当の質は${now.gold.toFixed(2)}です。その最高点はステップ${best.step}にあり、グラフでは丸印で示しています。`}
          />
        ) : beta === 0 ? (
          <T
            en={`Past step ${best.step}, the reward model's score keeps climbing to ${now.proxy.toFixed(2)}, but the true quality falls to ${now.gold.toFixed(2)}. Answers now average ${words(now.length)} words, because the policy found that length pays. This is Goodhart's law at work. Try a KL penalty.`}
            ja={`ステップ${best.step}を過ぎると、報酬モデルの点数は${now.proxy.toFixed(2)}まで上がり続けますが、本当の質は${now.gold.toFixed(2)}まで下がります。答えは平均${words(now.length)}語になりました。方策は、長くすれば得をすると見つけたのです。これが、グッドハートの法則が働いている様子です。KLペナルティを試してみましょう。`}
          />
        ) : (
          <T
            en={`With β = ${beta}, the penalty slows the policy down. It is ${now.kl.toFixed(2)} nats of KL from where it started, and the score rises only slowly, to ${now.proxy.toFixed(2)}. The true quality is ${now.gold.toFixed(2)}, still close to its best of ${best.gold.toFixed(2)}. Too small a β lets it run away, and too large a β stops it early.`}
            ja={`β = ${beta}では、ペナルティが方策の動きを遅くします。方策は出発点からKLで${now.kl.toFixed(2)}ナット離れ、点数はゆっくりとしか上がらず、今は${now.proxy.toFixed(2)}です。本当の質は${now.gold.toFixed(2)}で、最高点の${best.gold.toFixed(2)}にまだ近いままです。βが小さすぎると暴走し、大きすぎると早く止まりすぎます。`}
          />
        )}
      </Readout>
    </div>
  );
}
