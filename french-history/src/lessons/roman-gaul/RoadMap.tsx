import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { FranceMap } from "../../components/FranceMap";
import { pathOf, project } from "../../components/geo";
import { RealPhotos } from "../../components/RealPhotos";
import type { PhotoId } from "../../photos";
import { T, useT, type Bi } from "../../i18n";
import { RIVERS } from "../gaul/rivers";
import { CITIES, HUB, ROADS, marchDays, roadLine, route, type CityId, type RoadKind } from "./roads";

type MonumentCity = "lugdunum" | "arausio" | "arelate" | "nemausus" | "lutetia" | "durocortorum" | "mediolanum";

const CITY_INFO: Record<MonumentCity, { latin: Bi; modern: Bi; monument: Bi; text: Bi; photo: PhotoId; label: "left" | "right"; short?: Bi }> = {
  lugdunum: {
    latin: { en: "Lugdunum", ja: "ルグドゥヌム" },
    modern: { en: "Lyon", ja: "リヨン" },
    monument: { en: "The theater on Fourvière hill", ja: "フルヴィエールの丘の劇場" },
    text: {
      en: "Romans founded Lugdunum in 43 BC where the Rhône and the Saône meet. It became the capital of the three provinces of Gaul, and Agrippa's roads started here. The theater was built about 15 BC.",
      ja: "ローマ人は紀元前43年、ローヌ川とソーヌ川が合流する場所にルグドゥヌムを建てました。ここはガリアの3つの属州の中心になり、アグリッパの道路はここから始まりました。劇場は紀元前15年ごろに建てられました。",
    },
    photo: "lyon-theater",
    label: "right",
  },
  arausio: {
    latin: { en: "Arausio", ja: "アラウシオ" },
    modern: { en: "Orange", ja: "オランジュ" },
    monument: { en: "The Roman theater", ja: "ローマ劇場" },
    text: {
      en: "The stage wall of this theater still stands, 103 m long and 37 m high. Actors played in front of it, and the wall threw their voices out to the seats.",
      ja: "この劇場の舞台の壁は、長さ103 m、高さ37 mで、今も立っています。役者はこの壁の前で演じ、壁が声を客席へはね返しました。",
    },
    photo: "orange-theater",
    label: "right",
  },
  arelate: {
    latin: { en: "Arelate", ja: "アレラテ" },
    modern: { en: "Arles", ja: "アルル" },
    monument: { en: "The amphitheater", ja: "円形闘技場" },
    text: {
      en: "Built about AD 90, the amphitheater seated about 20,000 people for gladiator fights and animal hunts. In the Middle Ages, people built houses and towers inside it.",
      ja: "紀元90年ごろに建てられた円形闘技場には、約2万人が座って剣闘士の試合や動物狩りを見物しました。中世になると、人々はその中に家や塔を建てて住みました。",
    },
    photo: "arles-arena",
    label: "right",
  },
  nemausus: {
    latin: { en: "Nemausus", ja: "ネマウスス" },
    modern: { en: "Nîmes", ja: "ニーム" },
    monument: { en: "The Maison Carrée temple", ja: "メゾン・カレ神殿" },
    text: {
      en: "Nemausus sat on the Via Domitia, a road Rome built in 118 BC, before Caesar's war. Its temple, the Maison Carrée, is one of the best-preserved Roman temples anywhere. An aqueduct about 50 km long brought the town its water.",
      ja: "ネマウススは、カエサルの戦争より前の紀元前118年にローマが造ったドミティア街道の上にありました。神殿メゾン・カレは、世界でもとくに保存状態のよいローマ神殿の一つです。長さ約50 kmの水道橋が、町に水を運びました。",
    },
    photo: "maison-carree",
    label: "left",
  },
  lutetia: {
    latin: { en: "Lutetia", ja: "ルテティア" },
    modern: { en: "Paris", ja: "パリ" },
    monument: { en: "The arena of Lutetia", ja: "ルテティアの闘技場" },
    text: {
      en: "Under Rome, Lutetia grew on the left bank of the Seine, with a forum, public baths, and an arena. The arena was forgotten for centuries and found again in 1869, when workers dug a new street.",
      ja: "ローマの支配下で、ルテティアはセーヌ川の左岸に広がり、広場（フォルム）や公衆浴場、闘技場ができました。闘技場は何百年も忘れられていましたが、1869年、新しい通りを造る工事で再び見つかりました。",
    },
    photo: "lutetia-arena",
    label: "left",
  },
  durocortorum: {
    latin: { en: "Durocortorum", ja: "ドゥロコルトルム" },
    modern: { en: "Reims", ja: "ランス" },
    monument: { en: "The Porte de Mars", ja: "マルス門" },
    text: {
      en: "The capital of the province of Belgica and one of the largest towns in Roman Gaul. The Porte de Mars is a Roman arch from the 3rd century AD.",
      ja: "ベルギカ属州の中心で、ローマ支配下のガリアでも大きな町の一つでした。マルス門は、3世紀のローマの凱旋門です。",
    },
    photo: "reims-porte-mars",
    label: "right",
  },
  mediolanum: {
    latin: { en: "Mediolanum Santonum", ja: "メディオラヌム・サントヌム" },
    modern: { en: "Saintes", ja: "サント" },
    monument: { en: "The Arch of Germanicus", ja: "ゲルマニクスの門" },
    text: {
      en: "The first capital of the province of Aquitania, at the far end of Agrippa's western road. Its arch was built in AD 18 or 19 at the start of a bridge. In 1843 the old bridge was pulled down, and the arch was taken apart and rebuilt on the river bank.",
      ja: "アクィタニア属州の最初の中心で、アグリッパの西への道路の終点です。門は紀元18年か19年に、橋のたもとに建てられました。1843年に古い橋がこわされたとき、門はいったん解体され、川岸に建て直されました。",
    },
    photo: "saintes-arch",
    label: "left",
    short: { en: "Mediolanum", ja: "メディオラヌム" },
  },
};

