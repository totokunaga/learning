import { useState } from "react";
import { T, useT, type Bi } from "../../../i18n";
import { Choice, Plot, Readout, Slider, Stats, toneColor, type Point as XY } from "../../../components/viz";
import { useRun } from "../../ml/shared/useRun";
import { BASE, type Point } from "../shared/run";
import { smooth } from "../shared/smooth";
import "../shared/pretrain.css";
import { attempts, LETTER_LOSS, PEAKS, type Attempt, type Outcome } from "./breaking";

const WARM: Readonly<Record<"0" | "100" | "300", Bi>> = {
  "0": { en: "None", ja: "なし" },
  "100": { en: "100 steps", ja: "100ステップ" },
  "300": { en: "300 steps", ja: "300ステップ" },
};
const LETTERS = ["A", "B", "C", "D"] as const;
const OUTCOME: Readonly<Record<Outcome, Bi>> = {
  learned: { en: "learned", ja: "成功" },
  worse: { en: "learned less", ja: "伸び悩み" },
  broke: { en: "broke", ja: "壊れた" },
};
const TOP = 5;
const STEPS = BASE.steps;
type Result = { peak: number; warmup: number; runs: readonly Attempt[] };

const valPoints = (log: readonly Point[]): XY[] => log.filter((p) => p.val !== null).map((p) => [p.step, p.val!] as const);

export function BreakRun() {
  const t = useT();
  const [peakAt, setPeakAt] = useState(1);
  const [warm, setWarm] = useState<keyof typeof WARM>("0");
  const [result, setResult] = useState<Result | null>(null);
  const [shown, setShown] = useState(0);
  const [busy, setBusy] = useState(false);
  const play = useRun<Point>(25);
  const peak = PEAKS[peakAt]!;

  const go = () => {
    setBusy(true);
    // Let the button show that it is working before four runs block the page for about a second.
    setTimeout(() => {
      const runs = attempts(peak, Number(warm));
      setResult({ peak, warmup: Number(warm), runs });
      setShown(0);
      play.start(runs[0]!.log.filter((p) => p.step % 5 === 0));
      setBusy(false);
    }, 30);
  };
  const pick = (i: number) => {
    if (!result) return;
    setShown(i);
    play.start(result.runs[i]!.log.filter((p) => p.step % 5 === 0));
  };

  const past = play.past;
  const now = play.frame;
  const done = result !== null && !play.running;
  const run = result?.runs[shown];
  const loss = smooth(
    past.map((p) => Math.min(p.loss, TOP + 1)),
    5,
  ).map((v, i) => [past[i]!.step, v] as const);
  const broke = result ? result.runs.filter((r) => r.outcome === "broke").length : 0;
  const highest = run ? Math.max(...run.log.slice(10).map((p) => p.loss)) : 0;

  return (
    <div>
      <div className="controls">
        <Slider label={{ en: "Peak learning rate", ja: "最大の学習率" }} value={peakAt} min={0} max={PEAKS.length - 1} step={1} format={(i) => String(PEAKS[i])} onChange={setPeakAt} />
      </div>
      <Choice label={{ en: "Warmup", ja: "ウォームアップ" }} options={WARM} value={warm} onChange={setWarm} />
      <div className="controls">
        <button type="button" className="btn primary" disabled={busy || play.running} onClick={go}>
          {busy ? <T en="Training…" ja="学習中…" /> : <T en="Train from 4 random starts" ja="4つのランダムな初期値から学習する" />}
        </button>
      </div>
      {result && (
        <p className="pre-note">
          {t({
            en: `Results for a peak of ${result.peak} with ${result.warmup === 0 ? "no warmup" : `${result.warmup} warmup steps`}. Pick a start to see its run.`,
            ja: `最大の学習率${result.peak}、ウォームアップ${result.warmup === 0 ? "なし" : `${result.warmup}ステップ`}の結果です。初期値を選ぶと、その学習を表示します。`,
          })}
        </p>
      )}
      {result && (
        <div className="st-starts" role="radiogroup" aria-label={t({ en: "Which start to show", ja: "表示する初期値" })}>
          {result.runs.map((r, i) => (
            <button key={r.seed} type="button" role="radio" aria-checked={i === shown} className={`st-start st-${r.outcome}${i === shown ? " on" : ""}`} onClick={() => pick(i)}>
              <b>{LETTERS[i]}</b>
              <span>{r.outcome === "broke" ? "✕" : r.outcome === "worse" ? "△" : "✓"} {t(OUTCOME[r.outcome])}</span>
              <span>{r.val.toFixed(2)}</span>
            </button>
          ))}
        </div>
      )}
      <div className="pre-two">
        <div>
          <div className="pre-cap">{t({ en: `Loss of start ${LETTERS[shown]}`, ja: `初期値${LETTERS[shown]}の損失` })}</div>
          <Plot
            x={[0, STEPS]}
            y={[1.8, TOP]}
            height={230}
            xLabel={{ en: "Step", ja: "ステップ" }}
            yLabel={{ en: "Loss", ja: "損失" }}
            label={{ en: "Training and validation loss of one run", ja: "1回の学習の、学習データと検証データでの損失" }}
            series={[
              { id: "train", name: { en: "training loss, smoothed", ja: "学習データの損失（平滑化）" }, tone: 1, y: loss },
              { id: "val", name: { en: "validation loss", ja: "検証データの損失" }, tone: 2, y: valPoints(past) },
              { id: "letters", name: { en: "guessing letters by frequency", ja: "文字の頻度だけで当てる" }, tone: 4, y: () => LETTER_LOSS, dashed: true },
            ]}
          >
            {(f) => (
              <g style={{ fill: toneColor(2) }}>
                {valPoints(past).map(([x, y]) => (
                  <circle key={x} cx={f.x(x)} cy={f.y(y)} r={4} />
                ))}
              </g>
            )}
          </Plot>
        </div>
        <div>
          <div className="pre-cap">{t({ en: "Gradient norm, before clipping", ja: "クリッピング前の勾配ノルム" })}</div>
          <Plot
            x={[0, STEPS]}
            y={[0.05, 200]}
            yScale="log"
            height={230}
            xLabel={{ en: "Step", ja: "ステップ" }}
            yLabel={{ en: "Gradient norm", ja: "勾配ノルム" }}
            label={{ en: "Length of the gradient at each step, on a log scale", ja: "各ステップの勾配の長さ（対数目盛り）" }}
            series={[
              { id: "norm", name: { en: "gradient norm", ja: "勾配ノルム" }, tone: 3, y: past.map((p) => [p.step, Math.max(0.05, p.norm)] as const) },
              { id: "clip", name: { en: "clipped above 1", ja: "1を超えたら切り詰める" }, tone: 4, y: () => 1, dashed: true },
            ]}
          />
        </div>
      </div>
      <Stats
        items={[
          { name: { en: "Final validation loss", ja: "最後の検証データの損失" }, value: done && run ? run.val.toFixed(3) : "–" },
          { name: { en: "Hidden neurons still firing", ja: "まだ発火する隠れ層のニューロン" }, value: done && run ? `${Math.round(run.alive * BASE.shape.hidden)} / ${BASE.shape.hidden}` : "–" },
          { name: { en: "Highest training loss", ja: "学習データの損失の最大値" }, value: done && run ? (Number.isFinite(highest) ? highest.toFixed(1) : "∞") : "–" },
          { name: { en: "Starts that broke", ja: "壊れた初期値" }, value: done ? `${broke} / 4` : "–" },
        ]}
      />
      <Readout>
        {!result ? (
          <T
            en="Press the button. Your browser trains the small letter model four times with the same settings, each from a different random start."
            ja="ボタンを押すと、ブラウザの中で小さな文字モデルを、同じ設定のまま、別々のランダムな初期値から4回学習させます。"
          />
        ) : !done ? (
          <T en={`Showing start ${LETTERS[shown]}. Step ${now?.step ?? 0} of ${STEPS}.`} ja={`初期値${LETTERS[shown]}を表示中です。${STEPS}ステップ中${now?.step ?? 0}ステップ目です。`} />
        ) : (
          <Verdict result={result} broke={broke} run={run!} letter={LETTERS[shown]!} />
        )}
      </Readout>
    </div>
  );
}

