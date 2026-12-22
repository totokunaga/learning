import { useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { T, useT, type Bi } from "../../i18n";
import { formatYear } from "../era";
import { MAYOR_STEPS, RUNGS, type MayorStepId, type Rung } from "./mayors";

const RUNG_NAME: Record<Rung, Bi> = {
  crown: { en: "King of the Franks", ja: "フランク王" },
  emptyThrone: { en: "Rules with the throne left empty", ja: "王座を空けたまま治める" },
  army: { en: "Leads the army and hands out land", ja: "軍を率い、土地を分け与える" },
  allFranks: { en: "Mayor of the whole kingdom", ja: "王国全体の宮宰" },
  childKing: { en: "Rules for a child king", ja: "子どもの王に代わって治める" },
  household: { en: "Runs the king's household and estates", ja: "王の家と領地を取りしきる" },
};

const STEP_TEXT: Record<MayorStepId, { mayor: Bi; king: Bi | null; body: Bi }> = {
  y613: {
    mayor: { en: "A mayor in each part", ja: "各地の宮宰" },
    king: { en: "Chlothar II", ja: "クロタール2世" },
    body: {
      en: "Chlothar II rules the whole kingdom, but Neustria, Austrasia, and Burgundy each keep a mayor of the palace. In Latin the title is maior domus, head of the household. The mayor runs the royal household, its lands, and its staff.",
      ja: "クロタール2世が王国全体を治めますが、ネウストリア、アウストラシア、ブルグンドにはそれぞれ宮宰が置かれています。ラテン語ではマヨル・ドムス、「家の長」という意味です。宮宰は王の家と領地、そこで働く人々を取りしきりました。",
    },
  },
  y639: {
    mayor: { en: "The mayors", ja: "宮宰たち" },
    king: { en: "Child kings", ja: "子どもの王たち" },
    body: {
      en: "King Dagobert I dies. His sons Sigibert III and Clovis II are small children, so the mayors govern in their name. Many later Merovingian kings also came to the throne young, and some died young.",
      ja: "ダゴベルト1世が亡くなります。息子のシギベルト3世とクローヴィス2世はまだ幼く、宮宰が王の名前で国を治めました。その後のメロヴィング朝の王にも、幼くして王位につき、若くして亡くなった者が多くいました。",
    },
  },
  y687: {
    mayor: { en: "Pepin of Herstal", ja: "ピピン（中ピピン）" },
    king: { en: "Theuderic III", ja: "テウデリク3世" },
    body: {
      en: "Pepin of Herstal, mayor of Austrasia, defeats the Neustrians at the battle of Tertry and becomes mayor of the whole kingdom. He keeps King Theuderic III on the throne.",
      ja: "アウストラシアの宮宰ピピン（中ピピン）が、テルトリーの戦いでネウストリアを破り、王国全体の宮宰になります。彼はテウデリク3世を王座にとどめておきました。",
    },
  },
  y732: {
    mayor: { en: "Charles Martel", ja: "カール・マルテル" },
    king: { en: "Theuderic IV", ja: "テウデリク4世" },
    body: {
      en: "Pepin's son Charles beats an Umayyad army from Spain between Tours and Poitiers. Most sources give 732, and some historians argue for 733. Charles leads the Franks to war almost every year and rewards his followers with land. His nickname, Martel, means the hammer.",
      ja: "ピピンの息子カールが、トゥールとポワティエの間で、イベリア半島から来たウマイヤ朝の軍を破ります。多くの史料は732年としますが、733年とする歴史家もいます。カールはほぼ毎年フランク人を率いて戦い、家来に土地を与えて報いました。あだ名のマルテルは「鉄槌（ハンマー）」という意味です。",
    },
  },
  y737: {
    mayor: { en: "Charles Martel", ja: "カール・マルテル" },
    king: null,
    body: {
      en: "King Theuderic IV dies, and Charles does not name a new one. Until Charles himself dies in 741, the Franks have no king at all.",
      ja: "テウデリク4世が亡くなりますが、カールは新しい王を立てません。カール自身が741年に亡くなるまで、フランク人には王がまったくいませんでした。",
    },
  },
  y743: {
    mayor: { en: "Pepin the Short and Carloman", ja: "ピピン（小ピピン）とカールマン" },
    king: { en: "Childeric III", ja: "キルデリク3世" },
    body: {
      en: "Charles's sons Pepin and Carloman put a Merovingian, Childeric III, back on the throne. They faced revolts, and a king from the old royal family made their rule look lawful.",
      ja: "カールの息子ピピンとカールマンは、メロヴィング家のキルデリク3世を王座に戻します。彼らは各地の反乱に直面していて、古い王家の王がいれば、自分たちの支配が正しいものに見えたのです。",
    },
  },
  y751: {
    mayor: { en: "Pepin the Short", ja: "ピピン（小ピピン）" },
    king: { en: "Childeric III", ja: "キルデリク3世" },
    body: {
      en: "Pepin's envoys ask Pope Zachary whether the man with the title or the man with the power should be king. The Frankish royal annals say the pope chose the man with the power. Childeric III's long hair, the mark of a Merovingian king, is cut, and he is sent to a monastery. The Franks choose Pepin as king at Soissons, and he is anointed with holy oil. In 754 Pope Stephen II came to Francia and anointed Pepin again.",
      ja: "ピピンの使者が教皇ザカリアスに、王の称号をもつ者と、実際の力をもつ者のどちらが王になるべきかとたずねます。フランク王国の年代記によると、教皇は力をもつ者だと答えました。メロヴィング家の王のしるしだった長い髪を切られたキルデリク3世は、修道院へ送られます。フランク人はソワソンでピピンを王に選び、ピピンは聖なる油を注がれました。754年には教皇ステファヌス2世がフランク王国を訪れ、ピピンにもう一度油を注ぎました。",
    },
  },
};

function Token({ kind, label, crowned = kind === "king" }: { kind: "mayor" | "king"; label: string; crowned?: boolean }) {
  return (
    <motion.span layoutId={`fr-${kind}`} className={`fr-token ${kind}`} transition={{ type: "spring", stiffness: 140, damping: 18 }}>
      {crowned && (
        <svg viewBox="-11 -9 22 16" width="18" height="13" aria-hidden>
          <path d="M -10 6 L -10 -4 L -5 1 L 0 -8 L 5 1 L 10 -4 L 10 6 Z" />
        </svg>
      )}
      {label}
    </motion.span>
  );
}

export function MayorsLadder() {
  const t = useT();
  const [i, setI] = useState(0);
  const step = MAYOR_STEPS[i]!;
  const text = STEP_TEXT[step.id];
  const king = text.king ? t(text.king) : "";

  return (
    <div>
      <div className="fr-pills" role="tablist">
        {MAYOR_STEPS.map((s, k) => (
          <button
            key={s.id}
            type="button"
            role="tab"
            aria-selected={k === i}
            className={k === i ? "fr-pill active" : "fr-pill"}
            onClick={() => setI(k)}
          >
            {t(formatYear(s.year))}
          </button>
        ))}
      </div>
      <div className="fr-layout">
        <LayoutGroup>
          <div className="fr-ladder-wrap">
            <ol className="fr-ladder">
              {[...RUNGS].reverse().map((r) => (
                <li key={r} className={r === step.mayor ? "fr-rung on" : "fr-rung"}>
                  <span className="fr-rung-name">{t(RUNG_NAME[r])}</span>
                  <span className="fr-rung-slot">
                    {r === "crown" && step.king === "throne" && <Token kind="king" label={king} />}
                    {r === "crown" && step.king === "none" && (
                      <span className="fr-empty">
                        <T en="Empty throne" ja="空の王座" />
                      </span>
                    )}
                    {r === step.mayor && <Token kind="mayor" label={t(text.mayor)} crowned={r === "crown"} />}
                  </span>
                </li>
              ))}
            </ol>
            <div className="fr-monastery">
              <span className="fr-rung-name">
                <T en="Monastery" ja="修道院" />
              </span>
              <span className="fr-rung-slot">{step.king === "monastery" && <Token kind="king" label={king} />}</span>
            </div>
          </div>
        </LayoutGroup>
        <AnimatePresence mode="wait">
          <motion.div
            key={step.id}
            className="fr-card"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <div className="fr-card-sub">
              <span className="fr-year">{t(formatYear(step.year))}</span>
            </div>
            <p>{t(text.body)}</p>
            <p className="fr-legend">
              <span className="fr-token mayor small">
                <T en="Mayor" ja="宮宰" />
              </span>
              <span className="fr-token king small">
                <T en="Merovingian king" ja="メロヴィング家の王" />
              </span>
            </p>
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="controls">
        <button type="button" className="btn" onClick={() => setI(i - 1)} disabled={i === 0}>
          <T en="← Back" ja="← 戻る" />
        </button>
        <button type="button" className="btn primary" onClick={() => setI(i + 1)} disabled={i === MAYOR_STEPS.length - 1}>
          <T en="Next →" ja="次へ →" />
        </button>
      </div>
    </div>
  );
}
