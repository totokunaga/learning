import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { T, useLang, useT, type Bi } from "../../../i18n";
import { Stage } from "../../../components/ui";
import { ACCOUNT, ACCOUNTS, balance, scaleTop, type AccountId } from "./accounts";

const W = 360;
const H = 250;
const BASE = 214;
const TOP = 26;
const BAR = 96;
const IN_X = 58;
const OUT_X = 206;
const PER = (BASE - TOP) / scaleTop(ACCOUNTS.map((id) => ACCOUNT[id]));
const ease = { duration: 0.8, ease: [0.3, 0.7, 0.3, 1] } as const;

const NAME: Record<AccountId, { label: Bi; note: Bi }> = {
  necker1781: {
    label: { en: "Necker, 1781", ja: "ネッケル（1781年）" },
    note: {
      en: "Necker's Compte rendu, printed in 20,000 copies, told the public that ordinary receipts were larger than ordinary spending, but it left out the cost of the war. Calonne later said the true balance for 1781 was a deficit of about 50 million.",
      ja: "ネッケルの『国王への財政報告書』は2万部刷られ、ふだんの収入はふだんの支出より多いと国民に伝えました。ただし、戦争の費用は入っていませんでした。のちにカロンヌは、1781年の本当の収支は約5000万リーヴルの赤字だったと述べています。",
    },
  },
  brienne1788: {
    label: { en: "Brienne, 1788", ja: "ブリエンヌ（1788年）" },
    note: {
      en: "Brienne published a new account in March 1788. Even the ordinary spending, before any one-off costs or repayments, was larger than what came in.",
      ja: "ブリエンヌは1788年3月に新しい報告書を公表しました。それによると、一時的な支出や借金の返済を入れなくても、ふだんの支出だけで、入ってくるお金を上回っていました。",
    },
  },
};

/** Millions of livres: "160.7" in English, "1億6074万" in Japanese. */
const fmt = (millions: number, lang: "en" | "ja") => {
  if (lang === "en") return millions.toFixed(1);
  const man = Math.round(millions * 100);
  const oku = Math.floor(man / 10_000);
  return oku ? `${oku}億${man % 10_000 ? `${man % 10_000}万` : ""}` : `${man}万`;
};