function Verdict({ result, broke, run, letter }: { result: Result; broke: number; run: Attempt; letter: string }) {
  const all = result.runs.every((r) => r.outcome === "learned");
  return (
    <>
      {run.outcome === "broke" && (
        <T
          en={`Start ${letter} broke: none of its 64 hidden neurons fires any more, so it can only guess each letter by how often it appears, at a loss of ${LETTER_LOSS.toFixed(2)}. `}
          ja={`初期値${letter}は壊れました。隠れ層の64個のニューロンがどれも発火しなくなったので、各文字がどれくらいよく出るかだけで当てるしかなく、損失は${LETTER_LOSS.toFixed(2)}です。`}
        />
      )}
      {all ? (
        <T en="All four starts learned. This rate is safe. Raise it one notch and train again." ja="4つとも学習できました。この学習率は安全です。1段階上げて、もう一度学習させましょう。" />
      ) : broke === 4 ? (
        result.warmup === 300 ? (
          <T en="Every start broke, even with a long warmup. Only a lower peak rate fixes this." ja="長いウォームアップを入れても、4つとも壊れました。直すには、最大の学習率を下げるしかありません。" />
        ) : (
          <T en="Every start broke. Try a longer warmup first, then a lower peak rate." ja="4つとも壊れました。まずウォームアップを長くし、だめなら最大の学習率を下げましょう。" />
        )
      ) : broke > 0 ? (
        <T
          en={`${broke} of 4 starts broke. Near the edge, luck decides: the same settings break from one start and survive from another. Add warmup, or lower the rate.`}
          ja={`4つのうち${broke}つが壊れました。限界の近くでは運しだいで、同じ設定でも、壊れる初期値と生き残る初期値があります。ウォームアップを入れるか、学習率を下げましょう。`}
        />
      ) : result.peak <= 0.003 ? (
        <T en="Nothing broke, but the steps are so small that the loss is still falling at step 600. Too low is slow, not unstable." ja="何も壊れませんでしたが、歩幅が小さすぎて、600ステップ目でも損失がまだ下がっています。低すぎる学習率は遅いだけで、不安定にはなりません。" />
      ) : (
        <T
          en="Nothing broke, but the loss ended higher than at 0.01 or 0.03. A rate that does not break the run can still cost loss."
          ja="何も壊れませんでしたが、損失は0.01や0.03のときより高く終わりました。学習が壊れない学習率でも、最後の損失が高くなることがあります。"
        />
      )}
    </>
  );
}
