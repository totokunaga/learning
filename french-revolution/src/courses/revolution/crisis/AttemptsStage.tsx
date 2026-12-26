import { useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { T, useLang, useT, type Bi } from "../../../i18n";
import { Stage } from "../../../components/ui";
import { formatDate } from "../../../geo/dates";
import { PEOPLE } from "../../../people/people";
import { ATTEMPTS, BLOCKERS, blockedSoFar, type Attempt, type Blocker, type Outcome } from "./attempts";

const BLOCKER: Record<Blocker, Bi> = {
  court: { en: "The court", ja: "宮廷" },
  notables: { en: "The Notables", ja: "名士会" },
  parlement: { en: "The Parlement", ja: "高等法院" },
  provinces: { en: "The provinces", ja: "地方" },
};

const TEXT: Record<Attempt["id"], { plan: Bi; result: Bi }> = {
  turgot: {
    plan: {
      en: "Save money and let the economy grow: free the grain trade, abolish the guilds, and replace the corvée on the roads with a tax on landowners.",
      ja: "お金を節約し、経済を育てる。穀物の取引を自由にし、同業組合を廃止し、道路の賦役のかわりに土地の持ち主への税をかける。",
    },
    result: {
      en: "The Parlement of Paris protested, and the king forced the edicts through on 12 March 1776. Courtiers whom the reforms hurt turned the king against Turgot, and most of his edicts were undone after he fell.",
      ja: "パリ高等法院が抗議し、国王は1776年3月12日に勅令を強引に登録させました。改革で損をする宮廷の人々が国王をテュルゴーから引きはなし、テュルゴーが失脚すると勅令の多くはとり消されました。",
    },
  },
  necker: {
    plan: {
      en: "Pay for the war in America with loans instead of new taxes. Necker borrowed about 520 to 530 million livres, and his account of 1781 showed the public a surplus.",
      ja: "アメリカでの戦争の費用を、新しい税ではなく借金でまかなう。ネッケルは約5億2000万〜5億3000万リーヴルを借り、1781年の報告書では国民に黒字を見せました。",
    },
    result: {
      en: "Nobody blocked it, and the bill came later. Every loan added interest that had to be paid each year. Necker was dismissed after he demanded a seat on the king's council.",
      ja: "だれも止めなかったので、つけはあとで回ってきました。借金のたびに、毎年払う利子がふえたのです。ネッケルは国王の顧問会議の席を求めたあと、解任されました。",
    },
  },
  calonne: {
    plan: {
      en: "A single land tax paid by every landowner, nobles and clergy included. Calonne asked an Assembly of Notables, chosen by the king, to approve it.",
      ja: "貴族も聖職者もふくめ、土地の持ち主全員が払う1つの土地税。カロンヌは、国王が選んだ名士会にこれを認めてもらおうとしました。",
    },
    result: {
      en: "The Notables met from 22 February 1787. They balked at the size of the deficit and suspected Calonne himself was to blame, and many said that only the nation could consent to such a tax. The king dismissed Calonne on 8 April.",
      ja: "名士会は1787年2月22日から開かれました。名士たちは赤字の大きさに反発し、カロンヌ自身に責任があるのではと疑い、その多くが、こうした税に同意できるのは国民だけだと言いました。国王は4月8日にカロンヌを解任しました。",
    },
  },
  brienne: {
    plan: {
      en: "Brienne, one of the Notables, replaced Calonne and sent a land tax and a stamp tax to the Parlement of Paris to be registered as law.",
      ja: "名士の1人だったブリエンヌがカロンヌのあとをつぎ、土地税と印紙税を法として登録させるため、パリ高等法院に送りました。",
    },
    result: {
      en: "The Parlement refused and declared that only the Estates-General could consent to new taxes. The king forced the taxes through on 6 August 1787 and exiled the judges to Troyes, then gave way and recalled them.",
      ja: "高等法院は拒み、新しい税に同意できるのは全国三部会だけだと宣言しました。国王は1787年8月6日に税を強引に登録させ、判事たちをトロワに追放しましたが、のちに折れて呼びもどしました。",
    },
  },
  mayEdicts: {
    plan: {
      en: "On 8 May 1788 the justice minister Lamoignon took from the Parlements their power to register laws and gave it to a new plenary court of men the king named, so that no court could refuse his taxes again.",
      ja: "1788年5月8日、司法大臣ラモワニョンは、法を登録する権限を高等法院からとりあげ、国王が任命した人々でつくる新しい全院法廷にあたえました。もうどの法院にも国王の税を拒ませないためです。",
    },
    result: {
      en: "Towns with a Parlement rose to defend it. At Grenoble on 7 June crowds threw roof tiles at the troops, and on 21 July an assembly of the three orders of Dauphiné met at Vizille and demanded the Estates-General.",
      ja: "高等法院のある都市が、法院を守ろうと立ちあがりました。6月7日、グルノーブルでは群衆が兵士に屋根がわらを投げつけ、7月21日にはドーフィネの3身分の代表がヴィジルに集まって、全国三部会を求めました。",
    },
  },
  summons: {
    plan: {
      en: "With the treasury running out of cash, Brienne gave in. On 8 August 1788 the king set the Estates-General for 1 May 1789.",
      ja: "国庫の現金がつきかけ、ブリエンヌは折れました。1788年8月8日、国王は全国三部会を1789年5月1日に開くと決めました。",
    },
    result: {
      en: "On 16 August the treasury began paying part of what it owed in notes instead of cash. Brienne resigned on 25 August, and Necker came back. No king had called the Estates-General since 1614.",
      ja: "8月16日、国庫は支払いの一部を現金ではなく手形で払いはじめました。ブリエンヌは8月25日に辞任し、ネッケルがもどってきました。全国三部会を召集した国王は、1614年以来いませんでした。",
    },
  },
};

const STAMP = (o: Outcome): Bi =>
  o.kind === "blocked"
    ? { en: `Refused: ${BLOCKER[o.by].en}`, ja: `拒否：${BLOCKER[o.by].ja}` }
    : o.kind === "postponed"
      ? { en: "Put off: the bill came later", ja: "先送り：つけはあとで" }
      : { en: "Called for 1 May 1789", ja: "1789年5月1日に召集" };

/** The crown's ways out of debt, one at a time. Each stamp shows who said no, until the last plan nobody could refuse. */
export function AttemptsStage() {
  const t = useT();
  const lang = useLang();
  const [step, setStep] = useState(0);
  const last = ATTEMPTS.length - 1;
  const said = blockedSoFar(step);
  const done = step === last;

  return (
    <Stage
      title={{ en: "Every way out, blocked", ja: "どの出口もふさがれた" }}
      hint={{ en: "Try each plan in turn and watch who says no. The chips at the top light up as each one refuses.", ja: "計画を順に試して、だれが拒んだのかを見ましょう。拒んだ相手の札が、上で光ります。" }}
    >
      <ul className="crisis-blockers" aria-label={t({ en: "Who said no", ja: "拒んだ相手" })}>
        {BLOCKERS.map((b) => (
          <li key={b} className={said.includes(b) ? "on" : ""}>
            <motion.span initial={false} animate={said.includes(b) ? { scale: [1, 1.18, 1] } : { scale: 1 }} transition={{ duration: 0.45 }}>
              {t(BLOCKER[b])}
            </motion.span>
          </li>
        ))}
        <li className={done ? "goal on" : "goal"}>
          <motion.span initial={false} animate={done ? { scale: [1, 1.18, 1] } : { scale: 1 }} transition={{ duration: 0.45 }}>
            {t({ en: "Estates-General", ja: "全国三部会" })}
          </motion.span>
        </li>
      </ul>

      <LayoutGroup>
        <ol className="crisis-attempts">
          <AnimatePresence initial={false}>
            {ATTEMPTS.slice(0, step + 1).map((a, i) => {
              const open = i === step;
              return (
                <motion.li
                  key={a.id}
                  layout
                  className={`crisis-attempt ${a.outcome.kind}${open ? " open" : ""}`}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setStep(i)}
                >
                  <motion.div layout="position" className="crisis-attempt-head">
                    <span className="crisis-when">
                      {formatDate(a.from, lang)} – {formatDate(a.to, lang)}
                    </span>
                    <span className="crisis-who">{a.minister ? t(PEOPLE[a.minister].name) : ""}</span>
                    <motion.span
                      key={`${a.id}-${open}`}
                      className="crisis-stamp"
                      initial={open ? { scale: 2.2, opacity: 0, rotate: -14 } : false}
                      animate={{ scale: 1, opacity: 1, rotate: -4 }}
                      transition={{ type: "spring", stiffness: 260, damping: 16, delay: open ? 0.35 : 0 }}
                    >
                      {t(STAMP(a.outcome))}
                    </motion.span>
                  </motion.div>
                  {open && (
                    <motion.div className="crisis-attempt-body" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}>
                      <p>
                        <strong>
                          <T en="The plan" ja="計画" />
                        </strong>{" "}
                        {t(TEXT[a.id].plan)}
                      </p>
                      <p>
                        <strong>
                          <T en="What happened" ja="結果" />
                        </strong>{" "}
                        {t(TEXT[a.id].result)}
                      </p>
                    </motion.div>
                  )}
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ol>
      </LayoutGroup>

      <div className="crisis-next">
        {done ? (
          <button type="button" className="btn" onClick={() => setStep(0)}>
            <T en="Start again" ja="最初から" />
          </button>
        ) : (
          <button type="button" className="btn primary" onClick={() => setStep((s) => Math.min(last, s + 1))}>
            <T en="Try the next way out" ja="次の出口を試す" />
          </button>
        )}
        <span className="crisis-count">{t({ en: `Plan ${step + 1} of ${ATTEMPTS.length}`, ja: `計画 ${step + 1} / ${ATTEMPTS.length}` })}</span>
      </div>
    </Stage>
  );
}
