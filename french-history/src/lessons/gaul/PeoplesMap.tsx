import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { FranceMap } from "../../components/FranceMap";
import { pathOf, project } from "../../components/geo";
import { T, useT, type Bi } from "../../i18n";
import { RIVERS } from "./rivers";
import { MAP_VIEWS, MASSALIA, PART_AREAS, PARTS, PEOPLES, TRADE_ROUTE, VIX, type MapView, type Part, type PeopleId } from "./peoples";

export const PART_COLOR: Record<Part, string> = {
  belgae: "var(--accent-2)",
  celtae: "var(--accent)",
  aquitani: "var(--good)",
  province: "var(--bad)",
};

const PART_INFO: Record<Part, { name: Bi; note: Bi; label: readonly [number, number] }> = {
  belgae: {
    name: { en: "Belgae", ja: "ベルガエ人" },
    note: {
      en: "North of the Seine and the Marne. Caesar calls them the bravest Gauls, because they lived farthest from the Province and its trade goods, and next to the Germans across the Rhine.",
      ja: "セーヌ川とマルヌ川より北。カエサルは彼らを最も勇敢なガリア人と呼びました。属州とその品物から最も遠く、ライン川の向こうのゲルマン人と隣り合っていたからです。",
    },
    label: [5.2, 50.9],
  },
  celtae: {
    name: { en: "Celtae", ja: "ケルタエ人" },
    note: {
      en: "The largest part. Caesar says these people called themselves Celtae in their own language, and the Romans called them Galli, or Gauls.",
      ja: "最も広い部分です。カエサルによると、この人々は自分たちの言葉で「ケルタエ」と名乗り、ローマ人は「ガリ」、つまりガリア人と呼びました。",
    },
    label: [0.4, 46.3],
  },
  aquitani: {
    name: { en: "Aquitani", ja: "アクィタニ人" },
    note: {
      en: "Between the Garonne and the Pyrenees. Caesar says the three parts differed from one another in language, customs, and laws.",
      ja: "ガロンヌ川とピレネー山脈の間。カエサルは、3つの部分は言葉も習慣も法もたがいに違っていたと書いています。",
    },
    label: [-1.0, 44.0],
  },
  province: {
    name: { en: "Roman province", ja: "ローマの属州" },
    note: {
      en: "Rome had ruled this strip since about 121 BC. Romans called it Provincia, \"the province\", and the region of Provence keeps the name. Caesar does not count it as part of Gaul.",
      ja: "ローマはこの地域を紀元前121年ごろから支配していました。ローマ人はここを「プロウィンキア（属州）」と呼び、プロヴァンス地方の名前はここから来ています。カエサルはここをガリアの3つの部分に数えていません。",
    },
    label: [4.4, 43.85],
  },
};

