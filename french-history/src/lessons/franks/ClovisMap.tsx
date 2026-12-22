import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { project } from "../../components/geo";
import { useTicker } from "../../components/ui";
import { T, useT, type Bi } from "../../i18n";
import { formatYear } from "../era";
import { Battle, RealmLegend, RealmMap } from "../roman-gaul/RealmMap";
import { countAt } from "../roman-gaul/realms";
import { CLOVIS_EVENTS, REIGN, SEATS, eventAt, seatAt, type ClovisEventId, type SeatId } from "./clovis";
import { Crown } from "./Crown";

const EVENT_TEXT: Record<ClovisEventId, { title: Bi; body: Bi }> = {
  king: {
    title: { en: "King at Tournai", ja: "トゥルネーで王になる" },
    body: {
      en: "Clovis, about 15 years old, becomes king of the Salian Franks at Tournai after his father Childeric dies. He holds only a small corner of northern Gaul.",
      ja: "父キルデリクが亡くなり、15歳ほどのクローヴィスがトゥルネーでサリ族のフランク人の王になります。治めているのは、ガリア北部の小さな一角だけです。",
    },
  },
  soissons: {
    title: { en: "Victory at Soissons", ja: "ソワソンの勝利" },
    body: {
      en: "Clovis defeats Syagrius, the last Roman ruler in northern Gaul, near Soissons. Syagrius flees to the Visigoths, who hand him back, and Clovis has him killed. The Franks now rule as far as the Loire.",
      ja: "クローヴィスは、北ガリアに残った最後のローマ人の支配者シアグリウスを、ソワソンの近くで破ります。シアグリウスは西ゴート人のもとへ逃げますが引き渡され、クローヴィスは彼を殺させました。フランク人の支配はロワール川まで広がります。",
    },
  },
  clotilde: {
    title: { en: "Marriage to Clotilde", ja: "クロティルドとの結婚" },
    body: {
      en: "Around 493, Clovis marries Clotilde, a Burgundian princess and a Catholic Christian. Gregory of Tours says she urged him for years to give up his old gods.",
      ja: "493年ごろ、クローヴィスは、ブルグント人の王女でカトリックのキリスト教徒であるクロティルドと結婚します。トゥールのグレゴリウスによると、彼女は何年も、古い神々を捨てるよう夫に勧めました。",
    },
  },
  alamanni: {
    title: { en: "Battle against the Alamanni", ja: "アラマン人との戦い" },
    body: {
      en: "In this battle, usually dated 496, Gregory says that when the fighting went badly, Clovis prayed to Clotilde's God and promised to be baptized if he won. Later tradition puts the battle at Tolbiac, today's Zülpich, but Gregory does not name the place.",
      ja: "ふつう496年とされるこの戦いで、グレゴリウスによると、戦いが不利になったとき、クローヴィスはクロティルドの神に祈り、勝てば洗礼を受けると約束しました。のちの言い伝えでは戦場はトルビアック（今のツュルピヒ）とされますが、グレゴリウスは場所を書いていません。",
    },
  },
  baptism: {
    title: { en: "Baptism at Reims", ja: "ランスでの洗礼" },
    body: {
      en: "Remigius, bishop of Reims, baptizes Clovis as a Catholic, and Gregory says more than 3,000 of his warriors were baptized with him. Gregory's story points to about 496, but historians have argued for years up to 508.",
      ja: "ランスの司教レミギウスが、クローヴィスにカトリックの洗礼をさずけます。グレゴリウスによると、3000人を超える戦士もいっしょに洗礼を受けました。グレゴリウスの話からは496年ごろと読めますが、歴史家は508年までのさまざまな年を主張しています。",
    },
  },
  vouille: {
    title: { en: "Victory at Vouillé", ja: "ヴイエの勝利" },
    body: {
      en: "Clovis defeats the Visigoths near Poitiers, at a place usually identified as Vouillé, and kills King Alaric II. The Visigoths keep only Septimania on the coast, and Spain.",
      ja: "クローヴィスはポワティエの近く、ふつうヴイエとされる場所で西ゴート人を破り、王アラリック2世を討ち取ります。西ゴート人に残ったのは、海沿いのセプティマニアとヒスパニアだけでした。",
    },
  },
  consul: {
    title: { en: "Honored by the emperor", ja: "皇帝からの名誉" },
    body: {
      en: "At Tours, Clovis receives letters from the Roman emperor in Constantinople naming him an honorary consul. Gregory says Clovis then made Paris the seat of his kingdom.",
      ja: "トゥールでクローヴィスは、コンスタンティノープルのローマ皇帝から、名誉の執政官（コンスル）に任じる手紙を受け取ります。グレゴリウスによると、このあとクローヴィスはパリを王国の都にしました。",
    },
  },
  cologne: {
    title: { en: "King of the Rhineland Franks", ja: "ライン地方のフランク人の王に" },
    body: {
      en: "Gregory tells how, around 509, Clovis got Sigibert, king of the Franks at Cologne, killed by his own son, and then had the son killed too. The Franks of Cologne then raised Clovis as their king.",
      ja: "509年ごろのこととしてグレゴリウスが書くところでは、クローヴィスはケルンのフランク人の王シギベルトをその息子に殺させ、さらにその息子も殺させました。そのあと、ケルンのフランク人はクローヴィスを自分たちの王にしました。",
    },
  },
  death: {
    title: { en: "Death in Paris", ja: "パリでの死" },
    body: {
      en: "Clovis calls the bishops of his kingdom to a council at Orléans in 511, and dies in Paris that November. His four sons divide the kingdom.",
      ja: "511年、クローヴィスは王国の司教たちをオルレアンの会議に集め、その年の11月にパリで亡くなります。王国は4人の息子に分けられました。",
    },
  },
};

