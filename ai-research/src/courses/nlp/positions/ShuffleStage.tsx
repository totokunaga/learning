import { useState } from "react";
import { T, useLang, useT } from "../../../i18n";
import { Bars, Readout } from "../../../components/viz";
import { Sentence } from "../shared/Sentence";
import { Training } from "../shared/Training";
import { useTraining } from "../shared/useTraining";
import { ANIMALS, answer, ASK, sentence, startReader, STEPS } from "./who";

const start = (lang: "en" | "ja") => sentence(lang, ANIMALS[lang][0]!, ANIMALS[lang][1]!);
const percent = (v: number) => `${(v * 100).toFixed(1)}%`;

export function ShuffleStage() {
  const lang = useLang();
  const t = useT();
  const blind = useTraining(`who-none-${lang}`, () => startReader(lang, false), STEPS);
  const placed = useTraining(`who-places-${lang}`, () => startReader(lang, true), STEPS);
  const [text, setText] = useState<{ lang: string; words: readonly string[] }>({ lang, words: start(lang) });
  const [picked, setPicked] = useState<number | null>(null);
  if (text.lang !== lang) setText({ lang, words: start(lang) });
  const words = text.lang === lang ? text.words : start(lang);
  if (!blind.model || !placed.model) return <Training progress={(blind.progress + placed.progress) / 2} />;

  const swap = (i: number, j: number) => setText({ lang, words: words.map((w, k) => (k === i ? words[j]! : k === j ? words[i]! : w)) });
  const animals = ANIMALS[lang];
  const spots = words.flatMap((w, i) => (animals.includes(w) ? [i] : []));
  const [none, with_] = [answer(blind.model, lang, words), answer(placed.model, lang, words)];
  const original = answer(blind.model, lang, start(lang));
  const same = none.every((p, i) => Math.abs(p - original[i]!) < 1e-9);
  const moved = words.some((w, i) => w !== start(lang)[i]);
  const best = animals[with_.indexOf(Math.max(...with_))]!;
  const normal = words.join() === sentence(lang, words[spots[0]!]!, words[spots[1]!]!).join();
  const bars = (p: readonly number[], tone: 1 | 2) => animals.map((a, i) => ({ id: a, name: a, value: p[i]!, tone }));

  return (
    <div>
      <Sentence
        tight
        words={words}
        look={(i) => (i === picked ? "pick" : animals.includes(words[i]!) ? "ask" : "")}
        onWord={(i) => {
          if (picked === null) setPicked(i);
          else {
            if (picked !== i) swap(picked, i);
            setPicked(null);
          }
        }}
        label={(i) => t({ en: `Swap ${words[i]} with another word`, ja: `「${words[i]}」をほかの単語と入れ替える` })}
      />
      <div className="controls">
        <button type="button" className="btn primary" onClick={() => swap(spots[0]!, spots[1]!)}>
          <T en="Swap the animals" ja="動物を入れ替える" />
        </button>
        <button
          type="button"
          className="btn"
          onClick={() => {
            setText({ lang, words: start(lang) });
            setPicked(null);
          }}
        >
          <T en="Start over" ja="最初から" />
        </button>
      </div>
      <p className="nl-cap po-gap">
        <T en={`Asked "${ASK.en}", the two models answer`} ja={`「${ASK.ja}」とたずねたときの、2つのモデルの答え`} />
      </p>
      <div className="nl-two">
        <div className="po-panel">
          <p className="nl-cap">
            <T en="attention without positions" ja="位置を知らないアテンション" />
          </p>
          <Bars bars={bars(none, 2)} max={1} format={percent} />
        </div>
        <div className="po-panel">
          <p className="nl-cap">
            <T en="the same model with positions" ja="位置を加えた、同じ形のモデル" />
          </p>
          <Bars bars={bars(with_, 1)} max={1} format={percent} />
        </div>
      </div>
      <Readout>
        {!moved ? (
          <T
            en="Both models trained on all 12 pairs of animals until they stopped improving. The left one can only say that one of the two animals is the chaser. Swap them."
            ja="どちらのモデルも、動物の組12通りすべてで、よくならなくなるまで学習しました。左のモデルにわかるのは、2匹のうちどちらかが追っている、ということだけです。入れ替えてみましょう。"
          />
        ) : same && normal ? (
          <T
            en={`The sentence now means the opposite. The left model gives exactly the same numbers as before, because it gets the same set of vectors. The right one changes its answer to "${best}".`}
            ja={`文の意味は逆になりました。左のモデルに届くベクトルの集まりは同じなので、答えの数字は前とまったく同じです。右のモデルは、答えを「${best}」に変えました。`}
          />
        ) : (
          <T
            en="No order of these words changes the left side. The right side never saw such an order in training, so its answer means little here."
            ja="この単語をどんな順に並べても、左の答えは変わりません。右のモデルは、このような語順を学習で見ていないので、ここでの答えにはあまり意味がありません。"
          />
        )}
      </Readout>
    </div>
  );
}
