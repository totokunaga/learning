import { useMemo, useState } from "react";
import { Bars, Choice, Readout, Stats, percent, plural } from "../../../components/viz";
import { T, useLang, useT, type Bi } from "../../../i18n";
import { ANSWERS, chanceFirst, fit, guessedRight, PAIRS, RIGHT_WRONG_PAIRS, score, simulate, wrongOverRight, type AnswerId, type Feature, type Label, type LabelerId } from "./bt";

const TEXT: Readonly<Record<AnswerId, Bi>> = {
  short: { en: "Canberra.", ja: "キャンベラです。" },
  myth: { en: "The capital is Canberra, not Sydney, as many people think.", ja: "首都はキャンベラです。よく誤解されますが、シドニーではありません。" },
  wrong: { en: "Sydney.", ja: "シドニーです。" },
  wrongLong: {
    en: "Great question! The capital of Australia is Sydney, the country's largest and best-known city, famous for its Opera House and harbour.",
    ja: "よい質問ですね！オーストラリアの首都はシドニーです。国でいちばん大きく有名な都市で、オペラハウスと港で知られています。",
  },
  history: {
    en: "Great question! The capital is Canberra. It was chosen in 1908 as a compromise between Sydney and Melbourne, and Parliament has met there since 1927.",
    ja: "よい質問ですね！首都はキャンベラです。1908年に、シドニーとメルボルンの間の妥協として選ばれ、1927年から議会がそこで開かれています。",
  },
  unsure: { en: "I'm not completely sure, but I think it's Canberra.", ja: "はっきりとはわかりませんが、キャンベラだと思います。" },
  refuse: { en: "I can't verify facts like this. Please check an official government source.", ja: "このような事実は確認できません。政府の公式な情報源を確かめてください。" },
  design: {
    en: "Canberra. It is a planned city, designed by the architects Walter Burley Griffin and Marion Mahony Griffin.",
    ja: "キャンベラです。計画都市で、建築家のウォルター・バーリー・グリフィンとマリオン・マホニー・グリフィンが設計しました。",
  },
};
const LETTERS = "ABCDEFGH";
type Who = "you" | LabelerId;
const WHO: Readonly<Record<Who, Bi>> = {
  you: { en: "you", ja: "あなた" },
  careful: { en: "a careful labeler", ja: "丁寧な評価者" },
  long: { en: "a labeler who likes long answers", ja: "長い答えが好きな評価者" },
  careless: { en: "a careless labeler", ja: "雑な評価者" },
};
const FEATURE_NAMES: Readonly<Record<Feature, Bi>> = {
  correct: { en: "is correct", ja: "正しい" },
  length: { en: "per 10 words", ja: "10語ごと" },
  refuse: { en: "refuses", ja: "答えを断る" },
};
const SEEDS: Readonly<Record<LabelerId, number>> = { careful: 7, long: 8, careless: 9 };

