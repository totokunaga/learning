import { useState } from "react";
import { T, useT, type Bi } from "../../../i18n";
import { Choice, Plot, Readout, Slider, Stats, useRun } from "../../../components/viz";
import { LossPlot } from "../shared/LossPlot";
import { BASE, rateAt, train, valPoints, type Decay, type Point, type Schedule } from "../shared/run";
import { verdict } from "./schedule";
import "../shared/pretrain.css";

const PEAKS = [0.001, 0.002, 0.003, 0.005, 0.01, 0.02, 0.03, 0.05, 0.1] as const;
const DECAYS: Readonly<Record<Decay, Bi>> = {
  constant: { en: "Constant", ja: "一定" },
  cosine: { en: "Cosine to 10%", ja: "コサインで10%まで" },
  linear: { en: "Straight line to 10%", ja: "直線で10%まで" },
};
const STEPS = BASE.steps;
type Result = { schedule: Schedule; log: readonly Point[]; val: number };

export function ShapeSchedule() {
  const t = useT();
  const [peakAt, setPeakAt] = useState(4);
  const [warmup, setWarmup] = useState(30);
  const [decay, setDecay] = useState<Decay>("cosine");
  const [last, setLast] = useState<Result | null>(null);
  const [before, setBefore] = useState<Result | null>(null);
  const play = useRun<Point>(25);
  const schedule: Schedule = { peak: PEAKS[peakAt]!, warmup, decay, floor: 0.1 };
  const shown = play.past;
  const now = play.frame;
  const done = last !== null && !play.running;
  const said = last && verdict(last.schedule, last.val);

  const go = () => {
    const r = train({ ...BASE, schedule });
    const result = { schedule, log: r.log, val: r.log.at(-1)!.val! };
    setBefore(last);
    setLast(result);
    play.start(r.log.filter((p) => p.step % 5 === 0));
  };
  const top = Math.max(PEAKS[peakAt]!, ...(last ? [last.schedule.peak] : [])) * 1.12;

  return (
    <div>
      <div className="controls">
        <Slider label={{ en: "Peak learning rate", ja: "最大の学習率" }} value={peakAt} min={0} max={PEAKS.length - 1} step={1} format={(i) => String(PEAKS[i])} onChange={setPeakAt} />
        <Slider label={{ en: "Warmup steps", ja: "ウォームアップのステップ数" }} value={warmup} min={0} max={200} step={10} onChange={setWarmup} />
      </div>
      <Choice label={{ en: "After warmup", ja: "ウォームアップのあと" }} options={DECAYS} value={decay} onChange={setDecay} />
      <div className="controls">
        <button type="button" className="btn primary" disabled={play.running} onClick={go}>
          <T en={`Train ${STEPS} steps with this schedule`} ja={`このスケジュールで${STEPS}ステップ学習する`} />
        </button>
      </div>
      <div className="pre-cap">{t({ en: "Learning rate at each step", ja: "各ステップの学習率" })}</div>
      <Plot
        x={[0, STEPS]}
        y={[0, top]}
        height={150}
        xLabel={{ en: "Step", ja: "ステップ" }}
        yLabel={{ en: "Learning rate", ja: "学習率" }}
        label={{ en: "The learning-rate schedule you chose", ja: "選んだ学習率のスケジュール" }}
        series={[
          { id: "plan", name: { en: "your schedule", ja: "選んだスケジュール" }, tone: 1, y: (s) => rateAt(schedule, Math.max(0, Math.round(s)), STEPS) },
        ]}
      >
        {(f) => now && <circle cx={f.x(now.step)} cy={f.y(now.rate)} r={5} style={{ fill: "var(--text)" }} />}
      </Plot>
      <div className="pre-cap">{t({ en: "Loss of the run", ja: "学習中の損失" })}</div>
      <LossPlot
        log={shown}
        y={[1.6, 3.6]}
        window={6}
        label={{ en: "Training and validation loss of the small model", ja: "小さなモデルの、学習データと検証データでの損失" }}
        extra={before ? [{ id: "before", name: { en: "validation loss, run before", ja: "前回の検証データの損失" }, tone: 4, y: valPoints(before.log), dashed: true }] : []}
      />
      <Stats
        items={[
          { name: { en: "Validation loss now", ja: "現在の検証データの損失" }, value: shown.length ? (valPoints(shown).at(-1)?.[1].toFixed(3) ?? "–") : "–" },
          { name: { en: "Run before", ja: "前回" }, value: before ? before.val.toFixed(3) : "–" },
          { name: { en: "Learning rate now", ja: "現在の学習率" }, value: now ? now.rate.toPrecision(2) : "–" },
        ]}
      />
      <Readout>
        {!last ? (
          <T en="Press the button to train the model in your browser. It reads letters of Alice's Adventures in Wonderland, in English." ja="ボタンを押すと、ブラウザの中でモデルを学習させます。モデルは、英語の『不思議の国のアリス』の文字を読みます。" />
        ) : !done ? (
          <T en={`Training. Step ${now?.step ?? 0} of ${STEPS}.`} ja={`学習中です（${STEPS}ステップ中${now?.step ?? 0}ステップ目）。`} />
        ) : (
          <>
            <T en={`Final validation loss: ${last.val.toFixed(3)}. `} ja={`最後の検証データの損失は${last.val.toFixed(3)}です。`} />
            {before && (
              <T
                en={last.val < before.val - 0.005 ? `That beats the run before by ${(before.val - last.val).toFixed(3)}. ` : last.val > before.val + 0.005 ? `That is worse than the run before by ${(last.val - before.val).toFixed(3)}. ` : "About the same as the run before. "}
                ja={last.val < before.val - 0.005 ? `前回より${(before.val - last.val).toFixed(3)}よくなりました。` : last.val > before.val + 0.005 ? `前回より${(last.val - before.val).toFixed(3)}悪くなりました。` : "前回とほぼ同じです。"}
              />
            )}
            {said === "slow" ? (
              <T en="The steps are small, so after 600 steps the loss is still falling. This run is too slow, not unstable." ja="ステップ幅が小さいので、600ステップたっても損失はまだ下がり続けています。不安定なのではなく、遅すぎるのです。" />
            ) : said === "unsettled" ? (
              <T en="The rate is so high that the model never settles. The page on training stability shows what goes wrong." ja="学習率が高すぎて、モデルが落ち着きません。何が起きているかは、学習の安定性のページで見ていきます。" />
            ) : said === "bouncing" ? (
              <T en="With a constant rate the loss stops falling and bounces around one level. Try a decay at the same peak." ja="学習率が一定のままだと、損失はある高さで上下するだけで、下がらなくなります。同じ最大値のまま、減衰を試してみましょう。" />
            ) : said === "flat" ? (
              <T
                en="The rate stays the same to the end, so there is no extra drop in the last third. At a peak this low that costs little, because the steps are already short. The gap opens at higher peaks."
                ja="学習率が最後まで変わらないので、最後の3分の1で損失がもう一段下がることはありません。ただし、最大値がこれくらい低ければ、ステップ幅がもともと小さいので、その差はわずかです。差が開くのは、最大値がもっと高いときです。"
              />
            ) : (
              <T en="Watch the last third of the run: as the rate falls, the loss drops a little more." ja="最後の3分の1に注目しましょう。学習率が下がるにつれて、損失がもう一段下がります。" />
            )}
          </>
        )}
      </Readout>
    </div>
  );
}