/** Two bars, money in and money out, for the account the student picks. The gap between them is the deficit. */
export function AccountsStage() {
  const t = useT();
  const lang = useLang();
  const [id, setId] = useState<AccountId>("brienne1788");
  const [all, setAll] = useState(false);
  const [borrow, setBorrow] = useState(false);
  const a = ACCOUNT[id];
  const hasExtra = a.extraordinary !== null;
  const withAll = all && hasExtra;
  const gap = balance(a, withAll);
  const out = a.ordinary + (withAll ? a.extraordinary! : 0);
  const loans = borrow && withAll && a.covered !== null ? a.covered : 0;
  const y = (v: number) => BASE - v * PER;
  const pick = (next: AccountId) => {
    setId(next);
    setBorrow(false);
  };

  return (
    <Stage
      title={{ en: "Two accounts of the royal treasury", ja: "国庫の2つの報告書" }}
      hint={{ en: "Compare the two accounts. For 1788, add the one-off spending, then see how the gap was filled.", ja: "2つの報告書をくらべましょう。1788年は、一時的な支出を加えてから、穴がどう埋められたかを見てみましょう。" }}
    >
      <div className="crisis-controls">
        <div className="crisis-seg" role="group" aria-label={t({ en: "Which account", ja: "どの報告書か" })}>
          {ACCOUNTS.map((k) => (
            <button key={k} type="button" className={k === id ? "active" : ""} aria-pressed={k === id} onClick={() => pick(k)}>
              {t(NAME[k].label)}
            </button>
          ))}
        </div>
        <label className={hasExtra ? "crisis-check" : "crisis-check off"}>
          <input
            type="checkbox"
            checked={withAll}
            disabled={!hasExtra}
            onChange={(e) => {
              setAll(e.target.checked);
              if (!e.target.checked) setBorrow(false);
            }}
          />
          {hasExtra ? (
            <T en="Add one-off spending and loan repayments" ja="一時的な支出と借金の返済を加える" />
          ) : (
            <T en="Necker printed no one-off spending" ja="ネッケルは一時的な支出をのせていない" />
          )}
        </label>
      </div>

      <div className="crisis-accounts-wrap">
      <div className="crisis-accounts">
        <svg viewBox={`0 0 ${W} ${H}`} className="crisis-bars" role="img" aria-label={t({ en: `Money in and money out, in millions of livres. Balance ${gap.toFixed(1)}`, ja: `入るお金と出るお金（単位100万リーヴル）。収支${gap.toFixed(1)}` })}>
          <defs>
            <pattern id="crisis-hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <rect width="7" height="7" className="crisis-hatch-bg" />
              <line x1="0" y1="0" x2="0" y2="7" className="crisis-hatch-line" strokeWidth="3" />
            </pattern>
          </defs>
          <line x1={20} x2={W - 20} y1={BASE} y2={BASE} className="crisis-axis" />
          <text x={IN_X + BAR / 2} y={BASE + 22} className="crisis-bar-label">
            {t({ en: "Money in", ja: "入るお金" })}
          </text>
          <text x={OUT_X + BAR / 2} y={BASE + 22} className="crisis-bar-label">
            {t({ en: "Money out", ja: "出るお金" })}
          </text>

          <g className="crisis-in">
            <motion.rect x={IN_X} width={BAR} rx={3} initial={false} animate={{ y: y(a.receipts), height: a.receipts * PER }} transition={ease} />
          </g>
          <g className="crisis-loan">
            <motion.rect x={IN_X} width={BAR} rx={3} initial={false} animate={{ y: y(a.receipts + loans), height: loans * PER }} transition={ease} />
          </g>
          <g className="crisis-ordinary">
            <motion.rect x={OUT_X} width={BAR} rx={3} initial={false} animate={{ y: y(a.ordinary), height: a.ordinary * PER }} transition={ease} />
          </g>
          <g className="crisis-extra">
            <motion.rect x={OUT_X} width={BAR} rx={3} initial={false} animate={{ y: y(out), height: (withAll ? a.extraordinary! : 0) * PER }} transition={ease} />
          </g>
          {gap < 0 && !loans && (
            <motion.rect
              key={`gap-${id}-${withAll}`}
              x={IN_X}
              width={BAR}
              fill="url(#crisis-hatch)"
              className="crisis-gap"
              initial={{ opacity: 0, y: y(a.receipts), height: 0 }}
              animate={{ opacity: 1, y: y(out), height: -gap * PER }}
              transition={{ ...ease, delay: 0.3 }}
            />
          )}

          <g className="crisis-num">
            <motion.text x={IN_X + BAR / 2} initial={false} animate={{ y: y(a.receipts) + 18 }} transition={ease}>
              {fmt(a.receipts, lang)}
            </motion.text>
            <motion.text x={OUT_X + BAR / 2} initial={false} animate={{ y: y(a.ordinary) + 18 }} transition={ease}>
              {fmt(a.ordinary, lang)}
            </motion.text>
            {withAll && (
              <motion.text x={OUT_X + BAR / 2} initial={{ opacity: 0, y: y(out) + 18 }} animate={{ opacity: 1, y: y(out) + 18 }} transition={ease}>
                +{fmt(a.extraordinary!, lang)}
              </motion.text>
            )}
            {loans > 0 && (
              <motion.text x={IN_X + BAR / 2} initial={{ opacity: 0, y: y(a.receipts) - 10 }} animate={{ opacity: 1, y: y(a.receipts + loans) + 18 }} transition={ease}>
                +{fmt(loans, lang)}
              </motion.text>
            )}
          </g>
        </svg>

        <div className="crisis-readout">
          <AnimatePresence mode="wait">
            <motion.div key={`${id}-${withAll}-${loans > 0}`} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
              <p className={gap >= 0 ? "crisis-balance good" : "crisis-balance bad"}>
                {gap >= 0
                  ? t({ en: `Surplus: ${fmt(gap, "en")} million livres`, ja: `黒字：${fmt(gap, "ja")}リーヴル` })
                  : t({ en: `Deficit: ${fmt(-gap, "en")} million livres`, ja: `赤字：${fmt(-gap, "ja")}リーヴル` })}
              </p>
              <p className="crisis-note">{t(NAME[id].note)}</p>
              {loans > 0 && (
                <p className="crisis-note">
                  <T
                    en="The gap was filled with 168 million livres of new loans and other one-off receipts. Every loan added interest to the next year's ordinary spending."
                    ja="穴は、新しい借金などの一時的な収入1億6800万リーヴルで埋められました。借りるたびに、次の年のふだんの支出に利子が加わりました。"
                  />
                </p>
              )}
            </motion.div>
          </AnimatePresence>
          {withAll && a.covered !== null && (
            <button type="button" className="btn primary" onClick={() => setBorrow((b) => !b)}>
              {borrow ? <T en="Take the loans away" ja="借金をとりのぞく" /> : <T en="Fill the gap" ja="穴を埋める" />}
            </button>
          )}
          <p className="crisis-unit">
            <T
              en="In millions of livres. Both accounts count the money that reached the treasury, after costs collected at source."
              ja="単位はリーヴル。どちらの報告書も、集める段階で差し引かれた費用をのぞき、国庫に届いたお金を数えています。"
            />
          </p>
        </div>
      </div>
      </div>
    </Stage>
  );
}
