import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { FranceMap } from "../../components/FranceMap";
import { MAP_WIDTH, PLACES, pathOf, project } from "../../components/geo";
import { T, useT, type Bi } from "../../i18n";
import { centerOf, gainsAt, isFrench, REGIONS, STEPS, WARS, yearsAtWar, type RegionId, type StepId, type WarId } from "./borders";

const REGION: Record<RegionId, Bi> = {
  alsace: { en: "Alsace", ja: "アルザス" },
  strasbourg: { en: "Strasbourg", ja: "ストラスブール" },
  artois: { en: "Artois", ja: "アルトワ" },
  roussillon: { en: "Roussillon", ja: "ルシヨン" },
  flanders: { en: "Flanders", ja: "フランドル" },
  "franche-comte": { en: "Franche-Comté", ja: "フランシュ＝コンテ" },
  lorraine: { en: "Lorraine", ja: "ロレーヌ" },
  savoy: { en: "Savoy", ja: "サヴォワ" },
  nice: { en: "Nice", ja: "ニース" },
  avignon: { en: "Avignon", ja: "アヴィニョン" },
  corsica: { en: "Corsica", ja: "コルシカ" },
};

const STEP_TEXT: Record<StepId, { title: Bi; body: Bi }> = {
  accession: {
    title: { en: "Louis XIV becomes king", ja: "ルイ14世の即位" },
    body: {
      en: "Louis XIV is 4. France is at war with Spain and with the Holy Roman Emperor, the Thirty Years' War. The striped lands are inside today's France but not yet part of the kingdom.",
      ja: "ルイ14世は4歳です。フランスはスペインや神聖ローマ皇帝と戦っています。三十年戦争です。しま模様の土地は、今のフランスの中にありますが、まだ王国には入っていません。",
    },
  },
  westphalia: {
    title: { en: "Peace of Westphalia", ja: "ウェストファリア条約" },
    body: {
      en: "The Thirty Years' War ends in Germany. France gains most of the Habsburg lands and rights in Alsace. The war with Spain goes on.",
      ja: "ドイツでの三十年戦争が終わりました。フランスはアルザスにあったハプスブルク家の領地と権利の大部分を手に入れます。スペインとの戦争はまだ続きます。",
    },
  },
  pyrenees: {
    title: { en: "Treaty of the Pyrenees", ja: "ピレネー条約" },
    body: {
      en: "Peace with Spain at last. France gains Roussillon in the south and Artois in the north, and Louis is to marry the Spanish princess Maria Theresa.",
      ja: "ようやくスペインと講和しました。フランスは南のルシヨンと北のアルトワを手に入れ、ルイはスペイン王女マリー・テレーズと結婚することになりました。",
    },
  },
  aix: {
    title: { en: "Treaty of Aix-la-Chapelle", ja: "アーヘンの和約" },
    body: {
      en: "Louis claims part of the Spanish Netherlands through his wife and invades it in the War of Devolution. He keeps Lille, Douai, and other towns of Flanders.",
      ja: "ルイは妻の権利を理由にスペイン領ネーデルラントの一部を要求し、南ネーデルラント継承戦争で攻めこみました。リール、ドゥエーなどフランドルの町を手に入れます。",
    },
  },
  nijmegen: {
    title: { en: "Treaties of Nijmegen", ja: "ナイメーヘンの和約" },
    body: {
      en: "The Dutch War ends. Spain gives up Franche-Comté and more towns in Flanders. In 1680, the city of Paris gives Louis the title \"the Great.\"",
      ja: "オランダ戦争が終わりました。スペインはフランシュ＝コンテとフランドルのさらに多くの町を手放します。1680年、パリ市はルイに「大王」の称号を贈りました。",
    },
  },
  strasbourg: {
    title: { en: "Strasbourg taken", ja: "ストラスブールの併合" },
    body: {
      en: "In peacetime, French troops march into Strasbourg, a free city of the Holy Roman Empire, and Louis annexes it.",
      ja: "戦争のない時期に、フランス軍が神聖ローマ帝国の自由都市ストラスブールに入り、ルイはこの町を併合しました。",
    },
  },
  ryswick: {
    title: { en: "Treaty of Ryswick", ja: "ライスワイク条約" },
    body: {
      en: "Most of Europe fought France in the Nine Years' War. At the peace, France keeps Strasbourg but gives back Lorraine, which its armies had occupied, and most of its other recent conquests.",
      ja: "ファルツ戦争（九年戦争）では、ヨーロッパの大部分がフランスと戦いました。講和でフランスはストラスブールを守りましたが、軍が占領していたロレーヌや、最近手に入れた土地の多くを返しました。",
    },
  },
  utrecht: {
    title: { en: "Treaty of Utrecht", ja: "ユトレヒト条約" },
    body: {
      en: "The War of the Spanish Succession ends. Louis's grandson keeps the throne of Spain as Philip V, but France and Spain must never be joined under one king. France's borders barely move. When Louis dies in 1715, the lands still striped have not yet joined France.",
      ja: "スペイン継承戦争が終わりました。ルイの孫はフェリペ5世としてスペイン王位を守りましたが、フランスとスペインを1人の王が治めることは禁じられました。フランスの国境はほとんど動きません。1715年にルイが亡くなったとき、しま模様の残る土地はまだフランスに入っていませんでした。",
    },
  },
};

