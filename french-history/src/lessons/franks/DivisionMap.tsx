import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { MAINLAND, pathOf, project } from "../../components/geo";
import { T, useT, type Bi } from "../../i18n";
import { RIVERS } from "../gaul/rivers";
import { CAPITALS, SPLITS, type CapitalId, type KingId, type SplitId } from "./division";
import { Crown } from "./Crown";

const VIEW = { x: 168, y: 64, w: 127, h: 108 } as const;
const KM_100 = 36;

const CAPITAL_INFO: Record<CapitalId, { name: Bi; color: string; dx: number; dy: number; anchor: "start" | "end" }> = {
  paris: { name: { en: "Paris", ja: "パリ" }, color: "#5b8cff", dx: -6, dy: 2, anchor: "end" },
  orleans: { name: { en: "Orléans", ja: "オルレアン" }, color: "#f4a261", dx: -6, dy: 2, anchor: "end" },
  soissons: { name: { en: "Soissons", ja: "ソワソン" }, color: "#b98cf0", dx: -4, dy: -7, anchor: "end" },
  reims: { name: { en: "Reims", ja: "ランス" }, color: "#4ade80", dx: 6, dy: 2, anchor: "start" },
};

const KING_NAME: Record<KingId, Bi> = {
  clovis: { en: "Clovis", ja: "クローヴィス" },
  theuderic: { en: "Theuderic I", ja: "テウデリク1世" },
  chlodomer: { en: "Chlodomer", ja: "クロドメール" },
  childebert: { en: "Childebert I", ja: "キルデベルト1世" },
  chlothar: { en: "Chlothar I", ja: "クロタール1世" },
  charibert: { en: "Charibert I", ja: "カリベルト1世" },
  guntram: { en: "Guntram", ja: "グントラム" },
  sigibert: { en: "Sigibert I", ja: "シギベルト1世" },
  chilperic: { en: "Chilperic I", ja: "キルペリク1世" },
  chlothar2: { en: "Chlothar II", ja: "クロタール2世" },
};

const STEP_TEXT: Record<SplitId, { pill: Bi; title: Bi; body: Bi }> = {
  clovis: {
    pill: { en: "Before 511", ja: "511年より前" },
    title: { en: "One king", ja: "王は1人" },
    body: {
      en: "Clovis rules alone from Paris. By Frankish custom, the kingdom belongs to the royal family, and every son of a king gets a share when he dies.",
      ja: "クローヴィスがパリから1人で治めています。フランク人のしきたりでは、王国は王家の財産で、王が死ぬと息子全員が分け前を受け取ります。",
    },
  },
  split511: {
    pill: { en: "511", ja: "511年" },
    title: { en: "Four sons, four kingdoms", ja: "4人の息子に4つの王国" },
    body: {
      en: "Clovis dies, and Gregory of Tours says his four sons divided the kingdom in equal shares. Theuderic, his eldest son, born before Clovis married Clotilde, rules from Reims. Clotilde's three sons rule from Orléans, Paris, and Soissons. Each share was a patchwork of lands spread across Gaul, so the map marks only the capitals.",
      ja: "クローヴィスが亡くなり、トゥールのグレゴリウスによると、4人の息子が王国を等しく分けました。クロティルドと結婚する前に生まれた長男テウデリクはランスから治めます。クロティルドの3人の息子は、オルレアン、パリ、ソワソンから治めました。それぞれの分け前はガリア各地に散らばった土地の寄せ集めだったので、地図には都だけを示しています。",
    },
  },
  after524: {
    pill: { en: "524", ja: "524年" },
    title: { en: "Brothers take a brother's share", ja: "兄弟の分け前を奪う" },
    body: {
      en: "Chlodomer is killed fighting the Burgundians. Gregory says his brothers Childebert and Chlothar then murdered two of his young sons and took his lands. A third son escaped and became a monk. The town of Saint-Cloud, near Paris, is named after him.",
      ja: "クロドメールはブルグント人との戦いで死にます。グレゴリウスによると、兄弟のキルデベルトとクロタールは、クロドメールの幼い息子2人を殺し、その土地を手に入れました。3人目の息子は逃げのびて修道士になりました。パリ近くの町サン・クルーの名前は、この息子から来ています。",
    },
  },
  reunited558: {
    pill: { en: "558", ja: "558年" },
    title: { en: "Whole again, by luck", ja: "偶然、再び1つに" },
    body: {
      en: "Brothers and nephews die one after another. By 558 Chlothar, Clovis's youngest son, is the only king left, and the kingdom is whole again. Nobody had planned it.",
      ja: "兄弟やおいたちが次々と亡くなります。558年には、クローヴィスの末の息子クロタールだけが王として残り、王国は再び1つになりました。だれかが計画したことではありません。",
    },
  },
  split561: {
    pill: { en: "561", ja: "561年" },
    title: { en: "Split again", ja: "また分かれる" },
    body: {
      en: "Chlothar dies, and his four sons divide the kingdom again, with the same four capitals as in 511. Their quarrels led to decades of civil war.",
      ja: "クロタールが亡くなり、4人の息子がまた王国を分けます。都は511年と同じ4つでした。兄弟の争いは、何十年も続く内戦につながりました。",
    },
  },
  reunited613: {
    pill: { en: "613", ja: "613年" },
    title: { en: "One king, for now", ja: "ひとまず王は1人" },
    body: {
      en: "Chlothar II, a grandson of Chlothar I, becomes sole king after the last of his rivals is killed. The kingdom still had three parts with their own nobles: Neustria in the west, Austrasia in the east, and Burgundy.",
      ja: "クロタール1世の孫クロタール2世が、最後のライバルが殺されたあと、ただ1人の王になります。それでも王国には、西のネウストリア、東のアウストラシア、そしてブルグンドという、それぞれ独自の貴族をもつ3つの部分が残っていました。",
    },
  },
};