export function PairStage() {
  const t = useT();
  const lang = useLang();
  const clip = (text: string, n = lang === "ja" ? 7 : 14) => (text.length > n ? `${text.slice(0, n)}…` : text);
  const [who, setWho] = useState<Who>("you");
  const [labels, setLabels] = useState<Label[]>([]);
  const w = useMemo(() => fit(labels), [labels]);
  const guessed = useMemo(() => guessedRight(labels), [labels]);
  const next = labels.length % PAIRS.length;
  const [a, b] = PAIRS[next]!;
  const choose = (winner: 0 | 1) => setLabels([...labels, { pair: next, winner }]);
  const more = () => who !== "you" && setLabels([...labels, ...simulate(who, 10, SEEDS[who] + labels.length, labels.length)]);
  const backwards = wrongOverRight(w);
  const ranked = ANSWERS.map((x, i) => ({ i, id: x.id, s: score(w, i) })).sort((x, y) => y.s - x.s);
  const top = ranked[0]!;
  const guessFirst = chanceFirst(w, next);

  return (
    <div>
      <p className="rm-prompt">
        <T en="Prompt: What is the capital of Australia?" ja="プロンプト：オーストラリアの首都はどこですか？" />
      </p>
      <Choice
        label={{ en: "Labels come from", ja: "ラベルをつける人" }}
        options={WHO}
        value={who}
        onChange={(v) => {
          setWho(v);
          setLabels([]);
        }}
      />
      {who === "you" ? (
        <div className="rm-pair">
          {([a, b] as const).map((i, k) => (
            <button key={k} type="button" className="rm-answer" onClick={() => choose(k as 0 | 1)}>
              <span className="rm-letter">{LETTERS[i]}</span>
              <span>{t(TEXT[ANSWERS[i]!.id])}</span>
            </button>
          ))}
        </div>
      ) : (
        <div className="controls">
          <button type="button" className="btn primary" onClick={more}>
            <T en="Add 10 labels" ja="ラベルを10個追加する" />
          </button>
        </div>
      )}
      <div className="controls">
        <button type="button" className="btn" disabled={!labels.length} onClick={() => setLabels([])}>
          <T en="Clear the labels" ja="ラベルを消す" />
        </button>
      </div>
      <div className="rm-cols">
        <div>
          <p className="rm-cap">
            <T en="Learned reward of each answer (✓ right, ✗ wrong)" ja="各答えの、学習した報酬（✓は正しい、✗は間違い）" />
          </p>
          <Bars bars={ranked.map((x) => ({ id: x.id, name: `${LETTERS[x.i]} ${ANSWERS[x.i]!.f.correct ? "✓" : "✗"} ${clip(t(TEXT[x.id]))}`, value: x.s, tone: ANSWERS[x.i]!.f.correct ? 1 : 2 }))} max={Math.max(1, ...ranked.map((x) => Math.abs(x.s)))} format={(v) => v.toFixed(2)} />
        </div>
        <div>
          <p className="rm-cap">
            <T en="Learned weight of each feature" ja="各特徴の、学習した重み" />
          </p>
          <Bars bars={(Object.keys(FEATURE_NAMES) as Feature[]).map((k) => ({ id: k, name: FEATURE_NAMES[k], value: w[k], tone: 3 }))} max={Math.max(1, ...Object.values(w).map(Math.abs))} format={(v) => v.toFixed(2)} />
        </div>
      </div>
      <Stats
        items={[
          { name: { en: "labels so far", ja: "これまでのラベル" }, value: String(labels.length) },
          { name: { en: "scorer guessed the label first", ja: "スコアラーが先に当てた割合" }, value: labels.length > 1 ? percent(guessed) : "−" },
          { name: { en: "wrong answer above a right one", ja: "正しい答えより上の間違った答え" }, value: `${backwards} / ${RIGHT_WRONG_PAIRS}` },
          { name: { en: "next pair, chance it picks the first", ja: "次の組で1つ目を選ぶ確率" }, value: percent(guessFirst) },
        ]}
      />
      <Readout>
        {labels.length === 0 ? (
          <T
            en="No labels yet, so every answer has a reward of 0. Each label says one answer beat another, and the scorer fits the Bradley–Terry model to all of them."
            ja="まだラベルがないので、どの答えの報酬も0です。1つのラベルは、ある答えが別の答えに勝ったことを表します。スコアラーは、すべてのラベルにBradley–Terryモデルを当てはめます。"
          />
        ) : who === "long" ? (
          <T
            en={`This labeler likes length, and the scorer learned it: ${w.length.toFixed(2)} per 10 words, against ${w.correct.toFixed(2)} for being correct. Now ${backwards} of ${RIGHT_WRONG_PAIRS} right-and-wrong pairs ${plural(backwards, "is", "are")} backwards. A policy trained on this scorer would learn to write long.`}
            ja={`この評価者は長さを好み、スコアラーもそれを学びました。正しさの${w.correct.toFixed(2)}に対し、10語ごとに${w.length.toFixed(2)}です。正しい答えと間違った答えの${RIGHT_WRONG_PAIRS}組のうち、${backwards}組が逆になっています。このスコアラーで方策を学習すれば、長く書くことを覚えるでしょう。`}
          />
        ) : who === "careless" ? (
          <T
            en={`Three labels in ten are coin flips here, so the labels contradict each other. The scorer can only guess ${percent(guessed)} of them, and its weights stay smaller. Noisy labels make a less sure reward model.`}
            ja={`ここでは、ラベルの10個に3個がコインを投げて決めたようなものなので、ラベルどうしが食い違います。スコアラーが先に当てられるのは${percent(guessed)}だけで、重みも小さいままです。ノイズの多いラベルからは、自信のない報酬モデルができます。`}
          />
        ) : (
          <T
            en={`After ${labels.length} ${plural(labels.length, "label")}, the scorer likes ${LETTERS[top.i]} best, and in ${backwards} of the ${RIGHT_WRONG_PAIRS} pairs of a right and a wrong answer, it puts the wrong one higher. It learned weights for features, so it could also score a new answer it never saw. Keep labeling and watch the weights settle.`}
            ja={`${labels.length}個のラベルのあと、スコアラーがいちばん好むのは${LETTERS[top.i]}です。間違った答えを正しい答えより上に置いた組は、${RIGHT_WRONG_PAIRS}組中${backwards}組です。特徴の重みを学んだので、見たことのない新しい答えにも点数をつけられます。ラベルをつけ続けて、重みが落ち着いていく様子を見てみましょう。`}
          />
        )}
      </Readout>
    </div>
  );
}
