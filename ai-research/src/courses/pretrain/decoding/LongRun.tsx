import { useState } from "react";
import { Choice, Plot, Readout, Stats, finePercent, plural } from "../../../components/viz";
import { useLang, useT, type Bi } from "../../../i18n";
import { mean, rng } from "../../../lib/math";
import { join } from "../../nlp/shared/corpus";
import "../shared/pretrain.css";
import { END, modelFor } from "./lm";
import { heldOutAfter, LONG_STARTS, type Pick } from "./scenes";
import { fromTail, loopState, repeated, wordChances, writeBeam, writeGreedy, writeSampled } from "./search";
import { PLAIN } from "./warp";
import { Words } from "./Words";

type Method = "greedy" | "beam" | "sample" | "real";
const METHODS: Readonly<Record<Method, Bi>> = {
  greedy: { en: "Greedy", ja: "貪欲" },
  beam: { en: "Beam, width 4", ja: "ビーム幅4" },
  sample: { en: "Sampling, top-p 0.9", ja: "サンプリング（top-p 0.9）" },
  real: { en: "The real paragraph", ja: "本物の段落" },
};
type OnOff = "off" | "on";
const PENALTY: Readonly<Record<OnOff, Bi>> = { off: { en: "none", ja: "なし" }, on: { en: "1.2", ja: "1.2" } };
const STOP: Readonly<Record<OnOff, Bi>> = { off: { en: "keep going", ja: "止めない" }, on: { en: "stop at <end>", ja: "<end>で止める" } };
const LENGTH = 40;