const isMonument = (id: CityId): id is MonumentCity => id in CITY_INFO;

const EXITS: Partial<Record<CityId, Bi>> = {
  gesoriacum: { en: "to Britain", ja: "ブリタンニアへ" },
  treveri: { en: "to the Rhine", ja: "ライン川へ" },
  alps: { en: "to Italy", ja: "イタリアへ" },
  pyrenees: { en: "to Spain", ja: "ヒスパニアへ" },
};

const ROAD_NAME: Record<RoadKind, Bi> = {
  agrippa: { en: "Agrippa's roads", ja: "アグリッパの道路" },
  domitia: { en: "Via Domitia, 118 BC", ja: "ドミティア街道（紀元前118年）" },
  other: { en: "Other main roads", ja: "そのほかの主な道路" },
};

export function RoadMap() {
  const t = useT();
  const [picked, setPicked] = useState<MonumentCity>("lugdunum");
  const info = CITY_INFO[picked];
  const trip = route(HUB, picked)!;
  const pts = trip.line.map(project);

  return (
    <div className="rg-layout">
      <div>
        <FranceMap outline={false} label={{ en: "Map of Roman roads and towns in Gaul", ja: "ガリアのローマの道路と町の地図" }}>
          {Object.values(RIVERS).map((r, k) => (
            <path key={k} d={pathOf(r, false)} className="rg-river" />
          ))}
          {ROADS.map((r, k) => (
            <g key={k} className={`rg-road ${r.kind}`}>
              <motion.path
                d={pathOf(roadLine(r), false)}
                initial={{ pathLength: 0 }}
                whileInView={{ pathLength: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 1.1, delay: 0.07 * k, ease: "easeOut" }}
              />
            </g>
          ))}
          {(Object.keys(CITIES) as CityId[]).map((id) => {
            const [x, y] = project(CITIES[id].at);
            const exit = EXITS[id];
            if (exit)
              return (
                <text key={id} x={x + (id === "pyrenees" ? -6 : 7)} y={y - 6} className="rg-exit" textAnchor={id === "pyrenees" ? "end" : "start"}>
                  {t(exit)}
                </text>
              );
            if (isMonument(id)) return null;
            return <circle key={id} cx={x} cy={y} r={2.6} className="rg-town" />;
          })}
          {trip.cities.length > 1 && (
            <g className="rg-courier">
              <motion.circle
                key={picked}
                r={5.5}
                initial={{ cx: pts[0]![0], cy: pts[0]![1] }}
                animate={{ cx: pts.map((p) => p[0]), cy: pts.map((p) => p[1]) }}
                transition={{ duration: Math.max(1.4, trip.km / 260), ease: "linear", repeat: Infinity, repeatDelay: 0.8 }}
              />
            </g>
          )}
          {(Object.keys(CITY_INFO) as MonumentCity[]).map((id) => {
            const [x, y] = project(CITIES[id].at);
            const active = id === picked;
            const left = CITY_INFO[id].label === "left";
            return (
              <g
                key={id}
                className={active ? "rg-city active" : "rg-city"}
                role="button"
                tabIndex={0}
                aria-label={t(CITY_INFO[id].latin)}
                onClick={() => setPicked(id)}
                onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && setPicked(id)}
              >
                <circle cx={x} cy={y} r={13} className="rg-hit" />
                <circle cx={x} cy={y} r={id === HUB ? 8 : 6} className="rg-dot" />
                <text x={x + (left ? -10 : 10)} y={y + 4} textAnchor={left ? "end" : "start"} className="rg-city-label">
                  {t(CITY_INFO[id].short ?? CITY_INFO[id].latin)}
                </text>
              </g>
            );
          })}
        </FranceMap>
        <ul className="rg-legend">
          {(Object.keys(ROAD_NAME) as RoadKind[]).map((k) => (
            <li key={k}>
              <i className={`rg-road-key ${k}`} />
              {t(ROAD_NAME[k])}
            </li>
          ))}
        </ul>
      </div>
      <AnimatePresence mode="wait">
        <motion.div
          key={picked}
          className="rg-card"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <div className="rg-card-title">
            {t(info.latin)} <span className="rg-card-modern">{t(info.modern)}</span>
          </div>
          <div className="rg-card-monument">{t(info.monument)}</div>
          <p>{t(info.text)}</p>
          <p className="rg-trip">
            {picked === HUB ? (
              <T
                en="This is the hub. Click another town to send a messenger from here."
                ja="ここが中心です。ほかの町をクリックすると、ここから使者が出発します。"
              />
            ) : (
              <T
                en={`From Lugdunum: about ${Math.round(trip.km / 10) * 10} km on these roads, or about ${marchDays(trip.km)} days for a legion marching 20 Roman miles a day.`}
                ja={`ルグドゥヌムから：この地図の道路で約${Math.round(trip.km / 10) * 10} km。1日20ローマ・マイル進む軍団なら約${marchDays(trip.km)}日です。`}
              />
            )}
          </p>
          <RealPhotos ids={[info.photo]} title={{ en: "The monument today", ja: "今の姿" }} />
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
