import { useState } from "react";
import { motion } from "motion/react";
import { T, useLang, useT, type Bi } from "../../../i18n";
import { formatDate } from "../../../geo/dates";
import { Stage } from "../../../components/ui";
import { MOST_YES, PLEBISCITES, inflation, type PlebisciteId } from "./votes";

const QUESTION: Record<PlebisciteId, { year: Bi; question: Bi; note: Bi }> = {
  year8: {
    year: { en: "1800, Year VIII", ja: "1800年（共和暦8年）" },
    question: { en: "Accept the Constitution of Year VIII?", ja: "共和暦8年憲法を受け入れるか？" },
    note: {
      en: "The constitution had already been in force for six weeks when the result was announced. In 1972 the historian Claude Langlois went back to the registers, department by department, and showed that the interior ministry had inflated the totals. The interior minister since 25 December 1799 was Lucien Bonaparte.",
      ja: "結果が発表されたとき、この憲法はすでに6週間前から実施されていました。1972年、歴史家クロード・ラングロワは県ごとに名簿を調べなおし、内務省が票数を水増ししていたことを示しました。1799年12月25日から内務大臣だったのは、リュシアン・ボナパルトです。",
    },
  },
  year10: {
    year: { en: "1802, Year X", ja: "1802年（共和暦10年）" },
    question: { en: "Make Bonaparte consul for life?", ja: "ボナパルトを終身統領にするか？" },
    note: {
      en: "Voters signed yes or no in open registers, under their own names. The 8,374 who wrote no included Lafayette, the hero of 1789.",
      ja: "投票者は、公開の名簿に自分の名前で「賛成」か「反対」を書きました。反対と書いた8374人のなかには、1789年の英雄ラファイエットもいました。",
    },
  },
  year12: {
    year: { en: "1804, Year XII", ja: "1804年（共和暦12年）" },
    question: { en: "Make the imperial title hereditary in Napoleon's family?", ja: "皇帝の位をナポレオンの一族で世襲にするか？" },
    note: {
      en: "The army and navy reported 450,000 yes votes and not a single no. Aulard found that hard to believe. Napoleon had been proclaimed Emperor in May, months before the count.",
      ja: "陸軍と海軍は45万の賛成票を報告し、反対は1票もありませんでした。オラールは、これは信じがたいと書いています。ナポレオンは、開票より何か月も前の5月に皇帝と宣言されていました。",
    },
  },
};

const fmt = (n: number, lang: string) => n.toLocaleString(lang === "ja" ? "ja-JP" : "en-US");

export function Plebiscites() {
  const t = useT();
  const lang = useLang();
  const [estimate, setEstimate] = useState(false);

  return (
    <Stage
      title={{ en: "Three plebiscites: the count and the doubt", ja: "3回の国民投票：発表された数と疑い" }}
      hint={{ en: "Switch the 1800 vote between the official count and Langlois's estimate.", ja: "1800年の投票を、公式の数とラングロワの推定とで切りかえてみましょう。" }}
    >
      <div className="bo-pleb-toggle" role="radiogroup" aria-label={t({ en: "Which count for 1800", ja: "1800年の数え方" })}>
        <button type="button" role="radio" aria-checked={!estimate} className={!estimate ? "btn primary" : "btn"} onClick={() => setEstimate(false)}>
          <T en="Official count" ja="公式の数" />
        </button>
        <button type="button" role="radio" aria-checked={estimate} className={estimate ? "btn primary" : "btn"} onClick={() => setEstimate(true)}>
          <T en="Langlois's estimate" ja="ラングロワの推定" />
        </button>
      </div>

      <div className="bo-pleb-legend" aria-hidden>
        <span>
          <i className="bo-swatch yes" />
          <T en="Yes" ja="賛成" />
        </span>
        <span>
          <i className="bo-swatch added" />
          <T en="Yes votes Langlois found added" ja="ラングロワが水増しと見た賛成票" />
        </span>
        <span>
          <i className="bo-swatch no" />
          <T en="No" ja="反対" />
        </span>
      </div>

      <ul className="bo-pleb">
        {PLEBISCITES.map((p) => {
          const q = QUESTION[p.id];
          const shown = estimate && p.estimatedYes ? p.estimatedYes : p.yes;
          const x = inflation(p);
          return (
            <li key={p.id} className="bo-pleb-row">
              <div className="bo-pleb-head">
                <strong>{t(q.year)}</strong>
                <span>{t(q.question)}</span>
              </div>
              <div className="bo-pleb-bar" role="img" aria-label={t({ en: `${fmt(shown, "en")} yes, ${fmt(p.no, "en")} no`, ja: `賛成${fmt(shown, "ja")}、反対${fmt(p.no, "ja")}` })}>
                <motion.span className="bo-bar yes" initial={false} animate={{ width: `${(shown / MOST_YES) * 100}%` }} transition={{ type: "spring", stiffness: 90, damping: 18 }} />
                {p.estimatedYes && (
                  <motion.span
                    className="bo-bar added"
                    initial={false}
                    animate={{ width: estimate ? `${((p.yes - p.estimatedYes) / MOST_YES) * 100}%` : "0%", opacity: estimate ? 1 : 0 }}
                    transition={{ type: "spring", stiffness: 90, damping: 18 }}
                  />
                )}
                <span className="bo-bar no" style={{ width: `max(2px, ${(p.no / MOST_YES) * 100}%)` }} />
              </div>
              <div className="bo-pleb-numbers">
                <span>
                  <T en="Yes" ja="賛成" /> <b>{fmt(shown, lang)}</b>
                  {estimate && p.estimatedYes && (
                    <T en={` (official: ${fmt(p.yes, "en")})`} ja={`（公式：${fmt(p.yes, "ja")}）`} />
                  )}
                </span>
                <span>
                  <T en="No" ja="反対" /> <b>{fmt(p.no, lang)}</b>
                </span>
                <span className="bo-pleb-date">
                  <T en="Proclaimed " ja="発表 " />
                  {formatDate(p.proclaimed, lang)}
                </span>
              </div>
              {estimate && x && (
                <motion.p className="bo-pleb-x" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  <T
                    en={`The official yes count was ${x.toFixed(1)} times Langlois's estimate of about 1.55 million, roughly double.`}
                    ja={`公式の賛成票は、ラングロワが推定した約155万票の${x.toFixed(1)}倍で、ほぼ2倍でした。`}
                  />
                </motion.p>
              )}
              <p className="bo-pleb-note">{t(q.note)}</p>
            </li>
          );
        })}
      </ul>
      <p className="bo-source">
        <T
          en={'Official figures: Alphonse Aulard, Histoire politique de la Révolution française (1921), from the Bulletin des lois. Estimate: Claude Langlois, "Le plébiscite de l\'an VIII ou le coup d\'État du 18 pluviôse an VIII", Annales historiques de la Révolution française, 1972. For 1802 and 1804 the chart shows only the official counts. For 1804 a later report gave a second official count, 3,572,329 yes.'}
          ja={'公式の数：アルフォンス・オラール『フランス革命政治史』（1921年）、法令公報による。推定：クロード・ラングロワ「共和暦8年の国民投票、あるいは共和暦8年プリュヴィオーズ18日のクーデタ」『フランス革命史年報』1972年。1802年と1804年のグラフは公式の数だけです。1804年については、のちの報告による賛成3,572,329という別の公式の数もあります。'}
        />
      </p>
    </Stage>
  );
}