const at = (c: CapitalId) => project(CAPITALS[c]);
const CENTER = (() => {
  const pts = (Object.keys(CAPITALS) as CapitalId[]).map(at);
  return [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length] as const;
})();

export function DivisionMap() {
  const t = useT();
  const [i, setI] = useState(0);
  const split = SPLITS[i]!;
  const text = STEP_TEXT[split.id];
  const single = split.shares.length === 1;

  return (
    <div>
      <div className="fr-pills" role="tablist">
        {SPLITS.map((s, k) => (
          <button
            key={s.id}
            type="button"
            role="tab"
            aria-selected={k === i}
            className={k === i ? "fr-pill active" : "fr-pill"}
            onClick={() => setI(k)}
          >
            {t(STEP_TEXT[s.id].pill)}
          </button>
        ))}
      </div>
      <div className="fr-layout">
        <div>
          <svg
            viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`}
            className="fr-zoom"
            role="img"
            aria-label={t({ en: "Map of the Frankish capitals in northern Gaul", ja: "北ガリアのフランク王国の都の地図" })}
          >
            <rect x={VIEW.x} y={VIEW.y} width={VIEW.w} height={VIEW.h} className="fr-sea" />
            <path d={pathOf(MAINLAND)} className="fr-land" />
            {(["seine", "marne", "loire"] as const).map((r) => (
              <path key={r} d={pathOf(RIVERS[r], false)} className="fr-river" />
            ))}
            <AnimatePresence>
              {single ? (
                <g key={`one-${split.id}`} fill={CAPITAL_INFO[split.shares[0]!.capital].color}>
                  <motion.circle
                    cx={CENTER[0]}
                    cy={CENTER[1]}
                    r={44}
                    className="fr-realm"
                    initial={{ scale: 0.3, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.6, opacity: 0 }}
                    transition={{ duration: 0.7 }}
                    style={{ transformOrigin: `${CENTER[0]}px ${CENTER[1]}px` }}
                  />
                </g>
              ) : (
                split.shares.map((s) => {
                  const [x, y] = at(s.capital);
                  return (
                    <g key={`${s.king}-${split.id}`} fill={CAPITAL_INFO[s.capital].color}>
                      <motion.circle
                        cx={x}
                        cy={y}
                        r={15}
                        className="fr-realm"
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0, opacity: 0 }}
                        transition={{ type: "spring", stiffness: 120, damping: 14 }}
                        style={{ transformOrigin: `${x}px ${y}px` }}
                      />
                    </g>
                  );
                })
              )}
            </AnimatePresence>
            {(Object.keys(CAPITALS) as CapitalId[]).map((c) => {
              const [x, y] = at(c);
              const info = CAPITAL_INFO[c];
              return (
                <g key={c}>
                  <circle cx={x} cy={y} r={1.4} className="fr-capital" />
                  <text x={x + info.dx} y={y + info.dy} textAnchor={info.anchor} className="fr-zoom-label">
                    {t(info.name)}
                  </text>
                </g>
              );
            })}
            <AnimatePresence>
              {split.shares.map((s) => {
                const [x, y] = at(s.capital);
                return (
                  <motion.g
                    key={`crown-${s.king}`}
                    className="fr-seat"
                    initial={{ opacity: 0, x, y: y - 14 }}
                    animate={{ opacity: 1, x, y: y - 4.5 }}
                    exit={{ opacity: 0, y: y - 14 }}
                    transition={{ duration: 0.5 }}
                  >
                    <Crown scale={0.32} />
                  </motion.g>
                );
              })}
            </AnimatePresence>
            <g className="fr-scale">
              <line x1={VIEW.x + 6} x2={VIEW.x + 6 + KM_100} y1={VIEW.y + VIEW.h - 6} y2={VIEW.y + VIEW.h - 6} />
              <text x={VIEW.x + 6} y={VIEW.y + VIEW.h - 9} className="fr-zoom-small">
                100 km
              </text>
            </g>
          </svg>
        </div>
        <div>
          <div className="fr-kings-count">
            <T en={`Kings at once: ${split.shares.length}`} ja={`同時にいる王：${split.shares.length}人`} />
          </div>
          <ul className="fr-kings">
            <AnimatePresence mode="popLayout">
              {split.shares.map((s) => (
                <motion.li
                  key={s.king}
                  layout
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  style={{ borderColor: CAPITAL_INFO[s.capital].color }}
                >
                  <strong>{t(KING_NAME[s.king])}</strong>
                  <span>{t(CAPITAL_INFO[s.capital].name)}</span>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
          <AnimatePresence mode="wait">
            <motion.div
              key={split.id}
              className="fr-card"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <div className="fr-card-title">{t(text.title)}</div>
              <p>{t(text.body)}</p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
      <div className="controls">
        <button type="button" className="btn" onClick={() => setI(i - 1)} disabled={i === 0}>
          <T en="← Back" ja="← 戻る" />
        </button>
        <button type="button" className="btn primary" onClick={() => setI(i + 1)} disabled={i === SPLITS.length - 1}>
          <T en="Next →" ja="次へ →" />
        </button>
      </div>
    </div>
  );
}
