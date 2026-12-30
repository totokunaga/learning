import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { range } from "../../../lib/math";
import { T, useLang, useT, type Bi } from "../../../i18n";
import { Choice, Readout, Stats } from "../../../components/viz";
import { bag, extra, KEY_WORDS, sameBag, SENTENCE, swap, type GroupSize } from "./bag";
import { join } from "../shared/corpus";

const SIZES: Readonly<Record<`${GroupSize}`, Bi>> = {
  "1": { en: "single words", ja: "1語ずつ" },
  "2": { en: "pairs", ja: "2語の組" },
  "3": { en: "triples", ja: "3語の組" },
};
/** A modest vocabulary, to show how fast the number of possible groups grows. */
const VOCABULARY = 20_000;
const POSSIBLE: Readonly<Record<`${GroupSize}`, Bi>> = {
  "1": { en: "20 thousand", ja: "2万" },
  "2": { en: "400 million", ja: "4億" },
  "3": { en: "8 trillion", ja: "8兆" },
};
const spring = { type: "spring", stiffness: 320, damping: 30 } as const;

function Bag({ title, groups, odd }: { title: Bi; groups: ReadonlyMap<string, number>; odd: readonly string[] }) {
  const t = useT();
  return (
    <div className="nb-bag">
      <div className="nl-cap">{t(title)}</div>
      <div className="nb-items">
        <AnimatePresence mode="popLayout" initial={false}>
          {[...groups]
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([g, n]) => (
              <motion.span
                key={g}
                layout
                className={odd.includes(g) ? "nb-item odd" : "nb-item"}
                initial={{ opacity: 0, y: -26 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.6 }}
                transition={spring}
              >
                {g} <b>× {n}</b>
              </motion.span>
            ))}
        </AnimatePresence>
      </div>
    </div>
  );
}

export function SameBag() {
  const t = useT();
  const lang = useLang();
  const words = SENTENCE[lang];
  const start = range(words.length);
  const [order, setOrder] = useState<readonly number[]>(start);
  const [held, setHeld] = useState<number | null>(null);
  const [size, setSize] = useState<`${GroupSize}`>("1");
  const n = Number(size) as GroupSize;
  // The two languages have sentences of different lengths, so a language switch starts over.
  const valid = order.length === words.length ? order : start;
  const now = valid.map((i) => words[i]!);
  const [a, b] = [bag(words, n), bag(now, n)];
  const changed = join[lang](now) !== join[lang](words);
  const same = sameBag(a, b);

  const press = (i: number) => {
    if (held === null) return setHeld(i);
    setOrder(swap(valid, held, i));
    setHeld(null);
  };

  return (
    <div>
      <p className="nl-cap">
        <T en="A restaurant review" ja="あるレストランの口コミ" />
      </p>
      <div className="nl-sentence tight">
        {valid.map((w, i) => (
          <motion.button key={w} layout transition={spring} type="button" className={`nl-word ${held === i ? "pick" : ""}`} aria-pressed={held === i} onClick={() => press(i)}>
            {words[w]}
          </motion.button>
        ))}
      </div>
      <div className="controls nb-row">
        <button
          type="button"
          className="btn primary"
          onClick={() => {
            const [i, j] = KEY_WORDS[lang];
            setOrder(swap(valid, valid.indexOf(i), valid.indexOf(j)));
            setHeld(null);
          }}
        >
          {t({ en: `Swap ${words[KEY_WORDS.en[0]]} and ${words[KEY_WORDS.en[1]]}`, ja: `「${words[KEY_WORDS.ja[0]]}」と「${words[KEY_WORDS.ja[1]]}」を入れ替える` })}
        </button>
        <button
          type="button"
          className="btn"
          disabled={!changed}
          onClick={() => {
            setOrder(start);
            setHeld(null);
          }}
        >
          <T en="Put it back" ja="元に戻す" />
        </button>
      </div>
      <Choice label={{ en: "Count", ja: "数え方" }} options={SIZES} value={size} onChange={setSize} />
      <div className="nl-two">
        <Bag title={{ en: "Bag of the first review", ja: "元の口コミの袋" }} groups={a} odd={extra(a, b)} />
        <Bag title={{ en: "Bag of your review", ja: "あなたの口コミの袋" }} groups={b} odd={extra(b, a)} />
      </div>
      <Stats
        items={[
          { name: { en: "The two bags", ja: "2つの袋" }, value: same ? <T en="the same" ja="同じ" /> : <T en="different" ja="違う" /> },
          {
            name: { en: `Possible groups with ${VOCABULARY.toLocaleString("en-US")} words`, ja: `単語が${VOCABULARY.toLocaleString("en-US")}種類のとき、ありうる組の数` },
            value: t(POSSIBLE[size]),
          },
        ]}
      />
      <Readout>
        {held !== null ? (
          <T en={`You picked up "${now[held]}". Click the word it should trade places with.`} ja={`「${now[held]}」を選びました。入れ替える相手をクリックしてください。`} />
        ) : !changed ? (
          <T en="Both bags come from the same sentence, so of course they match. Swap two words." ja="どちらも同じ文から作った袋なので、当然同じです。単語を2つ入れ替えてみましょう。" />
        ) : same ? (
          <T
            en={`Your review says "${join.en(now)}". The bags are still equal, so a program that sees only the bags cannot tell the two reviews apart.`}
            ja={`口コミは「${join.ja(now)}」に変わりました。それでも袋の中身は同じなので、袋しか見ないプログラムには、2つの口コミの区別がつきません。`}
          />
        ) : (
          <T
            en="Orange marks what only one bag has. Longer groups keep some of the order, so the two reviews now look different. The cost is a much larger number of possible groups."
            ja="オレンジは、片方の袋にしかない組です。長い組は語順の一部を保持するので、2つの口コミを区別できるようになりました。その代わり、ありうる組の数が大きく増えます。"
          />
        )}
      </Readout>
    </div>
  );
}
