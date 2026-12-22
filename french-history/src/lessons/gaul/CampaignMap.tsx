import { useState } from "react";
import { motion } from "motion/react";
import { FranceMap } from "../../components/FranceMap";
import { pathOf, project } from "../../components/geo";
import { useTicker } from "../../components/ui";
import { T, useT, type Bi } from "../../i18n";
import { formatYear } from "../era";
import { RIVERS } from "./rivers";
import { CAMPAIGN, trailTo, type Outcome, type StopId } from "./campaign";

const STOP_TEXT: Record<StopId, { place: Bi; text: Bi }> = {
  geneva: {
    place: { en: "Genava (Geneva)", ja: "ゲナウァ（ジュネーヴ）" },
    text: {
      en: "Caesar becomes governor of the Roman province. The Helvetii, a people of today's Switzerland, set out to migrate west across Gaul. Caesar blocks the Rhône at Geneva.",
      ja: "カエサルがローマの属州の総督になります。今のスイスに住むヘルウェティイ族が、ガリアを横切って西へ移住しようとします。カエサルはジュネーヴでローヌ川をふさぎます。",
    },
  },
  helvetii: {
    place: { en: "Near Bibracte", ja: "ビブラクテ付近" },
    text: {
      en: "Caesar follows the Helvetii into the land of the Aedui and defeats them. He sends the survivors home.",
      ja: "カエサルはヘルウェティイ族を追ってハエドゥイ族の土地に入り、彼らを破ります。生き残った人々は故郷へ帰らされました。",
    },
  },
  ariovistus: {
    place: { en: "Near the Rhine, probably in Alsace", ja: "ライン川の近く（たぶんアルザス）" },
    text: {
      en: "Caesar defeats Ariovistus, a Germanic king who had settled in Gaul, and drives his army back over the Rhine. The exact battlefield is not known.",
      ja: "カエサルは、ガリアに住みついていたゲルマン人の王アリオウィストゥスを破り、その軍をライン川の向こうへ追い返します。戦場の正確な場所はわかっていません。",
    },
  },
  sabis: {
    place: { en: "River Sabis, probably the Sambre", ja: "サビス川（たぶんサンブル川）" },
    text: {
      en: "Caesar marches against the Belgae. The Nervii ambush his legions at the river Sabis and nearly win, but the Romans recover and crush them.",
      ja: "カエサルはベルガエ人に向かって進みます。ネルウィイ族がサビス川で軍団を待ちぶせし、あと一歩で勝つところでしたが、ローマ軍は立て直して彼らを打ち破ります。",
    },
  },
  veneti: {
    place: { en: "Off the coast of Armorica", ja: "アルモリカの沖" },
    text: {
      en: "The Veneti, sailors of Armorica, revolt. Caesar's galleys cut the ropes of their sailing ships with hooks on long poles and win at sea.",
      ja: "アルモリカの船乗りウェネティ族が反乱を起こします。カエサルのガレー船は長い棒の先の鎌で敵の帆船の綱を切り、海戦に勝ちます。",
    },
  },
  rhine: {
    place: { en: "The Rhine, near Koblenz", ja: "ライン川（コブレンツ付近）" },
    text: {
      en: "Caesar's soldiers build a wooden bridge over the Rhine in ten days. He crosses to frighten the Germans, then returns and breaks the bridge.",
      ja: "カエサルの兵士は10日でライン川に木の橋をかけます。カエサルはゲルマン人をおどすために川を渡り、戻ってから橋をこわします。",
    },
  },
  britain: {
    place: { en: "The Channel coast", ja: "ドーバー海峡の海岸" },
    text: {
      en: "Caesar sails to Britain in 55 BC and again in 54 BC. He wins some battles there but does not stay.",
      ja: "カエサルは紀元前55年と、翌年の紀元前54年にブリタンニアへ渡ります。そこでいくつかの戦いに勝ちますが、とどまりはしませんでした。",
    },
  },
  atuatuca: {
    place: { en: "Atuatuca, in the land of the Eburones", ja: "アトゥアトゥカ（エブロネス族の土地）" },
    text: {
      en: "In winter, Ambiorix, a king of the Eburones, tricks a Roman force into leaving its camp and destroys about one and a half legions.",
      ja: "冬、エブロネス族の王アンビオリクスがローマ軍をだまして陣地から出させ、約1個半の軍団を全滅させます。",
    },
  },
  cenabum: {
    place: { en: "Cenabum (Orléans)", ja: "ケナブム（オルレアン）" },
    text: {
      en: "The Carnutes kill the Roman traders at Cenabum, and Vercingetorix leads a revolt across Gaul. Caesar hurries back from Italy, takes Cenabum, and burns it.",
      ja: "カルヌテス族がケナブムでローマの商人を殺し、ウェルキンゲトリクスがガリア全体の反乱を率います。カエサルはイタリアから急いで戻り、ケナブムを落として焼きはらいます。",
    },
  },
  avaricum: {
    place: { en: "Avaricum (Bourges)", ja: "アウァリクム（ブールジュ）" },
    text: {
      en: "Vercingetorix burns villages so the Romans cannot find food, but the Bituriges beg him to spare Avaricum. Caesar besieges it for weeks and takes it. He writes that of about 40,000 people inside, barely 800 escaped.",
      ja: "ウェルキンゲトリクスはローマ軍が食料を得られないように村々を焼きますが、ビトゥリゲス族はアウァリクムだけは残してほしいと頼みます。カエサルは何週間も包囲して町を落とします。中にいた約4万人のうち、逃げられたのはわずか800人ほどだったと彼は書いています。",
    },
  },
  gergovia: {
    place: { en: "Gergovia", ja: "ゲルゴウィア" },
    text: {
      en: "Caesar attacks Vercingetorix's home town on its high plateau and fails. He loses nearly 700 soldiers and 46 centurions. It is the one battle in Gaul that Caesar lost while leading the army himself.",
      ja: "カエサルは高い台地の上にあるウェルキンゲトリクスの故郷の町を攻めますが、失敗します。700人近い兵士と46人の百人隊長を失いました。ガリアでカエサル自身が指揮して負けた戦いは、これだけです。",
    },
  },
  alesia: {
    place: { en: "Alesia", ja: "アレシア" },
    text: {
      en: "Vercingetorix shuts himself inside Alesia. Caesar surrounds it, beats the Gaulish army that comes to help, and Vercingetorix surrenders. The next stage shows how.",
      ja: "ウェルキンゲトリクスはアレシアに立てこもります。カエサルは町を囲み、助けに来たガリアの軍を破り、ウェルキンゲトリクスは降伏します。そのようすは次のステージで見てみましょう。",
    },
  },
};

