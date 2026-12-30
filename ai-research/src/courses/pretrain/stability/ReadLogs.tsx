import { useState } from "react";
import { T, useT, type Bi } from "../../../i18n";
import { Choice, Plot, Readout, Stats, toneColor, type Frame } from "../../../components/viz";
import "../shared/pretrain.css";
import { FP16_MAX, KINDS, LOGS, STEPS, type Kind } from "./logs";

const RUNS = { "0": { en: "Run A", ja: "記録A" }, "1": { en: "Run B", ja: "記録B" }, "2": { en: "Run C", ja: "記録C" }, "3": { en: "Run D", ja: "記録D" }, "4": { en: "Run E", ja: "記録E" } } as const;
type RunId = keyof typeof RUNS;

const DIAGNOSIS: Readonly<Record<Kind, { name: Bi; sign: Bi; fix: Bi }>> = {
  spike: {
    name: { en: "A loss spike that recovered", ja: "自然に戻った損失スパイク" },
    sign: {
      en: "The loss jumps once and is back within a few hundred steps, and the gradient norm jumps at the same moment.",
      ja: "損失が一度だけ跳ね上がり、数百ステップで元に戻ります。勾配ノルムも同じ瞬間に跳ね上がっています。",
    },
    fix: {
      en: "Keep training and keep watching. If spikes come back, restart from a checkpoint before the spike and skip the batches around it, as PaLM did, or lower the learning rate.",
      ja: "学習を続けて、様子を見守ります。スパイクが何度も起きるなら、PaLMのように、スパイクより前のチェックポイントから再開してその前後のバッチを飛ばすか、学習率を下げます。",
    },
  },
  diverge: {
    name: { en: "Divergence", ja: "発散" },
    sign: {
      en: "The gradient norm climbs for over a thousand steps before the loss moves. Then the loss rises faster and faster, and becomes NaN.",
      ja: "損失が動き出す1000ステップ以上前から、勾配ノルムが上がり続けています。そのあと損失がどんどん速く上がり、NaNになります。",
    },
    fix: {
      en: "Restart from a checkpoint taken before the gradient norm began to climb, with a lower learning rate. That is what the OPT-175B team did.",
      ja: "勾配ノルムが上がり始める前のチェックポイントから、学習率を下げて再開します。OPT-175Bのチームも、そうしました。",
    },
  },
  overfit: {
    name: { en: "Overfitting to repeated data", ja: "繰り返したデータへの過学習" },
    sign: {
      en: "The training loss keeps falling while the validation loss turns and rises. The gradient norm and the activations look normal.",
      ja: "学習データの損失は下がり続けているのに、検証データの損失は向きを変えて上がっています。勾配ノルムと活性化はふつうです。",
    },
    fix: {
      en: "This is not instability. The model has seen the same data too often. Keep the checkpoint with the lowest validation loss, and find more data so that less of it repeats.",
      ja: "これは不安定さではなく、モデルが同じデータを何度も見すぎているのです。検証データの損失がいちばん低いチェックポイントを保持し、繰り返しが減るようにデータを増やします。",
    },
  },
  slow: {
    name: { en: "A learning rate that is too low", ja: "低すぎる学習率" },
    sign: {
      en: "Nothing breaks, but after 10,000 steps the loss has barely left its starting value, and the gradient norm stays flat.",
      ja: "何も壊れていませんが、10,000ステップたっても損失は最初の値からほとんど動いておらず、勾配ノルムも平らなままです。",
    },
    fix: {
      en: "Check the learning rate in the log first, because a schedule bug that never leaves warmup looks the same. Then run a few short tests with higher rates.",
      ja: "まず記録で学習率を確かめます。ウォームアップから抜け出さないスケジュールのバグでも、同じように見えるからです。そのうえで、学習率を上げた短い試験的な学習をいくつか行います。",
    },
  },
  overflow: {
    name: { en: "A number too large for fp16", ja: "fp16に収まらない大きな数" },
    sign: {
      en: "The loss and the gradient norm look healthy until the step where both become NaN. Only the largest activation warned you, as it climbed toward 65,504.",
      ja: "損失と勾配ノルムは、両方がNaNになるステップまで健全に見えます。前もって危険を知らせていたのは、65,504に向かって上がっていった活性化の最大値だけです。",
    },
    fix: {
      en: "Find the layer whose values grew, and train in bf16, which reaches as far as fp32, or keep that layer in fp32. If attention logits are the ones growing, QK-norm stops them.",
      ja: "値が大きくなった層を探し、fp32と同じ範囲まで表せるbf16で学習するか、その層だけfp32で計算します。大きくなっているのがアテンションのロジットなら、QK正規化で抑えられます。",
    },
  },
};

function NanMark({ f, at }: { f: Frame; at: number | null }) {
  if (at === null) return null;
  return (
    <>
      <line className="viz-axis" x1={f.x(at)} x2={f.x(at)} y1={f.top} y2={f.bottom} strokeDasharray="4 4" />
      <text x={f.x(at) + 6} y={f.top + 14} fontWeight={700}>
        NaN
      </text>
    </>
  );
}

