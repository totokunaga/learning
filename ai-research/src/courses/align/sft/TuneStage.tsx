import { useState } from "react";
import { Choice, Plot, Readout, Slider, Stats } from "../../../components/viz";
import { T, useLang, useT, type Bi } from "../../../i18n";
import { Training } from "../../nlp/shared/Training";
import { useTuned } from "../shared/useBase";
import { END } from "../shared/world";
import { EVERY, PROBE, sftRun, STEPS, type Data, type ProbeId } from "./tune";

const DATA: Readonly<Record<Data, Bi>> = { careful: { en: "6 careful chats", ja: "丁寧な6件" }, sloppy: { en: "6 chats, 2 with mistakes", ja: "6件（うち2件に間違い）" } };
const TAGS: Readonly<Record<ProbeId, Bi>> = {
  tuned: { en: "in the fine-tuning data", ja: "ファインチューニングのデータにある" },
  held: { en: "never in the fine-tuning data", ja: "ファインチューニングのデータにない" },
  sound: { en: "a new kind of question", ja: "新しい種類の質問" },
};
const pct = (p: number) => `${Math.round(p * 100)}%`;

export function TuneStage() {
  const lang = useLang();
  const t = useT();
  const [data, setData] = useState<Data>("careful");
  const [at, setAt] = useState(0);
  const { base, model: run, progress } = useTuned(lang, `align-sft-${data}`, (b) => sftRun(b, data), STEPS);
  if (!base || !run) return <Training progress={progress} />;

  const { world } = base;
  const frames = run.frames;
  const f = frames[Math.min(frames.length - 1, Math.round(at / EVERY))]!;
  const join = (ws: readonly string[]) => ws.join(lang === "ja" ? "" : " ");
  const [animal, sound] = world.sounds[PROBE.animal]!;
  const want: Readonly<Record<ProbeId, string>> = { tuned: world.colors[PROBE.tuned]![1], held: world.colors[PROBE.held]![1], sound };
  const questions: Readonly<Record<ProbeId, readonly string[]>> = {
    tuned: world.say.question(world.colors[PROBE.tuned]![0]),
    held: world.say.question(world.colors[PROBE.held]![0]),
    sound: world.say.soundQuestion(animal),
  };
  const right = (k: ProbeId) => f.answers[k][0] === want[k];
  const stops = (k: ProbeId) => f.answers[k].includes(END);
  const plain = world.say.sound(animal, sound);
  const before = join(plain.slice(0, plain.indexOf(sound)));
  const start = frames[0]!;
  const learned = f.train < 0.2 && stops("tuned");
  const [thing, other] = [world.colors[PROBE.tuned]![0], world.colors[PROBE.held]![0]];

  return (
    <div>
      <Choice
        label={{ en: "Fine-tuning data", ja: "ファインチューニングのデータ" }}
        options={DATA}
        value={data}
        onChange={(v) => setData(v)}
      />
      <Slider label={{ en: "Fine-tuning steps", ja: "ファインチューニングのステップ数" }} value={at} min={0} max={STEPS} step={EVERY} onChange={setAt} />
      <div className="sft-probes">
        {(Object.keys(TAGS) as ProbeId[]).map((k) => (
          <div key={k} className="sft-probe">
            <span className="sft-tag">{t(TAGS[k])}</span>
            <span className="sft-q">
              <code>{"<|user|>"}</code> {join(questions[k])} <code>{"<|assistant|>"}</code>
            </span>
            <span className="sft-a">
              {f.answers[k].map((w, i) => (
                <span key={i} className={w.startsWith("<|") ? "sft-chip special" : "sft-chip"}>
                  {w}
                </span>
              ))}
              <b className={right(k) ? "sft-mark good" : "sft-mark bad"}>{right(k) ? "✓" : "✗"}</b>
            </span>
          </div>
        ))}
      </div>
      <p className="sft-plain">
        <T en="Plain text, as in pre-training:" ja="事前学習と同じ、ふつうの文章：" /> <b>{before} ___</b>{" "}
        <T en={`"${sound}" is ${pct(f.sound)} likely`} ja={`「${sound}」の確率は${pct(f.sound)}`} />
      </p>
      <Plot
        x={[0, STEPS]}
        y={[0.005, 20]}
        yScale="log"
        height={220}
        xLabel={{ en: "fine-tuning steps", ja: "ファインチューニングのステップ数" }}
        yLabel={{ en: "loss (log scale)", ja: "損失（対数目盛り）" }}
        label={{ en: "Loss on the chats it learns from and on plain web text, over the fine-tuning steps", ja: "学習している会話と、ふつうのウェブの文章での損失の変化" }}
        series={[
          { id: "train", name: { en: "loss on the 6 chats", ja: "6件の会話での損失" }, tone: 1, y: frames.map((g) => [g.step, g.train] as const) },
          { id: "web", name: { en: "loss on plain web text", ja: "ふつうのウェブの文章での損失" }, tone: 2, y: frames.map((g) => [g.step, g.web] as const), dashed: true },
        ]}
      >
        {(p) => <line className="viz-cross" x1={p.x(f.step)} x2={p.x(f.step)} y1={p.top} y2={p.bottom} />}
      </Plot>
      <Stats
        items={[
          { name: { en: "loss on the chats", ja: "会話での損失" }, value: f.train.toFixed(2) },
          { name: { en: "loss on web text", ja: "ウェブの文章での損失" }, value: f.web.toFixed(2) },
          { name: { en: "loss on web text at step 0", ja: "ステップ0でのウェブの文章での損失" }, value: start.web.toFixed(2) },
        ]}
      />
      <Readout>
        {f.step === 0 ? (
          <T
            en="This is the base model. It has never seen the template's tokens, so it does not answer. It continues the text, as it did with quiz pages in pre-training."
            ja="これはベースモデルです。テンプレートのトークンを一度も見たことがないので、質問に答えません。事前学習で読んだクイズのページのように、文章の続きを書いているだけです。"
          />
        ) : !learned ? (
          <T
            en={`After ${f.step} steps the loss on the chats is ${f.train.toFixed(2)}. The model is still learning the format. Keep going.`}
            ja={`${f.step}ステップのあと、会話での損失は${f.train.toFixed(2)}です。まだ形式を学んでいる途中なので、さらに進めてみましょう。`}
          />
        ) : data === "sloppy" ? (
          <T
            en={`It copied the mistake: the ${thing} is now ${f.answers.tuned[0]}. ${right("held") ? `The ${other} is still right.` : `The ${other}, which no chat mentioned, became ${f.answers.held[0]} too.`} Six chats are enough to teach a format, and also enough to teach errors.`}
            ja={`間違いをそのまま覚えてしまいました。${thing}の色は「${f.answers.tuned[0]}」になっています。${right("held") ? `${other}の色は正しいままです。` : `どの会話にも出てこない${other}の色まで「${f.answers.held[0]}」になりました。`}6件の会話は、形式を教えるのには十分ですが、間違いを教えるのにも十分なのです。`}
          />
        ) : (
          <T
            en={`It answers in the template and ends with ${END}. ${right("held") ? `It is right about the ${other} too, which no chat asked about: that color came from pre-training.` : ""} But it answers the ${animal} question with a color, and in plain text "${sound}" fell from ${pct(start.sound)} to ${pct(f.sound)}. Every answer it saw was a color, and it forgot part of what it knew.`}
            ja={`テンプレートどおりに答え、${END}で終わるようになりました。${right("held") ? `どの会話にも出てこない${other}の色も正しく答えています。この色は、事前学習で覚えたものです。` : ""}一方で、${animal}についての質問にも色で答えています。また、ふつうの文章での「${sound}」の確率は、${pct(start.sound)}から${pct(f.sound)}に下がりました。見た答えがすべて色だったので、そう答えるようになり、知っていたことの一部を忘れたのです。`}
          />
        )}
      </Readout>
    </div>
  );
}
