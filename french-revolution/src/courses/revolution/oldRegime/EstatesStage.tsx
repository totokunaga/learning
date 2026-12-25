import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { T, useLang, useT, type Bi } from "../../../i18n";
import { Stage } from "../../../components/ui";
import { apportion, dotEstates, drawEstate, ESTATES, ESTIMATES, type Estate, type Estimate } from "./estates";

const DOTS = 250;
const COLS = 25;
const GAP = 16;

const ESTATE_NAME: Record<Estate, Bi> = {
  clergy: { en: "First Estate: clergy", ja: "第一身分：聖職者" },
  nobility: { en: "Second Estate: nobles", ja: "第二身分：貴族" },
  third: { en: "Third Estate: everyone else", ja: "第三身分：それ以外のすべての人" },
};

const BORN: Record<Estate, Bi> = {
  clergy: { en: "a future priest, monk, or nun", ja: "将来の司祭や修道士、修道女" },
  nobility: { en: "a noble", ja: "貴族" },
  third: { en: "a commoner: most likely a peasant", ja: "平民。おそらく農民" },
};

const SOURCE: Record<Estimate["id"], { label: Bi; note: Bi }> = {
  sieyes: {
    label: { en: "Sieyès, 1789", ja: "シエイエス（1789年）" },
    note: {
      en: "Sieyès's own count in What Is the Third Estate?: 80,400 clergy and at most 110,000 nobles among 25 to 26 million people.",
      ja: "シエイエスが『第三身分とは何か』で示した数です。2500万〜2600万人のうち、聖職者8万400人、貴族は多くても11万人。",
    },
  },
  low: {
    label: { en: "Historians: low", ja: "歴史家の推計：少なめ" },
    note: {
      en: "About 115,000 clergy (Hanson, Tackett) and 110,000 to 120,000 nobles (Chaussinand-Nogaret) among about 28 million people.",
      ja: "約2800万人のうち、聖職者約11万5000人（ハンソン、タケット）、貴族11万〜12万人（ショシナン＝ノガレ）。",
    },
  },
  high: {
    label: { en: "Historians: high", ja: "歴史家の推計：多め" },
    note: {
      en: "About 150,000 clergy and as many as 400,000 nobles (Doyle). Counts differ because historians define a noble family differently.",
      ja: "聖職者約15万人、貴族は多ければ40万人（ドイル）。貴族の家族をどう数えるかで、歴史家の数字はちがってきます。",
    },
  },
};

const fmt = (n: number, lang: "en" | "ja") =>
  n >= 1_000_000
    ? lang === "ja" ? `${Math.round(n / 10_000)}万人` : `${(n / 1_000_000).toFixed(1)} million`
    : lang === "ja" ? `${n.toLocaleString("ja-JP")}人` : n.toLocaleString("en-US");

/** 250 dots for the people of France, colored by estate. "Be born in 1789" draws one person at random. */
export function EstatesStage() {
  const t = useT();
  const lang = useLang();
  const [which, setWhich] = useState<Estimate["id"]>("sieyes");
  const [births, setBirths] = useState<{ estate: Estate; dot: number; n: number }[]>([]);
  const estimate = ESTIMATES.find((e) => e.id === which)!;
  const dots = dotEstates(apportion(estimate.people, DOTS));
  const total = ESTATES.reduce((s, e) => s + estimate.people[e], 0);
  const last = births.at(-1);

  const beBorn = () => {
    const estate = drawEstate(estimate.people, Math.random());
    const mine = dots.flatMap((e, i) => (e === estate ? [i] : []));
    setBirths((b) => [...b.slice(-199), { estate, dot: mine[Math.floor(Math.random() * mine.length)]!, n: (b.at(-1)?.n ?? 0) + 1 }]);
  };
  const counts = Object.fromEntries(ESTATES.map((e) => [e, births.filter((b) => b.estate === e).length])) as Record<Estate, number>;
  const rows = Math.ceil(DOTS / COLS);
  const at = (i: number) => [(i % COLS) * GAP + GAP / 2, Math.floor(i / COLS) * GAP + GAP / 2] as const;

  return (
    <Stage
      title={{ en: "Count the kingdom", ja: "王国の人々を数える" }}
      hint={{ en: "Switch between the counts, then press the button to be born in 1789 as one person picked at random.", ja: "数え方を切りかえてから、ボタンを押して、1789年にランダムに選ばれた1人として生まれてみましょう。" }}
    >
      <div className="oldr-seg" role="group" aria-label={t({ en: "Whose count", ja: "だれの推計か" })}>
        {ESTIMATES.map((e) => (
          <button key={e.id} type="button" className={e.id === which ? "active" : ""} aria-pressed={e.id === which} onClick={() => setWhich(e.id)}>
            {t(SOURCE[e.id].label)}
          </button>
        ))}
      </div>
      <p className="oldr-note">{t(SOURCE[which].note)}</p>
      <div className="oldr-estates-wrap">
      <div className="oldr-estates">
        <svg viewBox={`0 0 ${COLS * GAP} ${rows * GAP}`} className="oldr-dots" role="img" aria-label={t({ en: "250 dots, one for every 1 in 250 people", ja: "250個の点。1個が人口の250分の1" })}>
          {dots.map((e, i) => {
            const [x, y] = at(i);
            return <circle key={i} className={`oldr-dot oldr-${e}`} cx={x} cy={y} r={5.6} />;
          })}
          <AnimatePresence>
            {last && (
              <motion.circle
                key={last.n}
                className={`oldr-ring oldr-${last.estate}`}
                cx={at(last.dot)[0]}
                cy={at(last.dot)[1]}
                initial={{ r: 40, opacity: 0 }}
                animate={{ r: 9, opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ type: "spring", stiffness: 200, damping: 18 }}
              />
            )}
          </AnimatePresence>
        </svg>
        <ul className="oldr-legend">
          {ESTATES.map((e) => (
            <li key={e}>
              <i className={`oldr-swatch oldr-${e}`} />
              <span>{t(ESTATE_NAME[e])}</span>
              <b>{fmt(estimate.people[e], lang)}</b>
              <small>{((estimate.people[e] / total) * 100).toFixed(1)}%</small>
            </li>
          ))}
        </ul>
      </div>
      </div>
      <div className="oldr-born">
        <button type="button" className="btn primary" onClick={beBorn}>
          <T en="Be born in 1789" ja="1789年に生まれる" />
        </button>
        <div aria-live="polite" className="oldr-born-text">
          {last ? (
            <motion.span key={last.n} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}>
              {t({ en: `You are ${BORN[last.estate].en}.`, ja: `あなたは${BORN[last.estate].ja}です。` })}{" "}
              <span className="oldr-tally">
                {t({
                  en: `Births so far: ${counts.third} ${counts.third === 1 ? "commoner" : "commoners"}, ${counts.nobility} ${counts.nobility === 1 ? "noble" : "nobles"}, ${counts.clergy} future clergy.`,
                  ja: `これまでの誕生：平民${counts.third}人、貴族${counts.nobility}人、将来の聖職者${counts.clergy}人。`,
                })}
              </span>
            </motion.span>
          ) : (
            <T en="Each dot is 1 in 250 people. How often do you think you would be born privileged?" ja="点1個は人口の250分の1です。特権身分に生まれる確率はどれくらいだと思いますか？" />
          )}
        </div>
      </div>
    </Stage>
  );
}
