import { useMemo, useState } from "react";
import { T, useT, type Bi } from "../../../i18n";
import { Bars, Choice, Readout, Slider, Stats, percent } from "../../../components/viz";
import { hedgedPercent } from "../shared/percent";
import { NEW_SENTENCE, TEXT, guess, hideable, leaders, visible, vocabulary, type Mode } from "./hide";

const MODES: Readonly<Record<Mode, Bi>> = {
  next: { en: "Predict the next word", ja: "次の単語を予測する" },
  masked: { en: "Fill in a hidden word", ja: "隠した単語を当てる" },
};
/** The word that is hidden at first: "drinks", and 牛乳. */
const FIRST: Bi<number> = { en: 2, ja: 5 };
/** Words in quotes as one list: "a" and "b", or 「a」と「b」. */
const list = (words: readonly string[]): Bi => ({
  en: words.length === 2 ? `"${words[0]}" and "${words[1]}"` : `${words.slice(0, -1).map((w) => `"${w}"`).join(", ")}, and "${words.at(-1)}"`,
  ja: words.length === 2 ? `「${words[0]}」と「${words[1]}」` : words.map((w) => `「${w}」`).join("、"),
});

export function HideWords() {
  const t = useT();
  const [mode, setMode] = useState<Mode>("next");
  const [read, setRead] = useState(12);
  const [picked, setPicked] = useState<number | null>(null);

  const text = t(TEXT);
  const sentence = t(NEW_SENTENCE);
  const words = useMemo(() => vocabulary(text), [text]);
  const spots = hideable(sentence, mode);
  const wanted = picked ?? t(FIRST);
  const at = spots.includes(wanted) ? wanted : spots[0]!;
  const guesses = guess(words, text.slice(0, read), sentence, at, mode);
  const answer = sentence[at]!;
  const right = guesses.find((g) => g.word === answer)!.p;
  const best = guesses[0]!;
  const top = leaders(guesses);
  const made = text.slice(0, read).reduce((n, s) => n + hideable(s, mode).length, 0);

  return (
    <div>
      <Choice label={{ en: "Task", ja: "課題" }} options={MODES} value={mode} onChange={setMode} />
      <div className="ssl-sentence">
        {sentence.map((w, i) => (
          <button
            key={i}
            type="button"
            className={i === at ? "ssl-word hidden" : mode === "next" && i > at ? "ssl-word later" : "ssl-word"}
            aria-pressed={i === at}
            aria-label={t({ en: `Hide "${w}"`, ja: `「${w}」を隠す` })}
            disabled={!spots.includes(i)}
            onClick={() => setPicked(i)}
          >
            {i === at ? "?" : w}
          </button>
        ))}
      </div>
      <div className="ssl-pair">
        <div>
          <div className="ssl-head">
            <T en={`${spots.length} training examples from one sentence`} ja={`1つの文からできる${spots.length}個の学習用の例`} />
          </div>
          <ol className="ssl-examples">
            {spots.map((i) => (
              <li key={i} className={i === at ? "on" : undefined}>
                <span>
                  {visible(sentence, i, mode).map((w, j) => (
                    <span key={j}>{w === null ? <b>[?]</b> : w} </span>
                  ))}
                </span>
                <span className="ssl-answer">→ {sentence[i]}</span>
              </li>
            ))}
          </ol>
        </div>
        <div>
          <div className="ssl-head">
            <T en="What the small model guesses" ja="小さなモデルの予測" />
          </div>
          <Bars bars={guesses.slice(0, 5).map((g) => ({ id: g.word, name: g.word, value: g.p, tone: g.word === answer ? 3 : 1 }))} max={1} format={percent} />
          <p className="ssl-note">
            <T en="Green marks the hidden word." ja="緑の棒が、隠した単語です。" />
          </p>
        </div>
      </div>
      <div className="controls">
        <Slider label={{ en: "Sentences the model has read", ja: "モデルが読んだ文の数" }} min={0} max={text.length} step={1} value={read} onChange={setRead} />
      </div>
      <Stats
        items={[
          { name: { en: "Training examples so far", ja: "これまでの学習用の例" }, value: made },
          { name: { en: "Labels written by a person", ja: "人が書いたラベル" }, value: 0 },
        ]}
      />
      <Readout>
        {read === 0 ? (
          <T en="The model has read nothing, so every word looks equally likely." ja="モデルはまだ何も読んでいないので、どの単語も同じくらいありそうに見えています。" />
        ) : top.length > 1 && top.some((g) => g.word === answer) ? (
          <T
            en={`The best guess is a tie at ${hedgedPercent(best.p).en} each, between ${list(top.map((g) => g.word)).en}. The hidden word "${answer}" is one of them, but the sentences read so far give the model no reason to pick it over ${top.length === 2 ? "the other" : "the others"}.`}
            ja={`いちばんの予測は${list(top.map((g) => g.word)).ja}の同点で、確率はどれも${hedgedPercent(best.p).ja}です。隠した単語「${answer}」もその中にありますが、これまでに読んだ文だけでは、ほかの単語ではなくこの単語を選ぶ理由がありません。`}
          />
        ) : best.word === answer ? (
          <T
            en={`The best guess is "${best.word}", with a probability of ${hedgedPercent(best.p).en}, and it is right. The sentence itself held the answer.`}
            ja={`いちばんの予測は「${best.word}」（確率${hedgedPercent(best.p).ja}）で、正解です。正解は、文そのものの中にありました。`}
          />
        ) : (
          <T
            en={`The best guess is "${best.word}", with a probability of ${hedgedPercent(best.p).en}. The hidden word is "${answer}", which got ${hedgedPercent(right).en}. This gap is the loss that training would lower.`}
            ja={`いちばんの予測は「${best.word}」（確率${hedgedPercent(best.p).ja}）です。隠した単語は「${answer}」で、その確率は${hedgedPercent(right).ja}でした。学習では、このような外れを損失として測り、小さくしていきます。`}
          />
        )}
      </Readout>
    </div>
  );
}