const PEOPLE_INFO: Record<PeopleId, { name: Bi; town: Bi; note: Bi }> = {
  parisii: {
    name: { en: "Parisii", ja: "パリシイ族" },
    town: { en: "Lutetia (Paris)", ja: "ルテティア（パリ）" },
    note: {
      en: "Caesar says their town Lutetia stood on an island in the Seine. Paris takes its name from them.",
      ja: "カエサルによると、彼らの町ルテティアはセーヌ川の島にありました。パリという名前は、この人々の名前から来ています。",
    },
  },
  arverni: {
    name: { en: "Arverni", ja: "アルウェルニ族" },
    town: { en: "Gergovia, near Clermont-Ferrand", ja: "ゲルゴウィア（クレルモン・フェラン近く）" },
    note: {
      en: "A powerful people of the mountains of central Gaul. Vercingetorix was an Arvernian noble. The region is still called Auvergne.",
      ja: "ガリア中部の山地に住む有力な部族です。ウェルキンゲトリクスはアルウェルニ族の貴族でした。この地方は今もオーヴェルニュと呼ばれています。",
    },
  },
  aedui: {
    name: { en: "Aedui", ja: "ハエドゥイ族" },
    town: { en: "Bibracte, on Mont Beuvray", ja: "ビブラクテ（ブーヴレ山）" },
    note: {
      en: "Allies of Rome for decades. In 52 BC they changed sides, and an assembly at Bibracte chose Vercingetorix as leader of all the Gauls.",
      ja: "何十年もローマの同盟者でした。紀元前52年に寝返り、ビブラクテでの集会でウェルキンゲトリクスを全ガリアの指導者に選びました。",
    },
  },
  mandubii: {
    name: { en: "Mandubii", ja: "マンドゥビイ族" },
    town: { en: "Alesia (Alise-Sainte-Reine)", ja: "アレシア（アリーズ・サント・レーヌ）" },
    note: {
      en: "A small people. Their hill town Alesia is where the war was decided in 52 BC.",
      ja: "小さな部族です。彼らの丘の町アレシアで、紀元前52年に戦争の勝敗が決まりました。",
    },
  },
  carnutes: {
    name: { en: "Carnutes", ja: "カルヌテス族" },
    town: { en: "Cenabum (Orléans)", ja: "ケナブム（オルレアン）" },
    note: {
      en: "Caesar writes that the druids met each year in their land, which was thought to be the center of Gaul. In 52 BC the revolt began when Carnutes killed Roman traders at Cenabum.",
      ja: "カエサルによると、ドルイドは毎年この部族の土地に集まりました。そこはガリアの中心だと考えられていました。紀元前52年、カルヌテス族がケナブムでローマの商人を殺したことから反乱が始まりました。",
    },
  },
  bituriges: {
    name: { en: "Bituriges", ja: "ビトゥリゲス族" },
    town: { en: "Avaricum (Bourges)", ja: "アウァリクム（ブールジュ）" },
    note: {
      en: "Caesar calls Avaricum almost the most beautiful town in Gaul. He took it by siege in 52 BC.",
      ja: "カエサルはアウァリクムを「ガリアでほぼいちばん美しい町」と呼んでいます。紀元前52年、彼はこの町を包囲して落としました。",
    },
  },
  senones: {
    name: { en: "Senones", ja: "セノネス族" },
    town: { en: "Agedincum (Sens)", ja: "アゲディンクム（サンス）" },
    note: {
      en: "Their town is today's Sens. In 52 BC Caesar left his baggage and two legions there.",
      ja: "彼らの町は今のサンスです。紀元前52年、カエサルはここに荷物と2個軍団を残しました。",
    },
  },
  sequani: {
    name: { en: "Sequani", ja: "セクアニ族" },
    town: { en: "Vesontio (Besançon)", ja: "ウェソンティオ（ブザンソン）" },
    note: {
      en: "Caesar describes Vesontio, inside a loop of the river Doubs, as a strong natural fortress.",
      ja: "カエサルは、ドゥー川が曲がって囲むウェソンティオを、自然の守りが固い町として書いています。",
    },
  },
  veneti: {
    name: { en: "Veneti", ja: "ウェネティ族" },
    town: { en: "Darioritum (Vannes)", ja: "ダリオリトゥム（ヴァンヌ）" },
    note: {
      en: "Sailors of Armorica, today's Brittany. Caesar describes their tall oak ships with leather sails. His fleet beat them at sea in 56 BC.",
      ja: "アルモリカ（今のブルターニュ）の船乗りです。カエサルは、オークの木で作った背の高い船と革の帆を書き残しています。紀元前56年、彼の艦隊が海戦で勝ちました。",
    },
  },
  remi: {
    name: { en: "Remi", ja: "レミ族" },
    town: { en: "Durocortorum (Reims)", ja: "ドゥロコルトルム（ランス）" },
    note: {
      en: "A people of the Belgae who sided with Rome from the start, in 57 BC. Reims is named after them.",
      ja: "ベルガエ人の部族で、紀元前57年の最初からローマの味方につきました。ランスという町の名前は彼らから来ています。",
    },
  },
  bellovaci: {
    name: { en: "Bellovaci", ja: "ベロウァキ族" },
    town: { en: "Near Beauvais", ja: "ボーヴェ付近" },
    note: {
      en: "Caesar says they were the strongest of the Belgae in courage, influence, and numbers.",
      ja: "カエサルは、彼らを勇気でも影響力でも人数でもベルガエ人で一番だと書いています。",
    },
  },
  nervii: {
    name: { en: "Nervii", ja: "ネルウィイ族" },
    town: { en: "Near Bavay", ja: "バヴェ付近" },
    note: {
      en: "Caesar calls them the fiercest of the Belgae. In 57 BC they nearly beat him in a surprise attack by the river Sabis.",
      ja: "カエサルは彼らをベルガエ人で最も荒々しいと呼んでいます。紀元前57年、サビス川のほとりで奇襲をかけ、あと一歩でカエサルを破るところでした。",
    },
  },
  treveri: {
    name: { en: "Treveri", ja: "トレウェリ族" },
    town: { en: "Near Trier", ja: "トリーア付近" },
    note: {
      en: "Caesar says their horsemen had a special reputation for courage among the Gauls. The German city of Trier takes its name from them.",
      ja: "カエサルによると、彼らの騎兵はガリア人の中でも勇敢だと評判でした。ドイツの都市トリーアの名前は彼らから来ています。",
    },
  },
  tarbelli: {
    name: { en: "Tarbelli", ja: "タルベッリ族" },
    town: { en: "Near Dax", ja: "ダクス付近" },
    note: {
      en: "One of many small peoples of Aquitania. They surrendered to Caesar's officer Crassus in 56 BC.",
      ja: "アクィタニアに住む多くの小さな部族の一つです。紀元前56年、カエサルの部下クラッススに降伏しました。",
    },
  },
  tectosages: {
    name: { en: "Volcae Tectosages", ja: "ウォルカエ・テクトサゲス族" },
    town: { en: "Tolosa (Toulouse)", ja: "トロサ（トゥールーズ）" },
    note: {
      en: "A Celtic people whose town Tolosa was already inside the Roman province when Caesar arrived.",
      ja: "ケルト系の部族です。カエサルが来たとき、彼らの町トロサはすでにローマの属州の中にありました。",
    },
  },
  allobroges: {
    name: { en: "Allobroges", ja: "アッロブロゲス族" },
    town: { en: "Vienna (Vienne)", ja: "ウィエンナ（ヴィエンヌ）" },
    note: {
      en: "Rome defeated them in 121 BC and added their land to the province. Geneva was their last town toward the Helvetii.",
      ja: "紀元前121年にローマに敗れ、その土地は属州に加えられました。ジュネーヴは、ヘルウェティイ族の土地に向かう彼らの最後の町でした。",
    },
  },
};