const OUTCOME: Record<Outcome, Bi> = {
  rome: { en: "Roman win", ja: "ローマの勝ち" },
  gauls: { en: "Gaulish win", ja: "ガリア側の勝ち" },
  crossing: { en: "March", ja: "進軍" },
};

const LAST = CAMPAIGN.length - 1;

function Marker({ outcome, x, y }: { outcome: Outcome; x: number; y: number }) {
  if (outcome === "crossing") return <circle cx={x} cy={y} r={4} className="ga-stop crossing" />;
  return (
    <g className={`ga-stop ${outcome}`}>
      <line x1={x - 5} y1={y - 5} x2={x + 5} y2={y + 5} />
      <line x1={x - 5} y1={y + 5} x2={x + 5} y2={y - 5} />
    </g>
  );
}

export function CampaignMap() {
  const t = useT();
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);
  useTicker(playing, 2200, () => {
    if (i >= LAST) setPlaying(false);
    else setI(i + 1);
  });

  const stop = CAMPAIGN[i]!;
  const trail = trailTo(i);
  const [cx, cy] = project(stop.at);
  const text = STOP_TEXT[stop.id];

  return (
    <div className="ga-map-layout">
      <div>
        <FranceMap
          outline={false}
          label={{ en: "Map of Caesar's campaigns in Gaul", ja: "ガリアでのカエサルの遠征の地図" }}
        >
          {Object.values(RIVERS).map((r, k) => (
            <path key={k} d={pathOf(r, false)} className="ga-river" />
          ))}
          {CAMPAIGN.slice(i + 1).map((s) => {
            const [x, y] = project(s.at);
            return <circle key={s.id} cx={x} cy={y} r={3.5} className="ga-future" />;
          })}
          {i > 0 && (
            <path d={pathOf(trail.slice(0, -1).map((s) => s.at), false)} className="ga-trail-old" />
          )}
          {i > 0 && (
            <g className="ga-trail">
              <motion.path
                key={i}
                d={pathOf([trail[i - 1]!.at, stop.at], false)}
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1.2, ease: "easeInOut" }}
              />
            </g>
          )}
          {trail.map((s) => {
            const [x, y] = project(s.at);
            return <Marker key={s.id} outcome={s.outcome} x={x} y={y} />;
          })}
          <g className="ga-legion">
            <motion.g initial={false} animate={{ x: cx, y: cy - 17 }} transition={{ duration: 1.2, ease: "easeInOut" }}>
              <rect x={-9} y={-9} width={18} height={18} rx={3} />
              <text y={5} textAnchor="middle">
                SPQR
              </text>
            </motion.g>
          </g>
          <text x={14} y={34} className="ga-year">
            {t(formatYear(stop.year))}
          </text>
        </FranceMap>
        <div className="controls">
          <button type="button" className="btn" onClick={() => setI(Math.max(0, i - 1))} disabled={i === 0}>
            <T en="← Back" ja="← 戻る" />
          </button>
          <button
            type="button"
            className="btn primary"
            onClick={() => {
              if (i >= LAST) setI(0);
              setPlaying(!playing);
            }}
          >
            {playing ? <T en="Pause" ja="一時停止" /> : <T en="▶ Play the war" ja="▶ 戦争を再生" />}
          </button>
          <button type="button" className="btn" onClick={() => setI(Math.min(LAST, i + 1))} disabled={i === LAST}>
            <T en="Next →" ja="次へ →" />
          </button>
        </div>
        <label className="ga-slider">
          <span className="ga-slider-end">{t(formatYear(-58))}</span>
          <input
            type="range"
            min={0}
            max={LAST}
            value={i}
            onChange={(e) => {
              setPlaying(false);
              setI(Number(e.target.value));
            }}
            aria-label={t({ en: "Step through the war", ja: "戦争を順に見る" })}
          />
          <span className="ga-slider-end">{t(formatYear(-52))}</span>
        </label>
      </div>
      <div className="ga-card" aria-live="polite">
        <div className="ga-card-sub">
          <span className="ga-year-chip">{t(formatYear(stop.year))}</span>
          <span className={`ga-outcome ${stop.outcome}`}>{t(OUTCOME[stop.outcome])}</span>
        </div>
        <div className="ga-card-title">{t(text.place)}</div>
        <p>{t(text.text)}</p>
        <p className="ga-legend">
          <span className="ga-key rome">✕</span> <T en="Roman win" ja="ローマの勝ち" />
          <span className="ga-key gauls">✕</span> <T en="Gaulish win" ja="ガリア側の勝ち" />
        </p>
      </div>
    </div>
  );
}
