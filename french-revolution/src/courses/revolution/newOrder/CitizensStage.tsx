import { useState, type CSSProperties } from "react";
import { AnimatePresence, motion } from "motion/react";
import { T, useLang, useT, type Bi } from "../../../i18n";
import { Stage } from "../../../components/ui";
import { ACTIVE, DEPUTIES, PASSIVE, PEOPLE, PER_DOT, STEPS, percent, remaining, sieve, type Kind, type Step } from "./citizens";

const RULE: Record<Step, { button: Bi; rule: Bi; result: Bi }> = {
  everyone: {
    button: { en: "Everyone", ja: "全員" },
    rule: { en: "Everyone living in France in 1791.", ja: "1791年にフランスに住んでいたすべての人。" },
    result: { en: "about 28 million people", ja: "約2800万人" },
  },
  men: {
    button: { en: "Men of 25 and over", ja: "25歳以上の男性" },
    rule: {
      en: "Only a man aged 25 or older, born or naturalized French, could ever vote. Women, children, and younger men drop out at once.",
      ja: "投票できる可能性があるのは、フランス生まれか帰化した25歳以上の男性だけです。女性、子ども、若い男性はここで外れます。",
    },
    result: { en: "about 7.3 million men", ja: "約730万人の男性" },
  },
  active: {
    button: { en: "Active citizens", ja: "能動市民" },
    rule: {
      en: "He also had to pay direct tax worth at least three days' wages, and he could not be a servant. Those who passed were active citizens. The rest, about 3 million, were passive citizens: protected by the law, but with no vote.",
      ja: "さらに、3日分の賃金以上の直接税を納め、使用人ではないことが条件でした。条件を満たした人が能動市民です。満たさなかった約300万人は受動市民で、法律に守られても投票はできませんでした。",
    },
    result: { en: "4,298,360 active citizens", ja: "能動市民4,298,360人" },
  },
  electors: {
    button: { en: "Electors", ja: "選挙人" },
    rule: {
      en: "Active citizens did not choose the deputies. They chose electors, about 1 in 100 of them, who had to own or rent property worth 100 to 400 days' wages a year, depending on the place. The electors then chose the 745 deputies.",
      ja: "能動市民が議員を直接選んだのではありません。能動市民が選んだのは選挙人で、およそ100人に1人でした。選挙人には、土地によって年100〜400日分の賃金にあたる財産を持つか借りていることが求められました。その選挙人が745人の議員を選びました。",
    },
    result: { en: "about 43,000 electors", ja: "選挙人約4万3000人" },
  },
};

const KIND: Record<Kind, Bi> = {
  active: { en: "can still vote", ja: "まだ投票できる" },
  passive: { en: "passive citizen: no vote", ja: "受動市民：投票できない" },
  excluded: { en: "never had a vote", ja: "はじめから投票できない" },
};

const COLS = 20;

/** Apply the 1791 rules one at a time and watch 28 million people shrink to the men who chose the deputies. */
export function CitizensStage() {
  const t = useT();
  const lang = useLang();
  const [step, setStep] = useState<Step>("everyone");
  const kinds = sieve(step);
  const left = remaining(step);
  const fmt = (n: number) => n.toLocaleString(lang === "ja" ? "ja-JP" : "en-US");

  return (
    <Stage
      title={{ en: "Who could vote in 1791?", ja: "1791年にだれが投票できたか" }}
      hint={{ en: "Apply the rules of the Constitution of 1791 one at a time, from left to right.", ja: "1791年憲法の決まりを、左から順に1つずつ当てはめてみましょう。" }}
    >
      <div className="neword-steps" role="group" aria-label={t({ en: "Rules", ja: "決まり" })}>
        {STEPS.map((s, i) => (
          <button key={s} type="button" className={s === step ? "active" : ""} aria-pressed={s === step} onClick={() => setStep(s)}>
            <span className="neword-step-n">{i + 1}</span>
            {t(RULE[s].button)}
          </button>
        ))}
      </div>

      <div className="neword-sieve-wrap">
        <div className="neword-sieve">
          <div className="neword-dots" role="img" aria-label={t({ en: `${fmt(left)} people left`, ja: `残り${fmt(left)}人` })} style={{ "--cols": COLS } as CSSProperties}>
            {kinds.map((k, i) => (
              <motion.span
                key={i}
                className={`neword-dot ${k}`}
                initial={false}
                animate={{ scale: k === "excluded" ? 0.55 : 1, opacity: k === "excluded" ? 0.35 : 1 }}
                transition={{ duration: 0.35, delay: (i % COLS) * 0.012 + Math.floor(i / COLS) * 0.02 }}
              />
            ))}
            <AnimatePresence>
              {step === "electors" && (
                <motion.div className="neword-zoom" initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.6 }} transition={{ type: "spring", stiffness: 260, damping: 24 }}>
                  <div className="neword-zoom-title">
                    <T en="Inside one green dot: 100 active citizens" ja="緑の点1つの中：能動市民100人" />
                  </div>
                  <div className="neword-zoom-grid">
                    {Array.from({ length: 100 }, (_, i) => (
                      <motion.span key={i} className={i === 0 ? "neword-mini elector" : "neword-mini"} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 + i * 0.006 }} />
                    ))}
                  </div>
                  <div className="neword-zoom-note">
                    <T en="1 of them is an elector" ja="そのうち選挙人は1人" />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="neword-sieve-panel">
            <AnimatePresence mode="wait">
              <motion.div key={step} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
                <div className="neword-left">{t(RULE[step].result)}</div>
                <div className="neword-share">
                  {percent(left, PEOPLE) ? (
                    <T en={`${percent(left, PEOPLE)}% of everyone`} ja={`全体の${percent(left, PEOPLE)}%`} />
                  ) : (
                    <T en="under 1% of everyone" ja="全体の1%未満" />
                  )}
                </div>
                <p className="neword-rule">{t(RULE[step].rule)}</p>
              </motion.div>
            </AnimatePresence>
            <ul className="neword-sieve-key">
              {(["active", "passive", "excluded"] as const).map((k) => (
                <li key={k}>
                  <i className={`neword-dot ${k}`} />
                  {t(KIND[k])}
                </li>
              ))}
              <li className="neword-per">
                <T en={`Each dot is ${fmt(PER_DOT)} people`} ja={`点1つは${fmt(PER_DOT)}人`} />
              </li>
            </ul>
          </div>
        </div>
      </div>
      <p className="neword-credit">
        <T
          en={`Rules from the Constitution of 1791 (Title III). ${fmt(ACTIVE)} active citizens and 28 million people from the French Wikipedia article on the constitution. About ${fmt(PASSIVE)} passive citizens and electors at about 1% of active citizens are rounder estimates; ${DEPUTIES} deputies is the constitution's own number.`}
          ja={`決まりは1791年憲法（第3編）による。能動市民${fmt(ACTIVE)}人と人口2800万人は、フランス語版ウィキペディアの憲法の記事による。受動市民約${fmt(PASSIVE)}人と、選挙人が能動市民の約1%という数は、よりおおまかな推定。議員${DEPUTIES}人は憲法が定めた数。`}
        />
      </p>
    </Stage>
  );
}