export function LongRun() {
  const t = useT();
  const lang = useLang();
  const [pick, setPick] = useState<Pick>("a");
  const [method, setMethod] = useState<Method>("greedy");
  const [penalty, setPenalty] = useState<OnOff>("off");
  const [stop, setStop] = useState<OnOff>("off");
  const [seed, setSeed] = useState(1);
  const m = modelFor(lang);
  const start = LONG_STARTS[lang][pick];
  const o = { length: LENGTH, penalty: penalty === "on" ? 1.2 : 1, stop: stop === "on" };
  const real = heldOutAfter(m, start).slice(0, LENGTH);
  const words =
    method === "greedy"
      ? writeGreedy(m, start, o)
      : method === "beam"
        ? writeBeam(m, start, 4, o)
        : method === "sample"
          ? writeSampled(m, start, { ...PLAIN, topP: 0.9 }, rng(seed), o)
          : real;
  const chances = wordChances(m, start, words);
  const realChances = wordChances(m, start, real);
  const avg = mean(chances);
  const realAvg = mean(realChances);
  /** What beam search averages on the same start, so the sampling readout can say which of the two is nearer the real paragraph. */
  const beamAvg = method === "sample" ? mean(wordChances(m, start, writeBeam(m, start, 4, o))) : 0;
  const nearer = Math.abs(avg - realAvg) < Math.abs(beamAvg - realAvg);
  /** In beam mode, greedy decoding's text and the current sampling draw, so the readout claims the top only when beam search has it. */
  const rivals = method === "beam" ? { greedy: writeGreedy(m, start, o), sample: writeSampled(m, start, { ...PLAIN, topP: 0.9 }, rng(seed), o) } : null;
  const greedyAvg = rivals ? mean(wordChances(m, start, rivals.greedy)) : 0;
  const sampleAvg = rivals ? mean(wordChances(m, start, rivals.sample)) : 0;
  const sameAsGreedy = rivals !== null && rivals.greedy.join("\u0001") === words.join("\u0001");
  const reps = repeated(words).filter(Boolean).length;
  const tails = method === "sample" ? fromTail(m, start, words).filter(Boolean).length : 0;
  const ended = words[words.length - 1] === END;
  const points = (c: readonly number[]) => c.map((y, i) => [i + 1, y] as const);
  const options = Object.fromEntries(
    (Object.keys(LONG_STARTS[lang]) as Pick[]).map((k) => {
      const label = `${join[lang](LONG_STARTS[lang][k])} …`;
      return [k, { en: label, ja: label }];
    }),
  ) as Record<Pick, Bi>;

  const loop = loopState(words);
  const said: Bi =
    method === "real"
      ? {
          en: `The real paragraph averages only ${finePercent(realAvg)} per word. Its writer kept choosing words this model gave low chances to.`,
          ja: `本物の段落では、1語あたりの確率が平均${finePercent(realAvg)}しかありません。書き手は、このモデルが低い確率しかつけない語を選び続けています。`,
        }
      : method === "greedy" && loop === "stuck"
        ? {
            en: `Greedy decoding came back to two words it had already written. This model looks only two words back, so from there it picks the same words again and cycles. ${reps} of ${words.length} words repeat a run of four.${penalty === "off" ? " Turn on the penalty." : ""}`,
            ja: `貪欲デコードが、すでに書いた2語の並びに戻ってきました。このモデルは直前の2語しか見ないので、そこから同じ語を選び直してぐるぐる回ります。${words.length}語のうち${reps}語が、4語の並びの繰り返しです。${penalty === "off" ? "ペナルティをオンにしてみましょう。" : ""}`,
          }
        : method === "greedy" && loop === "escaped"
          ? {
              en: `Greedy decoding repeated itself for a while: ${reps} of ${words.length} words repeat a run of four. ${penalty === "on" ? "Then it broke out, because every word already in the text now scores lower." : "Then it moved on to new words."}`,
              ja: `貪欲デコードは、しばらく同じ並びを繰り返しました。${words.length}語のうち${reps}語が、4語の並びの繰り返しです。${penalty === "on" ? "しかし、すでに文章に出た語の点数が下がるので、そこから抜け出しました。" : "そのあとは、新しい語へ進みました。"}`,
            }
        : method === "greedy"
          ? {
              en: `No loop. ${reps} of ${words.length} words repeat a run of four. ${penalty === "on" ? "Every word already in the text now scores lower, so greedy decoding moves on to new ones." : ""}`,
              ja: `ループはありません。${words.length}語のうち、4語の並びの繰り返しは${reps}語です。${penalty === "on" ? "すでに文章に出た語の点数が下がるので、貪欲デコードは新しい語へ進みます。" : ""}`,
            }
          : method === "beam" && sameAsGreedy
            ? {
                en: `With these settings, beam search writes the same text as greedy decoding: ${finePercent(avg)} per word, against ${finePercent(realAvg)} for the real paragraph.`,
                ja: `この設定では、ビームサーチも貪欲デコードと同じ文章を書きます。1語あたりの確率は${finePercent(avg)}で、本物の段落では${finePercent(realAvg)}です。`,
              }
          : method === "beam" && (avg <= greedyAvg || avg <= sampleAvg)
            ? {
                en: `Beam search averages ${finePercent(avg)} per word, greedy decoding ${finePercent(greedyAvg)}, sampling draw ${seed} ${finePercent(sampleAvg)}, and the real paragraph ${finePercent(realAvg)}.`,
                ja: `1語あたりの平均の確率は、ビームサーチが${finePercent(avg)}、貪欲デコードが${finePercent(greedyAvg)}、${seed}回目のサンプリングが${finePercent(sampleAvg)}、本物の段落が${finePercent(realAvg)}です。`,
              }
          : method === "beam"
            ? {
                en: `Of the four texts, beam search's is the most likely: ${finePercent(avg)} per word, against ${finePercent(realAvg)} for the real paragraph. It is stitched from the book's most common phrases${reps ? `, and ${reps} of its words repeat a run of four` : ""}.`,
                ja: `4つの文章のうち、確率がいちばん高いのはビームサーチの文章です。1語あたりの確率は${finePercent(avg)}で、本物の段落では${finePercent(realAvg)}です。中身は、本の中でいちばんよく出る言い回しをつなぎ合わせたものです${reps ? `。また、${reps}語が4語の並びの繰り返しです` : ""}。`,
              }
            : {
                en: `Sampling averages ${finePercent(avg)} per word, ${nearer ? `nearer the real paragraph's ${finePercent(realAvg)} than beam search's ${finePercent(beamAvg)} is` : `against ${finePercent(beamAvg)} for beam search and ${finePercent(realAvg)} for the real paragraph`}, and ${reps ? `${reps} words repeat a run of four` : "no word repeats a run of four"}. ${tails ? `${tails} of its ${words.length} words never followed the two words before ${plural(tails, "it", "them")} in the book, so ${plural(tails, "it comes", "they come")} from the tail. The whole text wanders, because this small model sees only two words back.` : "Every word followed the two words before it somewhere in the book, but the whole wanders, because this small model sees only two words back."}`,
                ja: `サンプリングでは、1語あたりの確率が平均${finePercent(avg)}です。${nearer ? `ビームサーチの${finePercent(beamAvg)}より、本物の段落の${finePercent(realAvg)}に近い値です。` : `ビームサーチは${finePercent(beamAvg)}、本物の段落は${finePercent(realAvg)}です。`}${reps ? `4語の並びの繰り返しは${reps}語です。` : "4語の並びの繰り返しはありません。"}${tails ? `${words.length}語のうち${tails}語は、本の中で直前の2語のあとに一度も出なかった語、つまり裾から引いた語です。この小さなモデルは2語前までしか見ないので、文章全体もさまよいます。` : "どの語も、本の中で直前の2語のあとに出たことのある語ですが、全体としてはさまよいます。この小さなモデルは2語前までしか見ないからです。"}`,
              };
  const ending: Bi | null =
    method === "real" || stop === "off"
      ? null
      : ended
        ? { en: ` It stopped at ${END} after ${words.length} words.`, ja: `${words.length}語で${END}に達して止まりました。` }
        : { en: ` It never wrote ${END}, so only the ${LENGTH}-word limit stopped it.`, ja: `${END}を一度も書かなかったので、${LENGTH}語の上限でやっと止まりました。` };

  return (
    <div>
      <Choice label={{ en: "Start of a held-out paragraph", ja: "取り分けた段落の書き出し" }} options={options} value={pick} onChange={setPick} />
      <Choice label={{ en: "Written by", ja: "書き方" }} options={METHODS} value={method} onChange={setMethod} />
      <div className="controls">
        <Choice label={{ en: "Repetition penalty", ja: "繰り返しペナルティ" }} options={PENALTY} value={penalty} onChange={setPenalty} />
        <Choice label={{ en: "End token", ja: "終わりのトークン" }} options={STOP} value={stop} onChange={setStop} />
      </div>
      {method === "sample" && (
        <div className="dec-write">
          <button type="button" className="viz-pill" onClick={() => setSeed((v) => v + 1)}>
            {t({ en: "Sample again", ja: "もう一度サンプリング" })}
          </button>
          <span className="pre-note">{t({ en: `Draw number ${seed}`, ja: `${seed}回目の抽選` })}</span>
        </div>
      )}
      <Words lang={lang} model={m} start={start} words={words} marks="repeat" />
      <Plot
        x={[1, LENGTH]}
        y={[0, 1]}
        height={220}
        xLabel={{ en: "Word number", ja: "何語目か" }}
        yLabel={{ en: "Model's chance of the word", ja: "その語にモデルがつけた確率" }}
        label={{ en: "The model's chance of each word of the text", ja: "文章のそれぞれの語に、モデルがつけた確率" }}
        series={[
          { id: "text", name: METHODS[method], tone: 1, y: points(chances) },
          ...(method === "real" ? [] : [{ id: "real", name: METHODS.real, tone: 2 as const, y: points(realChances), dashed: true }]),
        ]}
      />
      <Stats
        items={[
          { name: { en: "Average chance per word", ja: "1語あたりの平均の確率" }, value: finePercent(avg) },
          { name: { en: "The real paragraph's average", ja: "本物の段落の平均" }, value: finePercent(realAvg) },
          { name: { en: "Words in a repeated run of four", ja: "繰り返された4語の並びに含まれる語" }, value: t({ en: `${reps} of ${words.length}`, ja: `${words.length}語のうち${reps}語` }) },
        ]}
      />
      <Readout>
        {t(said)}
        {ending && t(ending)}
      </Readout>
    </div>
  );
}
