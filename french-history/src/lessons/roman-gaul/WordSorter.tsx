import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { T, useT, type Bi } from "../../i18n";
import { ORIGINS, WORDS, nextWord, tally, type Guesses, type Origin, type WordId } from "./words";

const ORIGIN_NAME: Record<Origin, Bi> = {
  latin: { en: "Latin", ja: "ラテン語" },
  gaulish: { en: "Gaulish", ja: "ガリア語" },
  frankish: { en: "Frankish", ja: "フランク語" },
};

const ORIGIN_NOTE: Record<Origin, Bi> = {
  latin: { en: "the language of Rome", ja: "ローマの言葉" },
  gaulish: { en: "the Celtic language of Gaul", ja: "ガリアのケルト系の言葉" },
  frankish: { en: "the Germanic language of the Franks", ja: "フランク人のゲルマン系の言葉" },
};

const MEANING: Record<WordId, { meaning: Bi; story: Bi }> = {
  chene: {
    meaning: { en: "oak", ja: "オークの木" },
    story: { en: "Many Gaulish words that survived name plants, animals, and things in the countryside.", ja: "残ったガリア語の単語には、植物や動物、いなかの物の名前が多くあります。" },
  },
  cheval: {
    meaning: { en: "horse", ja: "馬" },
    story: { en: "Caballus was the everyday Latin word for a work horse. The formal word, equus, did not survive in French speech.", ja: "caballus は、働く馬を指すふだんのラテン語でした。改まった言い方の equus は、フランス語の話し言葉には残りませんでした。" },
  },
  guerre: {
    meaning: { en: "war", ja: "戦争" },
    story: { en: "English war comes from the same Frankish word, by way of Norman French.", ja: "英語の war も、ノルマン人のフランス語を通して、同じフランク語から来ています。" },
  },
  fromage: {
    meaning: { en: "cheese", ja: "チーズ" },
    story: { en: "Formaticus meant made in a mold, because cheese was pressed into a form.", ja: "formaticus は「型で作った」という意味です。チーズは型に入れて固めたからです。" },
  },
  alouette: {
    meaning: { en: "lark", ja: "ヒバリ" },
    story: { en: "Roman writers already noted that alauda was a Gaulish word. Caesar even gave the name to a legion he raised in Gaul.", ja: "ローマの作家たちは、alauda がガリア語だと書き残しています。カエサルは、ガリアで集めた軍団にこの名前をつけたほどです。" },
  },
  jardin: {
    meaning: { en: "garden", ja: "庭" },
    story: { en: "The Frankish word meant a fenced space. English yard comes from the same root.", ja: "このフランク語は、囲いのある場所という意味でした。英語の yard も同じ語から来ています。" },
  },
  maison: {
    meaning: { en: "house", ja: "家" },
    story: { en: "A mansio was a place to stay the night, such as an inn on a Roman road.", ja: "mansio は、ローマの道路沿いの宿のように、一晩泊まる場所のことでした。" },
  },
  bleu: {
    meaning: { en: "blue", ja: "青" },
    story: { en: "Several French color words, such as blanc (white), came from Frankish.", ja: "blanc（白）など、フランス語の色の言葉のいくつかはフランク語から来ています。" },
  },
  mouton: {
    meaning: { en: "sheep", ja: "羊" },
    story: { en: "English took mutton from French after 1066, so this Gaulish word reached English too.", ja: "1066年以降、英語はフランス語から mutton（羊肉）を取り入れました。このガリア語は英語にまで届いたのです。" },
  },
};

const BIN_X: Record<Origin, number> = { latin: -1, gaulish: 0, frankish: 1 };

const CARD = {
  enter: { opacity: 0, y: -16, scale: 0.9 },
  show: { opacity: 1, y: 0, scale: 1 },
  leave: (o: Origin | undefined) => ({ opacity: 0, y: 90, x: o ? BIN_X[o] * 180 : 0, scale: 0.5 }),
};

