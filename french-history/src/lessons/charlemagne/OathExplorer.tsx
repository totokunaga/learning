import { useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { T, useT } from "../../i18n";
import { PHRASES, wordOf } from "./oaths";

type Version = "sworn" | "today";

export function OathExplorer() {
  const t = useT();
  const [phrase, setPhrase] = useState(0);
  const [word, setWord] = useState<string>(PHRASES[0]!.romance[2]!);
  const [version, setVersion] = useState<Version>("sworn");
  const card = wordOf(word);

  const pick = (i: number) => {
    setPhrase(i);
    setWord(PHRASES[i]!.romance.find((w) => wordOf(w)?.latin !== wordOf(w)?.modern) ?? PHRASES[i]!.romance[0]!);
  };

  return (
    <div className="ch-oath">
      <div className="ch-oath-toggle" role="radiogroup" aria-label={t({ en: "Which French", ja: "どの時代のフランス語か" })}>
        {(["sworn", "today"] as const).map((v) => (
          <button key={v} type="button" role="radio" aria-checked={v === version} className={v === version ? "ch-chip active" : "ch-chip"} onClick={() => setVersion(v)}>
            {v === "sworn" ? <T en="As sworn in 842" ja="842年に誓われた言葉" /> : <T en="In French today" ja="今のフランス語" />}
          </button>
        ))}
      </div>

      <div className="ch-oath-row">
        <div className="ch-oath-who">
          {version === "sworn" ? (
            <T en="Louis the German, in the Romance language of Charles's army" ja="ルートヴィヒ・ドイツ人王が、シャルルの軍の言葉（ロマンス語）で" />
          ) : (
            <T en="The same words in modern French" ja="同じ文を今のフランス語で" />
          )}
        </div>
        <LayoutGroup>
          <p className="ch-oath-line" lang="fro">
            {PHRASES.map((p, i) => (
              <motion.button
                layout
                key={i}
                type="button"
                className={i === phrase ? `ch-phrase p${i} active` : `ch-phrase p${i}`}
                onClick={() => pick(i)}
              >
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={version}
                    initial={{ opacity: 0, y: version === "today" ? 10 : -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: version === "today" ? -10 : 10 }}
                    transition={{ duration: 0.35, delay: i * 0.06 }}
                  >
                    {(version === "sworn" ? p.romance : p.modern).join(" ")}
                  </motion.span>
                </AnimatePresence>
              </motion.button>
            ))}
          </p>
        </LayoutGroup>
      </div>

      <div className="ch-oath-row">
        <div className="ch-oath-who">
          <T en="Charles the Bald, in the Germanic language of Louis's army" ja="シャルル禿頭王が、ルートヴィヒの軍の言葉（ゲルマン語）で" />
        </div>
        <p className="ch-oath-line" lang="goh">
          {PHRASES.map((p, i) => (
            <button key={i} type="button" className={i === phrase ? `ch-phrase p${i} active` : `ch-phrase p${i}`} onClick={() => pick(i)}>
              {p.german.join(" ")}
            </button>
          ))}
        </p>
      </div>

      <p className="ch-meaning">
        <span className={`ch-dot p${phrase}`} />
        {t(PHRASES[phrase]!.meaning)}
      </p>

      <div className="ch-words" role="group" aria-label={t({ en: "Words in this phrase", ja: "この部分の単語" })}>
        {PHRASES[phrase]!.romance.map((w, i) => (
          <button key={`${w}-${i}`} type="button" className={w === word ? "ch-word active" : "ch-word"} onClick={() => setWord(w)}>
            {w.replace(/,$/, "")}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {card && (
          <motion.div key={word} className="ch-chain" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            {[
              { when: { en: "Latin", ja: "ラテン語" }, text: card.latin },
              { when: { en: "842", ja: "842年" }, text: word.replace(/,$/, "") },
              { when: { en: "French today", ja: "今のフランス語" }, text: card.modern },
            ].map((link, i) => (
              <motion.div
                key={i}
                className={i === 1 ? "ch-link now" : "ch-link"}
                initial={{ opacity: 0, x: -14 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.35 }}
              >
                {i > 0 && <span className="ch-arrow" aria-hidden>→</span>}
                <span className="ch-link-when">{t(link.when)}</span>
                <span className="ch-link-text">{link.text}</span>
              </motion.div>
            ))}
            <p className="ch-gloss">
              <T en="Meaning: " ja="意味：" />
              {t(card.meaning)}
              {card.note && <span className="ch-note">{t(card.note)}</span>}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