const VIEW_LABEL: Record<MapView, Bi> = {
  trade: { en: "Greek trade, c. 500 BC", ja: "ギリシア人との交易（紀元前500年ごろ）" },
  peoples: { en: "Peoples, 58 BC", ja: "部族（紀元前58年）" },
  parts: { en: "Caesar's three parts", ja: "カエサルの「3つの部分」" },
};

const at = (p: readonly [number, number]) => project(p);

function TradeLayer() {
  const t = useT();
  const pts = TRADE_ROUTE.map(at);
  const [mx, my] = at(MASSALIA);
  const [vx, vy] = at(VIX);
  return (
    <g>
      <g className="ga-route">
        <motion.path
          d={pathOf(TRADE_ROUTE, false)}
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 2.2, ease: "easeInOut" }}
        />
      </g>
      <g className="ga-amphora">
        <motion.circle
          r={5}
          initial={{ cx: pts[0]![0], cy: pts[0]![1] }}
          animate={{ cx: pts.map((p) => p[0]), cy: pts.map((p) => p[1]) }}
          transition={{ duration: 6, ease: "linear", repeat: Infinity, repeatDelay: 0.6, delay: 2.2 }}
        />
      </g>
      <circle cx={vx} cy={vy} r={6} className="ga-site" />
      <text x={vx + 10} y={vy + 4} className="ga-map-label">
        {t({ en: "Vix", ja: "ヴィクス" })}
      </text>
      <text x={mx - 10} y={my + 18} className="ga-map-label" textAnchor="end">
        {t({ en: "Massalia", ja: "マッサリア" })}
      </text>
      <text x={at([5.05, 45.0])[0]} y={at([5.05, 45.0])[1]} className="ga-river-label">
        {t({ en: "Rhône", ja: "ローヌ川" })}
      </text>
      <text x={at([5.0, 46.6])[0]} y={at([5.0, 46.6])[1]} className="ga-river-label">
        {t({ en: "Saône", ja: "ソーヌ川" })}
      </text>
    </g>
  );
}

