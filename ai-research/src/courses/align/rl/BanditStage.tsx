import { useMemo, useState } from "react";
import { Plot, Readout, Slider, Stats, percent } from "../../../components/viz";
import { T } from "../../../i18n";
import { curve, MEANS, RUNS, STEPS } from "./bandit";


export function BanditStage() {
  const [offset, setOffset] = useState(0);
  const [plain, base] = useMemo(() => [curve("plain", offset), curve("baseline", offset)], [offset]);
  const points = (c: number[]) => c.map((y, i) => [i + 1, y] as const);
  const [endPlain, endBase] = [plain.best.at(-1)!, base.best.at(-1)!];

  return (
    <div>
      <p className="rl-arms">
        {MEANS.map((m, i) => (
          <span key={i} className={i === 1 ? "rl-arm best" : "rl-arm"}>
            <T en={`arm ${i + 1}: ${m + offset} on average`} ja={`アーム${i + 1}：平均${m + offset}`} />
          </span>
        ))}
      </p>
      <Slider label={{ en: "Added to every reward", ja: "すべての報酬に足す数" }} value={offset} min={0} max={20} step={1} onChange={setOffset} />
      <Plot
        x={[0, STEPS]}
        y={[0, 1]}
        height={240}
        xLabel={{ en: "pulls", ja: "引いた回数" }}
        yLabel={{ en: "chance of pulling arm 2", ja: "アーム2を引く確率" }}
        yFormat={percent}
        label={{ en: `The chance of pulling the best arm over ${STEPS} pulls, averaged over ${RUNS} runs, with and without a baseline`, ja: `${STEPS}回引く間の、いちばんよいアームを引く確率。${RUNS}回の試行の平均で、ベースラインありとなしを比べる` }}
        series={[
          { id: "plain", name: { en: "no baseline", ja: "ベースラインなし" }, tone: 2, y: points(plain.best), dashed: true },
          { id: "base", name: { en: "with a baseline", ja: "ベースラインあり" }, tone: 1, y: points(base.best) },
        ]}
      />
      <Stats
        items={[
          { name: { en: "arm 2 at the end, no baseline", ja: "最後のアーム2の確率（なし）" }, value: percent(endPlain) },
          { name: { en: "arm 2 at the end, with baseline", ja: "最後のアーム2の確率（あり）" }, value: percent(endBase) },
          { name: { en: `runs stuck on a worse arm, of ${RUNS}`, ja: `悪いアームに固まった試行（${RUNS}回中）` }, value: `${plain.stuck} / ${base.stuck}` },
          { name: { en: "typical multiplier, R or R − b", ja: "掛ける数の典型的な大きさ（Rか、R − b）" }, value: `${plain.spread.toFixed(1)} / ${base.spread.toFixed(1)}` },
        ]}
      />
      <Readout>
        {offset === 0 ? (
          <T
            en={`Both learn. Without a baseline, every update is multiplied by the reward itself, typically about ${plain.spread.toFixed(1)} in size, so even a bad pull is pushed up a little. Subtracting the running average b makes the multiplier positive for a pull that did better than usual and negative for one that did worse, typically only about ${base.spread.toFixed(1)} in size, and arm 2 reaches ${percent(endBase)} against ${percent(endPlain)}.`}
            ja={`どちらも学習します。ベースラインがないと、更新には報酬そのもの（典型的な大きさは約${plain.spread.toFixed(1)}）が掛かるので、悪いアームを引いたときでも、そのアームを少し押し上げてしまいます。移動平均bを引けば、掛ける数は、いつもよりよい結果なら正、悪い結果なら負になり、その典型的な大きさも約${base.spread.toFixed(1)}にとどまります。アーム2の確率は、ベースラインなしの${percent(endPlain)}に対して、${percent(endBase)}まで上がります。`}
          />
        ) : (
          <T
            en={`Every reward is now ${offset} higher, so every pull looks good, and whatever arm is pulled gets pushed up hard. Without a baseline, ${plain.stuck} of ${RUNS} runs lock onto a worse arm, and arm 2 ends at ${percent(endPlain)}. With the baseline, R − b is the same as before, so its line has not moved at all: ${percent(endBase)}.`}
            ja={`すべての報酬が${offset}だけ高くなったので、どのアームを引いてもよい結果に見えます。そのため、引いたアームが何であれ、強く押し上げられます。ベースラインがないと、${RUNS}回中${plain.stuck}回の試行が悪いアームに固まり、アーム2は最後に${percent(endPlain)}です。ベースラインがあれば、R − bは前と同じなので、線はまったく動きません。${percent(endBase)}のままです。`}
          />
        )}
      </Readout>
    </div>
  );
}