const SEAT_NAME: Record<SeatId, Bi> = {
  tournai: { en: "Tournai", ja: "トゥルネー" },
  soissons: { en: "Soissons", ja: "ソワソン" },
  paris: { en: "Paris", ja: "パリ" },
};

const SPAN = REIGN.to - REIGN.from;
const pct = (y: number) => `${((y - REIGN.from) / SPAN) * 100}%`;
const baptism = CLOVIS_EVENTS.find((e) => e.id === "baptism")!;

export function ClovisMap() {
  const t = useT();
  const [year, setYear] = useState<number>(REIGN.from);
  const [playing, setPlaying] = useState(false);
  useTicker(playing, 450, () => {
    if (year >= REIGN.to) setPlaying(false);
    else setYear(year + 1);
  });

  const event = eventAt(year);
  const seat = seatAt(year);
  const [sx, sy] = project(SEATS[seat]);
  const [ex, ey] = project(event.at);
  const fresh = event.from !== event.to || year - event.from <= 1;
  const text = EVENT_TEXT[event.id];

  return (
    <div>
      <div className="fr-layout">
        <div>
          <RealmMap year={year} label={{ en: "Map of Clovis's kingdom, simplified", ja: "クローヴィスの王国の地図（簡略化）" }}>
            <AnimatePresence>
              {fresh && event.battle && (
                <motion.g key={event.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <Battle at={event.at} />
                </motion.g>
              )}
              {fresh && !event.battle && event.id !== "king" && event.id !== "death" && (
                <motion.g key={event.id} className="fr-event" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <motion.circle
                    cx={ex}
                    cy={ey}
                    r={7}
                    animate={{ scale: [1, 1.8, 1], opacity: [1, 0.3, 1] }}
                    transition={{ duration: 1.4, repeat: Infinity }}
                    style={{ transformOrigin: `${ex}px ${ey}px` }}
                  />
                </motion.g>
              )}
            </AnimatePresence>
            <g className="fr-seat">
              <motion.g initial={false} animate={{ x: sx, y: sy - 14 }} transition={{ type: "spring", stiffness: 90, damping: 16 }}>
                <Crown />
              </motion.g>
            </g>
            <text x={sx - 13} y={sy + 4} className="fr-map-label" textAnchor="end">
              {t(SEAT_NAME[seat])}
            </text>
          </RealmMap>
          <RealmLegend year={year} />
        </div>
        <AnimatePresence mode="wait">
          <motion.div
            key={event.id}
            className="fr-card"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <div className="fr-card-sub">
              <span className="fr-year">{t(formatYear(year))}</span>
              <span>
                <T
                  en={`Frankish areas: ${countAt("franks", year)}`}
                  ja={`フランク人の地域：${countAt("franks", year)}`}
                />
              </span>
            </div>
            <div className="fr-card-title">
              {t(text.title)}{" "}
              <span className="fr-card-when">
                {event.from === event.to
                  ? t(formatYear(event.from))
                  : t({ en: `${event.from} to ${event.to}?`, ja: `${event.from}〜${event.to}年？` })}
              </span>
            </div>
            <p>{t(text.body)}</p>
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="fr-slider">
        <div className="fr-track-wrap">
          <div
            className="fr-band"
            style={{ left: pct(baptism.from), width: `calc(${pct(baptism.to)} - ${pct(baptism.from)})` }}
            title={t({ en: "Possible years of the baptism", ja: "洗礼の年として考えられる期間" })}
          />
          {CLOVIS_EVENTS.filter((e) => e.from === e.to).map((e) => (
            <span key={e.id} className={e.battle ? "fr-tick battle" : "fr-tick"} style={{ left: pct(e.from) }} />
          ))}
          <input
            type="range"
            min={REIGN.from}
            max={REIGN.to}
            value={year}
            onChange={(e) => {
              setPlaying(false);
              setYear(Number(e.target.value));
            }}
            aria-label={t({ en: "Year", ja: "年" })}
          />
        </div>
        <div className="fr-slider-ends">
          <span>{REIGN.from}</span>
          <span className="fr-band-label">
            <T en="Band: possible years of the baptism" ja="帯：洗礼の年として考えられる期間" />
          </span>
          <span>{REIGN.to}</span>
        </div>
      </div>
      <div className="controls">
        <button
          type="button"
          className="btn primary"
          onClick={() => {
            if (year >= REIGN.to) setYear(REIGN.from);
            setPlaying(!playing);
          }}
        >
          {playing ? <T en="Pause" ja="一時停止" /> : <T en="▶ Play the reign" ja="▶ 治世を再生" />}
        </button>
        {CLOVIS_EVENTS.filter((e) => e.battle).map((e) => (
          <button
            key={e.id}
            type="button"
            className="btn"
            onClick={() => {
              setPlaying(false);
              setYear(e.from);
            }}
          >
            {t(EVENT_TEXT[e.id].title)}
          </button>
        ))}
      </div>
    </div>
  );
}
