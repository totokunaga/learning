import type { LonLat } from "../../components/geo";
import type { Bi } from "../../i18n";
import type { Year } from "../era";
import type { Ring } from "../medieval-map/geometry";
import { PLACES, RINGS, type PlaceId } from "./europe";

/** How a land stood toward Charlemagne in a given year. */
export type Status = "outside" | "dependent" | "fighting" | "held";

/** From `from` on, the land has `status`, until the next change. */
export type Change = { readonly from: Year; readonly status: Status };

export type AreaId = keyof typeof RINGS;

export type Area = {
  readonly id: AreaId;
  readonly name: Bi;
  /** Where the name goes. Rome has none, because the map always pins the city. */
  readonly label?: LonLat;
  /** Sorted by year. The first change is at or before the slider's first year. */
  readonly changes: readonly Change[];
};

export const FIRST: Year = 768;
export const LAST: Year = 814;

export const AREAS: readonly Area[] = [
  {
    id: "francia",
    name: { en: "Kingdom of the Franks", ja: "フランク王国" },
    label: [2.2, 47.3],
    changes: [{ from: 768, status: "held" }],
  },
  {
    id: "brittany",
    name: { en: "Bretons", ja: "ブルトン人" },
    label: [-3.2, 48.2],
    changes: [{ from: 768, status: "outside" }, { from: 786, status: "fighting" }],
  },
  {
    id: "lombardy",
    name: { en: "Lombard kingdom", ja: "ランゴバルド王国" },
    label: [10.6, 44.4],
    changes: [{ from: 768, status: "outside" }, { from: 773, status: "fighting" }, { from: 774, status: "held" }],
  },
  {
    id: "ravenna",
    name: { en: "Lands of the pope", ja: "教皇領" },
    label: [12.7, 43.75],
    changes: [{ from: 768, status: "dependent" }],
  },
  {
    id: "rome",
    name: { en: "Rome", ja: "ローマ" },
    changes: [{ from: 768, status: "dependent" }],
  },
  {
    id: "benevento",
    name: { en: "Benevento", ja: "ベネヴェント" },
    label: [15.6, 41.0],
    changes: [{ from: 768, status: "outside" }, { from: 787, status: "dependent" }],
  },
  {
    id: "bavaria",
    name: { en: "Bavaria", ja: "バイエルン" },
    label: [12.6, 48.2],
    changes: [{ from: 768, status: "dependent" }, { from: 788, status: "held" }],
  },
  {
    id: "saxony",
    name: { en: "Saxony", ja: "ザクセン" },
    label: [9.0, 52.6],
    changes: [{ from: 768, status: "outside" }, { from: 772, status: "fighting" }, { from: 804, status: "held" }],
  },
  {
    id: "avars",
    name: { en: "Avars", ja: "アヴァール人" },
    label: [17.3, 47.0],
    changes: [{ from: 768, status: "outside" }, { from: 791, status: "fighting" }, { from: 796, status: "held" }],
  },
  {
    id: "spanishMarch",
    name: { en: "Spanish March", ja: "スペイン辺境領" },
    label: [1.7, 41.95],
    changes: [{ from: 768, status: "outside" }, { from: 785, status: "fighting" }, { from: 801, status: "held" }],
  },
];

export const ringOf = (id: AreaId): Ring => RINGS[id];

export function statusAt(area: Area, year: Year): Status {
  let status: Status = "outside";
  for (const c of area.changes) if (c.from <= year) status = c.status;
  return status;
}

export type RealmEvent = { readonly year: Year; readonly place?: PlaceId; readonly text: Bi };