export function WordSorter() {
  const t = useT();
  const [guesses, setGuesses] = useState<Guesses>({});
  const [last, setLast] = useState<WordId | null>(null);
  const word = nextWord(guesses);
  const score = tally(guesses);
  const lastWord = last ? WORDS.find((w) => w.id === last)! : null;
  const lastGuess = last ? guesses[last] : undefined;

  const guess = (o: Origin) => {
    if (!word) return;
    setGuesses({ ...guesses, [word.id]: o });
    setLast(word.id);
  };

  return (
    <div className="rg-sorter">
      <div className="rg-score" aria-live="polite">
        <span className="rg-score-right">✓ {score.right}</span>
        <span className="rg-score-wrong">✗ {score.wrong}</span>
        <span>
          <T en={`${score.left} left`} ja={`残り${score.left}語`} />
        </span>
      </div>
      <div className="rg-deck">
        <AnimatePresence mode="popLayout" custom={lastWord?.origin}>
          {word ? (
            <motion.div
              key={word.id}
              className="rg-word"
              custom={lastWord?.origin}
              variants={CARD}
              initial="enter"
              animate="show"
              exit="leave"
              transition={{ duration: 0.35 }}
            >
              <span className="rg-word-fr" lang="fr">
                {word.french}
              </span>
              <span className="rg-word-hint">{t({ en: "Where does it come from?", ja: "どこから来た言葉？" })}</span>
            </motion.div>
          ) : (
            <motion.div key="done" className="rg-word done" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
              <span className="rg-word-hint">
                <T
                  en={`You sorted all ${WORDS.length} words and got ${score.right} right.`}
                  ja={`${WORDS.length}語すべてを分けました。正解は${score.right}語です。`}
                />
              </span>
              <button
                type="button"
                className="btn"
                onClick={() => {
                  setGuesses({});
                  setLast(null);
                }}
              >
                <T en="Try again" ja="もう一度" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <div className="rg-bins">
        {ORIGINS.map((o) => (
          <div key={o} className={`rg-bin ${o}`}>
            <button type="button" className="rg-bin-btn" onClick={() => guess(o)} disabled={!word}>
              <span className="rg-bin-name">{t(ORIGIN_NAME[o])}</span>
              <span className="rg-bin-note">{t(ORIGIN_NOTE[o])}</span>
            </button>
            <ul className="rg-bin-words">
              <AnimatePresence>
                {WORDS.filter((w) => w.origin === o && guesses[w.id] !== undefined).map((w) => (
                  <motion.li
                    key={w.id}
                    layout
                    initial={{ opacity: 0, scale: 0.4 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    className={guesses[w.id] === o ? "right" : "wrong"}
                    lang="fr"
                  >
                    {w.french}
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          </div>
        ))}
      </div>
      <div className="rg-reveal" aria-live="polite">
        {lastWord && lastGuess && (
          <motion.div key={lastWord.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <p>
              <strong className={lastGuess === lastWord.origin ? "rg-ok" : "rg-no"}>
                {lastGuess === lastWord.origin ? t({ en: "Right.", ja: "正解。" }) : t({ en: "Not quite.", ja: "おしい。" })}
              </strong>
              {t({ en: " ", ja: "" })}
              <span lang="fr">{lastWord.french}</span>
              {t({ en: ` (${MEANING[lastWord.id].meaning.en}) `, ja: `（${MEANING[lastWord.id].meaning.ja}）` })}
              <T
                en={
                  <>
                    comes from {ORIGIN_NAME[lastWord.origin].en} <em>{lastWord.source}</em>.
                  </>
                }
                ja={
                  <>
                    は{ORIGIN_NAME[lastWord.origin].ja}の <em>{lastWord.source}</em> から来ています。
                  </>
                }
              />
              {t({ en: " ", ja: "" })}
              {t(MEANING[lastWord.id].story)}
            </p>
          </motion.div>
        )}
      </div>
    </div>
  );
}
