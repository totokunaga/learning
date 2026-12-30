import { useMemo, useState } from "react";
import { Choice, Plot, Readout, Stats, type Tone } from "../../../components/viz";
import { T, useLang, useT, type Bi } from "../../../i18n";
import { Training } from "../../nlp/shared/Training";
import { merge, modelSize } from "../shared/tinyChat";
import { useTuned } from "../shared/useBase";
import { END } from "../shared/world";
import { adapterRuns, answerOf, baseUntouched, probeAnswers, probeQuestions, RANKS, STEPS, TARGETS, TOTAL_STEPS, trainedNumbers, withAdapter, type Rank, type Task } from "./adapters";

type Plug = "none" | Task;
const PLUGS: Readonly<Record<Plug, Bi>> = { none: { en: "none", ja: "なし" }, colors: { en: "colors", ja: "色" }, sounds: { en: "animal sounds", ja: "鳴き声" } };
const RANK_NAMES = Object.fromEntries(RANKS.map((r) => [String(r), { en: String(r), ja: String(r) }])) as Readonly<Record<`${Rank}`, Bi>>;
const TONE: Readonly<Record<Rank, Tone>> = { 1: 1, 2: 2, 4: 3, 8: 4 };

export function AdapterStage() {
  const lang = useLang();
  const t = useT();
  const [plug, setPlug] = useState<Plug>("colors");
  const [rank, setRank] = useState<Rank>(1);
  const [merged, setMerged] = useState(false);
  const task: Task = plug === "none" ? "colors" : plug;
  const { base, model: trained, progress } = useTuned(lang, `align-peft-${task}`, (b) => adapterRuns(b, task), TOTAL_STEPS);
  const adapter = trained?.runs.find((a) => a.rank === rank) ?? null;
  const view = useMemo(() => (plug === "none" || !adapter || !base ? base?.model ?? null : merged ? merge(adapter.model, adapter.lora) : withAdapter(adapter)), [plug, adapter, merged, base]);
  if (!base || !trained || !adapter || !view) return <Training progress={progress} />;

  const { world } = base;
  const questions = probeQuestions(world);
  const want = probeAnswers(world);
  const join = (ws: readonly string[]) => ws.join(lang === "ja" ? "" : " ");
  const total = modelSize(base.model);
  const trainedCount = plug === "none" ? 0 : trainedNumbers(adapter);
  const width = base.model.tokens.c;
  const extra = plug === "none" || merged ? 0 : TARGETS.length * base.model.blocks.length * rank * 2 * width;
  const untouched = baseUntouched(base, adapter);
  const answers = (["colors", "sounds"] as const).map((k) => ({ k, words: answerOf(view, world, questions[k]) }));
  const ok = (k: Task, words: readonly string[]) => words[0] === want[k] && words.includes(END);
  const last = adapter.curve.at(-1)![1];

  return (
    <div>
      <Choice label={{ en: "Adapter plugged in", ja: "つないだアダプター" }} options={PLUGS} value={plug} onChange={setPlug} />
      <Choice label={{ en: "Rank r", ja: "ランク r" }} options={RANK_NAMES} value={`${rank}`} onChange={(v) => setRank(Number(v) as Rank)} />
      <div className="pf-probes">
        {answers.map(({ k, words }) => (
          <div key={k} className="pf-probe">
            <span className="pf-q">
              <code>{"<|user|>"}</code> {join(questions[k])} <code>{"<|assistant|>"}</code>
            </span>
            <span className="pf-a">
              {words.map((w, i) => (
                <span key={i} className={w.startsWith("<|") ? "pf-chip special" : "pf-chip"}>
                  {w}
                </span>
              ))}
              <b className={ok(k, words) ? "pf-mark good" : "pf-mark bad"}>{ok(k, words) ? "✓" : "✗"}</b>
            </span>
          </div>
        ))}
      </div>
      <Plot
        x={[0, STEPS]}
        y={[0.005, 20]}
        yScale="log"
        height={210}
        xLabel={{ en: "training steps", ja: "学習のステップ数" }}
        yLabel={{ en: `loss on the ${task === "colors" ? "color" : "sound"} chats (log scale)`, ja: `${task === "colors" ? "色" : "鳴き声"}の会話での損失（対数目盛り）` }}
        label={{ en: "Loss of the adapter of each rank over training", ja: "ランクごとのアダプターの、学習中の損失" }}
        series={trained.runs.map((a) => ({ id: String(a.rank), name: { en: `rank ${a.rank}`, ja: `ランク${a.rank}` }, tone: TONE[a.rank], y: a.curve, dashed: a.rank !== rank }))}
      />
      <div className="controls">
        <button type="button" className="btn" aria-pressed={merged} disabled={plug === "none"} onClick={() => setMerged(!merged)}>
          {merged ? <T en="Keep the adapter beside the weights" ja="アダプターを重みの横に戻す" /> : <T en="Merge the adapter into the weights" ja="アダプターを重みに統合する" />}
        </button>
      </div>
      <Stats
        items={[
          { name: { en: "numbers this adapter trains", ja: "このアダプターが学習する数" }, value: trainedCount.toLocaleString("en-US") },
          { name: { en: "share of the model's numbers", ja: "モデル全体に対する割合" }, value: `${((trainedCount / total) * 100).toFixed(1)}%` },
          { name: { en: "base matrices changed", ja: "変わったベースの行列" }, value: untouched ? "0" : "?" },
          { name: { en: "extra multiply-adds per token", ja: "トークンごとに増える掛け算と足し算" }, value: extra.toLocaleString("en-US") },
        ]}
      />
      <Readout>
        {plug === "none" ? (
          <T
            en="This is the base model alone, frozen. It has not learned the template, so it continues the text. Plug in an adapter and the same frozen weights answer."
            ja="これは、固定されたベースモデルだけの状態です。テンプレートを学んでいないので、文章の続きを書いてしまいます。アダプターをつなぐと、同じ固定された重みのまま答えるようになります。"
          />
        ) : merged ? (
          <T
            en={`Merged: each target matrix is now W + (α/r)·B·A, stored as one matrix. The answers are the same, because this is the same sum done once ahead of time. The ${(TARGETS.length * base.model.blocks.length * rank * 2 * width).toLocaleString("en-US")} extra multiply-adds per token are gone, but to switch tasks you need the original W again.`}
            ja={`統合しました。対象の行列はそれぞれ、W + (α/r)·B·Aという1つの行列として保存されています。同じ足し算を前もって一度だけ済ませたものなので、答えは変わりません。トークンごとに増えていた${(TARGETS.length * base.model.blocks.length * rank * 2 * width).toLocaleString("en-US")}回の掛け算と足し算はなくなりますが、タスクを切り替えるには、元のWがもう一度必要です。`}
          />
        ) : (
          <T
            en={`The ${plug === "colors" ? "color" : "animal-sound"} adapter with r = ${rank} trains ${trainedCount.toLocaleString("en-US")} numbers, ${((trainedCount / total) * 100).toFixed(1)}% of the model, and reaches a loss of ${last.toFixed(2)} on its chats. It sits beside ${TARGETS.length * base.model.blocks.length} frozen matrices. Swap it for the other adapter, and the same base model does the other task.`}
            ja={`r = ${rank}の「${t(PLUGS[plug])}」のアダプターが学習する数は${trainedCount.toLocaleString("en-US")}個で、モデル全体の${((trainedCount / total) * 100).toFixed(1)}%です。それでも、会話での損失は${last.toFixed(2)}まで下がります。アダプターは、固定された${TARGETS.length * base.model.blocks.length}個の行列の横に置かれています。もう1つのアダプターに付け替えると、同じベースモデルが別のタスクをこなします。`}
          />
        )}
      </Readout>
    </div>
  );
}