const WAR: Record<WarId, Bi> = {
  "thirty-years": { en: "Thirty Years' War", ja: "三十年戦争" },
  spain: { en: "War with Spain", ja: "スペインとの戦争" },
  devolution: { en: "War of Devolution", ja: "南ネーデルラント継承戦争" },
  dutch: { en: "Dutch War", ja: "オランダ戦争" },
  reunions: { en: "War of the Reunions", ja: "再統合戦争" },
  "nine-years": { en: "Nine Years' War", ja: "ファルツ戦争" },
  "spanish-succession": { en: "War of the Spanish Succession", ja: "スペイン継承戦争" },
};

const SPAN = { from: 1643, to: 1715 } as const;
const pct = (y: number) => `${((y - SPAN.from) / (SPAN.to - SPAN.from)) * 100}%`;
const PARIS = project(PLACES.paris);
const span = (from: number, to: number): Bi => ({ en: `${from} to ${to}`, ja: `${from}〜${to}年` });

export function BordersMap() {
  const t = useT();
  const [index, setIndex] = useState(0);
  const step = STEPS[index]!;
  const gains = new Set(gainsAt(step.year).map((r) => r.id));
  const last = index === STEPS.length - 1;
  const text = STEP_TEXT[step.id];
  return (
    <div className="lx-borders">
      <ol className="lx-years">
        {STEPS.map((s, i) => (
          <li key={s.id}>
            <button type="button" className={`lx-year${i === index ? " on" : ""}`} onClick={() => setIndex(i)} aria-current={i === index ? "step" : undefined}>
              {i === index && <motion.span layoutId="lx-border-ring" className="lx-year-ring" />}
              <span>{s.year}</span>
            </button>
          </li>
        ))}
      </ol>
      <div className="lx-borders-body">
        <FranceMap label={{ en: `France's borders in ${step.year}`, ja: `${step.year}年のフランスの国境` }}>
          <defs>
            <pattern id="lx-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <rect width="6" height="6" className="lx-hatch-bg" />
              <line x1="0" y1="0" x2="0" y2="6" className="lx-hatch-line" />
            </pattern>
          </defs>
          {REGIONS.map((r) => {
            const french = isFrench(r, step.year);
            const fresh = gains.has(r.id);
            return (
              <g key={r.id} className={`lx-region${french ? " french" : " foreign"}${fresh ? " fresh" : ""}`}>
                <path d={pathOf(r.outline)} fill={french ? undefined : "url(#lx-hatch)"} />
                {fresh && (
                  <motion.path
                    d={pathOf(r.outline)}
                    className="lx-flash"
                    initial={{ opacity: 0.9 }}
                    animate={{ opacity: [0.9, 0.2, 0.9, 0.35] }}
                    transition={{ duration: 1.8, delay: 0.9 }}
                  />
                )}
              </g>
            );
          })}
          <circle cx={PARIS[0]} cy={PARIS[1]} r={5} className="lx-paris" />
          <text x={PARIS[0] + 8} y={PARIS[1] + 4} className="lx-label">
            {t({ en: "Paris", ja: "パリ" })}
          </text>
          {[...gains].map((id) => {
            const r = REGIONS.find((g) => g.id === id)!;
            const [cx, cy] = project(centerOf(r));
            return (
              <g key={`${step.id}-${id}`}>
                <motion.line
                  x1={PARIS[0]}
                  y1={PARIS[1]}
                  x2={cx}
                  y2={cy}
                  className="lx-march"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.9, ease: "easeInOut" }}
                />
                <motion.circle
                  r={5}
                  className="lx-army"
                  initial={{ cx: PARIS[0], cy: PARIS[1] }}
                  animate={{ cx, cy }}
                  transition={{ duration: 0.9, ease: "easeInOut" }}
                />
                <text x={cx} y={cy - 10} textAnchor="middle" className="lx-label strong">
                  {t(REGION[id])}
                </text>
              </g>
            );
          })}
          {last &&
            REGIONS.filter((r) => !isFrench(r, 1715)).map((r) => {
              const [cx, cy] = project(centerOf(r));
              const edge = cx > MAP_WIDTH - 70 || r.id === "avignon";
              const below = r.id === "nice";
              return (
                <text key={r.id} x={edge ? cx - 10 : cx} y={below ? cy + 18 : cy + 4} textAnchor={edge ? "end" : "middle"} className="lx-label later">
                  {t(REGION[r.id])} {r.joined}
                </text>
              );
            })}
        </FranceMap>
        <AnimatePresence mode="wait">
          <motion.div key={step.id} className="lx-card" initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: 0.25 }}>
            <div className="lx-card-time">{step.year}</div>
            <h3>{t(text.title)}</h3>
            <p>{t(text.body)}</p>
            <ul className="lx-legend">
              <li>
                <span className="lx-swatch kingdom" /> <T en="Kingdom of France" ja="フランス王国" />
              </li>
              <li>
                <span className="lx-swatch fresh" /> <T en="Gained at this step" ja="このとき得た土地" />
              </li>
              <li>
                <span className="lx-swatch foreign" /> <T en="Not yet French" ja="まだフランスでない土地" />
              </li>
            </ul>
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="lx-wars" aria-label={t({ en: "France's wars from 1643 to 1715", ja: "1643〜1715年のフランスの戦争" })}>
        <div className="lx-wars-track">
          <div className="lx-personal" style={{ left: pct(1661), width: `calc(${pct(1715)} - ${pct(1661)})` }} />
          {WARS.map((w) => (
            <div
              key={w.id}
              className={`lx-war${w.from <= step.year && step.year <= w.to ? " on" : ""}`}
              style={{ left: pct(Math.max(w.from, SPAN.from)), width: `calc(${pct(w.to)} - ${pct(Math.max(w.from, SPAN.from))})` }}
              title={`${t(WAR[w.id])}, ${t(span(w.from, w.to))}`}
            />
          ))}
          <motion.div className="lx-now" initial={false} animate={{ left: pct(step.year) }} transition={{ type: "spring", stiffness: 120, damping: 20 }} />
        </div>
        <div className="lx-wars-ends">
          <span>1643</span>
          <span>1715</span>
        </div>
        <p className="lx-wars-note">
          {t({
            en: `Gold bars are wars. From 1661, when Louis began to rule alone, to his death in 1715, France was at war in ${yearsAtWar(1661, 1715)} of ${1715 - 1661} years.`,
            ja: `金色の帯は戦争の期間です。ルイが親政を始めた1661年から亡くなる1715年までの${1715 - 1661}年のうち、フランスは${yearsAtWar(1661, 1715)}年間戦争をしていました。`,
          })}
        </p>
        <p className="lx-wars-names">
          {WARS.filter((w) => w.from <= step.year && step.year <= w.to).map((w) => (
            <span key={w.id}>
              {t(WAR[w.id])} ({t(span(w.from, w.to))})
            </span>
          ))}
        </p>
      </div>
      <div className="controls">
        <button type="button" className="btn" onClick={() => setIndex(index - 1)} disabled={index === 0}>
          <T en="← Earlier" ja="← 前へ" />
        </button>
        <button type="button" className="btn primary" onClick={() => setIndex(index + 1)} disabled={last}>
          <T en="Next treaty →" ja="次の条約 →" />
        </button>
      </div>
    </div>
  );
}