export const EVENTS: readonly RealmEvent[] = [
  {
    year: 768,
    place: "noyon",
    text: {
      en: "Pepin the Short dies. His sons Charles and Carloman are crowned kings of the Franks on 9 October.",
      ja: "ピピン（小ピピン）が亡くなります。10月9日、息子のカールとカールマンがフランク王として戴冠します。",
    },
  },
  {
    year: 771,
    text: { en: "Carloman dies. Charles rules the Franks alone.", ja: "カールマンが亡くなり、カールが1人でフランク人を治めます。" },
  },
  {
    year: 772,
    place: "eresburg",
    text: {
      en: "Charles attacks the Saxons, who are not Christian, and destroys their sacred pillar, the Irminsul. The war lasts more than 30 years.",
      ja: "カールはキリスト教徒ではなかったザクセン人を攻め、その聖なる柱イルミンスルを壊します。戦いは30年以上続きます。",
    },
  },
  {
    year: 774,
    place: "pavia",
    text: {
      en: "Pavia surrenders after a long siege. Charles deposes Desiderius and becomes king of the Lombards.",
      ja: "長い包囲のすえにパヴィアが降伏します。カールはデシデリウスを退け、ランゴバルド王になります。",
    },
  },
  {
    year: 778,
    place: "roncevaux",
    text: {
      en: "Returning from Spain, the rear guard is ambushed by Basques at Roncevaux. Einhard names Roland among the dead.",
      ja: "スペインからの帰り道、しんがりの部隊がロンスヴォーでバスク人に襲われます。アインハルトは死者の中にローランの名を挙げています。",
    },
  },
  {
    year: 782,
    place: "verden",
    text: {
      en: "At Verden, the Frankish royal annals say, 4,500 Saxon prisoners are beheaded. Historians think the number may be exaggerated.",
      ja: "フランク王国の年代記によると、フェルデンでザクセン人の捕虜4500人が首をはねられました。歴史家は、この数は誇張かもしれないと考えています。",
    },
  },
  {
    year: 788,
    place: "regensburg",
    text: {
      en: "Duke Tassilo of Bavaria is deposed and sent to a monastery. Bavaria becomes part of the kingdom.",
      ja: "バイエルン大公タシロが退けられ、修道院に送られます。バイエルンは王国の一部になります。",
    },
  },
  {
    year: 791,
    text: {
      en: "Charles leads an army against the Avars, horse warriors living along the Danube.",
      ja: "カールは、ドナウ川沿いに住む騎馬の民アヴァール人に向けて軍を率います。",
    },
  },
  {
    year: 796,
    text: {
      en: "Frankish armies capture the Ring, the Avars' great fortified camp, and carry its treasure to Charles.",
      ja: "フランク軍がアヴァール人の巨大な陣地「リング」を落とし、その財宝をカールのもとへ運びます。",
    },
  },
  {
    year: 800,
    place: "rome",
    text: {
      en: "On Christmas Day in St. Peter's in Rome, Pope Leo III crowns Charles emperor of the Romans.",
      ja: "クリスマスの日、ローマのサン・ピエトロ大聖堂で、教皇レオ3世がカールをローマ皇帝として戴冠します。",
    },
  },
  {
    year: 801,
    place: "barcelona",
    text: {
      en: "Charles's son Louis takes Barcelona from the Muslim rulers of Spain.",
      ja: "カールの息子ルートヴィヒ（ルイ）が、スペインのイスラーム勢力からバルセロナを奪います。",
    },
  },
  {
    year: 804,
    text: { en: "Charles's last campaign in Saxony ends the Saxon wars.", ja: "ザクセンでの最後の遠征で、ザクセン戦争が終わります。" },
  },
  {
    year: 814,
    place: "aachen",
    text: {
      en: "Charlemagne dies at Aachen on 28 January and is buried in his palace chapel.",
      ja: "1月28日、カール大帝はアーヘンで亡くなり、宮廷礼拝堂に葬られます。",
    },
  },
];

/** The latest event at or before `year`. */
export const eventAt = (year: Year): RealmEvent => EVENTS.filter((e) => e.year <= year).at(-1) ?? EVENTS[0]!;

export type Title = { readonly from: Year; readonly title: Bi };

export const TITLES: readonly Title[] = [
  { from: 768, title: { en: "King of the Franks", ja: "フランク王" } },
  { from: 774, title: { en: "King of the Franks and of the Lombards", ja: "フランク王、ランゴバルド王" } },
  { from: 800, title: { en: "Emperor", ja: "皇帝" } },
];

export const titleAt = (year: Year): Bi => (TITLES.filter((t) => t.from <= year).at(-1) ?? TITLES[0]!).title;

export const placeOf = (id: PlaceId): LonLat => PLACES[id];
