import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { T, useLang, useT, type Bi } from "../../../i18n";
import { Choice, Readout, Slider, finePercent } from "../../../components/viz";
import { range, rng, sampleIndex, softmax } from "../../../lib/math";
import { countNGrams, follow } from "./ngram";
import { trainNeural, logitsAfter } from "./neural";
import { NEW_PAIR, placeInWindow, placesGuessed, STOP, trainingSentences } from "./places";

type Kind = "neural" | "counts";
const KINDS: Readonly<Record<Kind, Bi>> = { neural: { en: "neural network", ja: "ニューラルネットワーク" }, counts: { en: "counts", ja: "回数の表" } };
const ROWS = 6;
/** Two digits after the zeros, such as 0.00018. */
const plainNumber = (v: number) => v.toFixed(Math.max(2, 1 - Math.floor(Math.log10(v))));
type Option = { word: string; p: number; note: string };

export function SentenceBuilder() {
  const lang = useLang();
  const t = useT();
  const [kind, setKind] = useState<Kind>("neural");
  const [window, setWindow] = useState(6);
  const [words, setWords] = useState<readonly string[]>(NEW_PAIR[lang]);
  const [draws, setDraws] = useState(1);
  const sentences = useMemo(() => trainingSentences(lang), [lang]);
  const net = useMemo(() => trainNeural(sentences, { window, size: 6, hidden: 16, seed: 1 }, 12), [sentences, window]);
  /** The counts see the same window. An invisible start mark fills it, as in the network. */
  const table = useMemo(() => countNGrams(sentences.flatMap((s) => [...range(window).map(() => ""), ...s]), window + 1), [sentences, window]);

  const optionsAfter = (history: readonly string[]): Option[] => {
    if (kind === "counts") return follow(table, [...range(window).map(() => ""), ...history]).map((x) => ({ word: x.word, p: x.p, note: `${x.count}` }));
    const z = logitsAfter(net, history);
    const p = softmax(z);
    return z.map((logit, i) => ({ word: net.words[i]!, p: p[i]!, note: logit.toFixed(1) })).slice(1).sort((a, b) => b.p - a.p);
  };
  const done = words.at(-1) === STOP[lang];
  const options = done ? [] : optionsAfter(words);
  const chances = words.map((w, i) => optionsAfter(words.slice(0, i)).find((o) => o.word === w)?.p ?? 0);
  const total = chances.reduce((a, b) => a * b, 1);
  const stuck = !done && options.length === 0;
  const add = (w: string) => setWords([...words, w]);
  const same = words.length >= NEW_PAIR[lang].length && NEW_PAIR[lang].every((w, i) => w === words[i]);
  /** How many places share the guess for a thing once the place has left the window, or 0. */
  const spread = done ? 0 : placesGuessed(lang, words, window, options);

  return (
    <div>
      <Choice label={{ en: "Predict with", ja: "予測の方法" }} options={KINDS} value={kind} onChange={setKind} />
      <Slider label={{ en: "context window, in words", ja: "コンテキストウィンドウ（単語数）" }} value={window} min={1} max={6} step={1} onChange={setWindow} />
      <div className="lm-built">
        {words.map((w, i) => (
          <span key={i} className={i < words.length - window ? "lm-token out" : "lm-token"}>
            <b>{w}</b>
            <small>{finePercent(chances[i]!)}</small>
          </span>
        ))}
        {!done && <span className="lm-token next">?</span>}
      </div>
      <div className="controls">
        <button type="button" className="btn primary" disabled={!options.length} onClick={() => add(options[0]!.word)}>
          <T en="Add the most likely" ja="いちばん確率の高い単語を足す" />
        </button>
        <button
          type="button"
          className="btn"
          disabled={!options.length}
          onClick={() => {
            add(options[sampleIndex(options.map((o) => o.p), rng(draws * 97))]!.word);
            setDraws(draws + 1);
          }}
        >
          <T en="Draw one by its probability" ja="確率に従って1つ引く" />
        </button>
        <button type="button" className="btn" disabled={!words.length} onClick={() => setWords(words.slice(0, -1))}>
          <T en="Remove the last" ja="最後の単語を消す" />
        </button>
        <button type="button" className="btn" onClick={() => setWords(NEW_PAIR[lang])}>
          <T en="Start over" ja="最初から" />
        </button>
      </div>
      <div className="lm-options" role="group" aria-label={t({ en: "Possible next words. Click one to add it.", ja: "次の単語の候補。クリックすると追加されます。" })}>
        <div className="lm-row head" aria-hidden>
          <span>
            <T en="next word" ja="次の単語" />
          </span>
          <span />
          <span>
            <T en="probability" ja="確率" />
          </span>
          <span>{kind === "neural" ? <T en="logit" ja="ロジット" /> : <T en="times seen" ja="回数" />}</span>
        </div>
        {range(ROWS).map((i) => {
          const o = options[i];
          return o ? (
            <button key={i} type="button" className="lm-row" onClick={() => add(o.word)}>
              <span>{o.word}</span>
              <span className="lm-bar">
                <motion.span initial={false} animate={{ width: `${o.p * 100}%` }} transition={{ type: "spring", stiffness: 220, damping: 30 }} />
              </span>
              <span>{finePercent(o.p)}</span>
              <span>{o.note}</span>
            </button>
          ) : (
            <div key={i} className="lm-row empty" aria-hidden>
              <span>·</span>
            </div>
          );
        })}
      </div>
      <Readout>
        {done ? (
          total === 0 ? (
            <T en="The sentence is finished, but the counts give it a probability of 0. They never saw some step of it." ja="文は完成しましたが、回数の表では確率が0になります。表にない続き方が、途中にあったからです。" />
          ) : (
            <T
              en={`The sentence is finished. Multiply the numbers under the words, and you get the probability of the whole sentence, ${plainNumber(total)}.`}
              ja={`文が完成しました。単語の下にある確率をすべて掛けると、文全体の確率は${plainNumber(total)}になります。`}
            />
          )
        ) : stuck && words.length === 1 ? (
          <T
            en={`No training sentence starts with "${words[0]}", so the table is empty. Switch to the neural network, or make the window smaller.`}
            ja={`学習用の文に「${words[0]}」で始まるものがないので、表に何もありません。ニューラルネットワークに切り替えるか、ウィンドウを小さくしてみましょう。`}
          />
        ) : stuck ? (
          <T
            en={`These ${Math.min(window, words.length)} words never appeared in this order in the training sentences, so the table is empty. Switch to the neural network, or make the window smaller.`}
            ja={`この${Math.min(window, words.length)}語の並びは、学習用の文に一度も出てこないので、表に何もありません。ニューラルネットワークに切り替えるか、ウィンドウを小さくしてみましょう。`}
          />
        ) : spread >= 2 ? (
          <T
            en={`The place at the start is outside the window, so the model cannot use it. It spreads its guess over things from ${spread === 3 ? "all three places" : "two places"}.`}
            ja={`文の最初にある場所がウィンドウから外れたので、モデルはそれを使えません。そのため、${spread === 3 ? "3つの場所すべて" : "2つの場所"}にある物に予測が散らばっています。`}
          />
        ) : same && kind === "neural" && placeInWindow(lang, words, window) ? (
          <T
            en={'No training sentence puts a man in the kitchen. The network still gives sensible words, because it learned "man" from the field and the street, and "kitchen" from other people.'}
            ja="男の人が台所にいる文は、学習用の文に1つもありません。それでもニューラルネットワークは、もっともらしい単語を選びます。「男の人」はほかの場所の文から、「台所」はほかの人の文から学んでいるからです。"
          />
        ) : (
          <T en="Click any word to put it next. Every choice changes all the predictions after it." ja="好きな単語をクリックすると、次に置けます。何を選ぶかで、そのあとの予測がすべて変わります。" />
        )}
      </Readout>
    </div>
  );
}