export function PeoplesMap() {
  const t = useT();
  const [view, setView] = useState<MapView>("trade");
  const [picked, setPicked] = useState<PeopleId>("arverni");
  const people = PEOPLES.find((p) => p.id === picked)!;
  const info = PEOPLE_INFO[picked];
  const [mx, my] = at(MASSALIA);

  return (
    <div className="ga-map-layout">
      <div>
        <div className="ga-pills" role="tablist">
          {MAP_VIEWS.map((v) => (
            <button
              key={v}
              type="button"
              role="tab"
              aria-selected={v === view}
              className={v === view ? "ga-pill active" : "ga-pill"}
              onClick={() => setView(v)}
            >
              {t(VIEW_LABEL[v])}
            </button>
          ))}
        </div>
        <FranceMap
          outline={false}
          label={{
            en: "Simplified map of Gaul over today's coastline",
            ja: "今の海岸線の上にかいた、簡略化したガリアの地図",
          }}
        >
          {PARTS.map((part) => (
            <g key={part} fill={PART_COLOR[part]} stroke={PART_COLOR[part]}>
              <motion.path
                d={pathOf(PART_AREAS[part])}
                className="ga-part"
                initial={false}
                animate={{ opacity: view === "parts" ? 1 : 0 }}
                transition={{ duration: 0.6 }}
              />
            </g>
          ))}
          {Object.values(RIVERS).map((r, i) => (
            <path key={i} d={pathOf(r, false)} className="ga-river" />
          ))}
          <AnimatePresence>{view === "trade" && <TradeLayer key="trade" />}</AnimatePresence>
          {view === "parts" &&
            PARTS.map((part) => {
              const [x, y] = at(PART_INFO[part].label);
              return (
                <text key={part} x={x} y={y} className="ga-part-label" textAnchor="middle" fill={PART_COLOR[part]}>
                  {t(PART_INFO[part].name)}
                </text>
              );
            })}
          <circle cx={mx} cy={my} r={6} className="ga-greek" />
          {view !== "trade" &&
            PEOPLES.map((p) => {
              const [x, y] = at(p.town);
              const active = p.id === picked;
              return (
                <g
                  key={p.id}
                  className={active ? "ga-people active" : "ga-people"}
                  onClick={() => setPicked(p.id)}
                  role="button"
                  tabIndex={0}
                  aria-label={t(PEOPLE_INFO[p.id].name)}
                  onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && setPicked(p.id)}
                >
                  <circle cx={x} cy={y} r={13} className="ga-hit" />
                  <circle cx={x} cy={y} r={active ? 7 : 5} className="ga-dot" />
                  {active && (
                    <motion.circle
                      cx={x}
                      cy={y}
                      r={7}
                      className="ga-ring"
                      initial={{ scale: 1, opacity: 0.9 }}
                      animate={{ scale: 2.6, opacity: 0 }}
                      transition={{ duration: 1.4, repeat: Infinity }}
                      style={{ transformOrigin: `${x}px ${y}px` }}
                    />
                  )}
                </g>
              );
            })}
          {view !== "trade" && (
            <text
              x={at(people.town)[0]}
              y={at(people.town)[1] - 13}
              className="ga-map-label ga-picked-label"
              textAnchor="middle"
            >
              {t(info.name)}
            </text>
          )}
        </FranceMap>
      </div>
      <div className="ga-card" aria-live="polite">
        {view === "trade" ? (
          <>
            <div className="ga-card-title">
              <T en="Massalia and the Rhône road" ja="マッサリアとローヌ川の道" />
            </div>
            <p>
              <T
                en="Greeks from Phocaea, in today's Turkey, founded Massalia around 600 BC. Its traders sent wine, bronze vessels, and pottery up the Rhône and the Saône to Gaulish chiefs in the north."
                ja="今のトルコにあったポカイアのギリシア人が、紀元前600年ごろマッサリアを建てました。マッサリアの商人は、ワインや青銅の器、陶器をローヌ川とソーヌ川をさかのぼって、北のガリアの首長たちに送りました。"
              />
            </p>
            <p>
              <T
                en="At Vix, near the upper Seine, a woman of high rank was buried around 500 BC with a huge Greek bronze vessel for mixing wine."
                ja="セーヌ川の上流に近いヴィクスでは、紀元前500年ごろ、身分の高い女性が、ワインを混ぜるための巨大なギリシアの青銅の器とともに葬られました。"
              />
            </p>
          </>
        ) : (
          <>
            <div className="ga-card-title">{t(info.name)}</div>
            <div className="ga-card-sub">
              <span className="ga-chip" style={{ borderColor: PART_COLOR[people.part], color: PART_COLOR[people.part] }}>
                {t(PART_INFO[people.part].name)}
              </span>
              <span>{t(info.town)}</span>
            </div>
            <p>{t(info.note)}</p>
            {view === "parts" && <p className="ga-part-note">{t(PART_INFO[people.part].note)}</p>}
          </>
        )}
      </div>
    </div>
  );
}