export function ReadLogs() {
  const t = useT();
  const [at, setAt] = useState<RunId>("0");
  const [answers, setAnswers] = useState<Readonly<Partial<Record<RunId, Kind>>>>({});
  const log = LOGS[Number(at)]!;
  const answer = answers[at];
  const solved = (Object.keys(answers) as RunId[]).filter((k) => answers[k] === LOGS[Number(k)]!.kind).length;
  const right = answer === log.kind;
  const labels = Object.fromEntries(
    (Object.keys(RUNS) as RunId[]).map((k) => [k, answers[k] === LOGS[Number(k)]!.kind ? { en: `${RUNS[k].en} ✓`, ja: `${RUNS[k].ja} ✓` } : RUNS[k]]),
  ) as Record<RunId, Bi>;

  return (
    <div>
      <Choice label={{ en: "Log", ja: "記録" }} options={labels} value={at} onChange={setAt} />
      <div className="pre-cap">{t({ en: "Loss (made-up numbers)", ja: "損失（架空の数値）" })}</div>
      <Plot
        x={[0, STEPS]}
        y={[1.5, 6.5]}
        height={200}
        xLabel={{ en: "Step", ja: "ステップ" }}
        yLabel={{ en: "Loss", ja: "損失" }}
        label={{ en: "Training and validation loss of a made-up run", ja: "架空の学習の、学習データと検証データでの損失" }}
        series={[
          { id: "train", name: { en: "training loss", ja: "学習データの損失" }, tone: 1, y: log.loss },
          { id: "val", name: { en: "validation loss", ja: "検証データの損失" }, tone: 2, y: log.val },
        ]}
      >
        {(f) => (
          <>
            <g style={{ fill: toneColor(2) }}>
              {log.val.map(([x, y]) => (
                <circle key={x} cx={f.x(x)} cy={f.y(y)} r={3.5} />
              ))}
            </g>
            <NanMark f={f} at={log.nanAt} />
          </>
        )}
      </Plot>
      <div className="pre-two">
        <div>
          <div className="pre-cap">{t({ en: "Gradient norm", ja: "勾配ノルム" })}</div>
          <Plot
            x={[0, STEPS]}
            y={[0.1, 30]}
            yScale="log"
            height={170}
            xLabel={{ en: "Step", ja: "ステップ" }}
            yLabel={{ en: "Gradient norm", ja: "勾配ノルム" }}
            label={{ en: "Gradient norm of a made-up run, on a log scale", ja: "架空の学習の勾配ノルム（対数目盛り）" }}
            series={[{ id: "norm", name: { en: "gradient norm", ja: "勾配ノルム" }, tone: 3, y: log.norm }]}
          >
            {(f) => <NanMark f={f} at={log.nanAt} />}
          </Plot>
        </div>
        <div>
          <div className="pre-cap">{t({ en: "Largest activation", ja: "活性化の最大値" })}</div>
          <Plot
            x={[0, STEPS]}
            y={[100, 300_000]}
            yScale="log"
            height={170}
            xLabel={{ en: "Step", ja: "ステップ" }}
            yLabel={{ en: "Largest value", ja: "最大値" }}
            label={{ en: "The largest activation in the network of a made-up run, on a log scale", ja: "架空の学習で、ネットワークの中の活性化の最大値（対数目盛り）" }}
            series={[
              { id: "act", name: { en: "largest activation", ja: "活性化の最大値" }, tone: 5, y: log.activation },
              { id: "fp16", name: { en: "fp16 limit, 65,504", ja: "fp16の上限 65,504" }, tone: 4, y: () => FP16_MAX, dashed: true },
            ]}
          >
            {(f) => <NanMark f={f} at={log.nanAt} />}
          </Plot>
        </div>
      </div>
      <div className="st-answers" role="group" aria-label={t({ en: "Your diagnosis", ja: "あなたの診断" })}>
        <span className="viz-choice-label">{t({ en: "What happened?", ja: "何が起きた？" })}</span>
        {KINDS.map((k) => (
          <button
            key={k}
            type="button"
            aria-pressed={answer === k}
            className={answer === k ? (k === log.kind ? "viz-pill on st-right" : "viz-pill st-wrong") : "viz-pill"}
            onClick={() => setAnswers((a) => ({ ...a, [at]: k }))}
          >
            {answer === k ? (k === log.kind ? "✓ " : "✕ ") : ""}
            {t(DIAGNOSIS[k].name)}
          </button>
        ))}
      </div>
      <Stats
        items={[
          { name: { en: "Logs diagnosed", ja: "診断できた記録" }, value: `${solved} / ${LOGS.length}` },
          { name: { en: "Steps shown", ja: "表示しているステップ" }, value: log.nanAt === null ? STEPS.toLocaleString("en") : t({ en: `NaN at ${log.nanAt.toLocaleString("en")}`, ja: `${log.nanAt.toLocaleString("en")}ステップ目でNaN` }) },
        ]}
      />
      <Readout>
        {answer === undefined ? (
          <T en="Read all three charts, then pick the story that explains them. Each story fits exactly one of the five logs." ja="3つのグラフをすべて読んでから、それを説明できる診断を選びましょう。どの診断も、5つの記録のうちちょうど1つに当てはまります。" />
        ) : right ? (
          <>
            <T en="Right. " ja="正解です。" />
            <T {...DIAGNOSIS[log.kind].sign} /> <T {...DIAGNOSIS[log.kind].fix} />
          </>
        ) : (
          <>
            <T en="Not this one. Here is what that story would look like: " ja="これではありません。その診断なら、記録はこう見えるはずです。" />
            <T {...DIAGNOSIS[answer].sign} />
          </>
        )}
      </Readout>
    </div>
  );
}
