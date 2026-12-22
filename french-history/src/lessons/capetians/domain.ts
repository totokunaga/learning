import type { LonLat } from "../../components/geo";
import type { Bi } from "../../i18n";
import type { Year } from "../era";
import { onLand } from "../medieval-map/coast";
import { inside } from "../medieval-map/geometry";
import { REGION_IDS, REGIONS, type RegionId } from "../medieval-map/regions";

/**
 * Who held a region. "king" is the royal domain plus apanages, the lands a king gave his younger sons and brothers.
 * "england" is the king of England, who held his French lands as the French king's vassal.
 */
export type Holder = "king" | "england" | "lord";

export const HOLDERS: readonly Holder[] = ["king", "england", "lord"];

/** A place to point out. Its label goes below the icon unless `above` is set. */
export type Mark = { readonly at: LonLat; readonly icon: string; readonly label: Bi; readonly above?: boolean };

export type Snapshot = {
  readonly year: Year;
  readonly king: Bi;
  readonly title: Bi;
  readonly text: Bi;
  /** Regions not listed belong to other lords. */
  readonly holders: Partial<Record<RegionId, Exclude<Holder, "lord">>>;
  readonly marks: readonly Mark[];
};

const K = "king" as const;
const E = "england" as const;

export const SNAPSHOTS: readonly Snapshot[] = [
  {
    year: 987,
    king: { en: "Hugh Capet", ja: "ユーグ・カペー" },
    title: { en: "A king with a small domain", ja: "小さな王領の王" },
    text: {
      en: "The great lords elect Hugh Capet king. His own lands lie between Paris and Orléans. Dukes and counts rule the rest of the kingdom.",
      ja: "大諸侯たちがユーグ・カペーを王に選びます。王が自分で治める土地は、パリとオルレアンのあいだだけです。王国の残りは公や伯が治めています。",
    },
    holders: { paris: K, orleans: K },
    marks: [{ at: [2.59, 49.21], icon: "🗳️", label: { en: "Senlis, 987", ja: "サンリス（987年）" }, above: true }],
  },
  {
    year: 1137,
    king: { en: "Louis VII", ja: "ルイ7世" },
    title: { en: "A marriage brings Aquitaine", ja: "結婚でアキテーヌを得る" },
    text: {
      en: "Louis VII marries Eleanor, duchess of Aquitaine, at Bordeaux. Through her he holds the whole southwest. The king of England already holds Normandy, and Bourges was bought in 1101.",
      ja: "ルイ7世はボルドーで、アキテーヌ女公アリエノールと結婚します。妻を通じて、王は南西部全体を手にします。ノルマンディーはすでにイングランド王のもので、ブールジュは1101年に買い取られていました。",
    },
    holders: { paris: K, orleans: K, berry: K, poitou: K, limousin: K, gascony: K, normandy: E },
    marks: [{ at: [-0.58, 44.84], icon: "💍", label: { en: "Bordeaux, 1137", ja: "ボルドー（1137年）" } }],
  },
  {
    year: 1180,
    king: { en: "Philip II Augustus", ja: "フィリップ2世（尊厳王）" },
    title: { en: "The king of England holds more of France", ja: "イングランド王のほうが広い" },
    text: {
      en: "Louis and Eleanor's marriage was annulled in 1152, and she married Henry, count of Anjou. In 1154 he became King Henry II of England. When Philip II becomes king in 1180, Henry holds far more of France than he does.",
      ja: "ルイとアリエノールの結婚は1152年に無効とされ、アリエノールはアンジュー伯アンリと再婚しました。アンリは1154年にイングランド王ヘンリ2世になります。1180年にフィリップ2世が即位したとき、ヘンリはフランス王よりはるかに広いフランスの土地をもっていました。",
    },
    holders: { paris: K, orleans: K, berry: K, normandy: E, maine: E, anjou: E, poitou: E, limousin: E, gascony: E },
    marks: [{ at: [0.24, 47.17], icon: "🏰", label: { en: "Chinon", ja: "シノン" } }],
  },
  {
    year: 1214,
    king: { en: "Philip II Augustus", ja: "フィリップ2世（尊厳王）" },
    title: { en: "Normandy taken, Bouvines won", ja: "ノルマンディー奪取とブーヴィーヌの勝利" },
    text: {
      en: "Philip takes Château Gaillard in March 1204 and Rouen in June. Anjou, Maine, and Touraine follow. On 27 July 1214 he defeats King John's allies at Bouvines. He had already gained Amiens in 1185, Artois in 1191, and most of Auvergne in 1213.",
      ja: "フィリップは1204年3月にガイヤール城を、6月にルーアンを落とします。アンジュー、メーヌ、トゥーレーヌも続きます。1214年7月27日には、ブーヴィーヌでジョン王の同盟軍を破ります。それまでに、1185年にアミアン、1191年にアルトワ、1213年にオーヴェルニュの大部分も手に入れていました。",
    },
    holders: {
      paris: K, orleans: K, berry: K, picardy: K, artois: K, calais: K, normandy: K, maine: K, anjou: K, auvergne: K,
      poitou: E, limousin: E, gascony: E,
    },
    marks: [
      { at: [1.4, 49.24], icon: "🏰", label: { en: "Château Gaillard, 1204", ja: "ガイヤール城（1204年）" }, above: true },
      { at: [3.19, 50.58], icon: "⚔️", label: { en: "Bouvines, 1214", ja: "ブーヴィーヌ（1214年）" } },
    ],
  },
  {
    year: 1271,
    king: { en: "Philip III", ja: "フィリップ3世" },
    title: { en: "The south joins the crown", ja: "南部が王のものに" },
    text: {
      en: "Louis VIII took Poitou in 1224. After the crusade against the Cathars, Louis IX gained eastern Languedoc in 1229. In 1259 he made peace with Henry III of England, who gave up Normandy, Anjou, and Poitou and kept Gascony as Louis's vassal. In 1271 the lands of Louis's brother Alphonse, Toulouse among them, pass to the crown.",
      ja: "ルイ8世は1224年にポワトゥーを取りました。カタリ派に対する十字軍のあと、ルイ9世は1229年にラングドック東部を得ます。1259年にはイングランド王ヘンリ3世と和平を結び、ヘンリはノルマンディー、アンジュー、ポワトゥーをあきらめ、ルイの家臣としてガスコーニュを保ちました。1271年には、トゥールーズをふくむルイの弟アルフォンスの領地が王のものになります。",
    },
    holders: {
      paris: K, orleans: K, berry: K, picardy: K, artois: K, calais: K, normandy: K, maine: K, anjou: K, auvergne: K,
      poitou: K, languedoc: K, toulouse: K, limousin: E, gascony: E,
    },
    marks: [
      { at: [1.44, 43.6], icon: "🏛️", label: { en: "Toulouse, 1271", ja: "トゥールーズ（1271年）" }, above: true },
      { at: [2.35, 43.21], icon: "🏰", label: { en: "Carcassonne", ja: "カルカソンヌ" } },
    ],
  },
  {
    year: 1328,
    king: { en: "Philip VI", ja: "フィリップ6世" },
    title: { en: "The last direct Capetian dies", ja: "カペー朝の直系がとだえる" },
    text: {
      en: "Philip IV gained Champagne by marrying its heiress in 1284 and took Lyon in 1312. His three sons reigned in turn, and none left a son who lived. When the last, Charles IV, dies in 1328, the king holds most of the kingdom. Flanders, Brittany, and Burgundy still have their own rulers, and the king of England keeps Gascony.",
      ja: "フィリップ4世は1284年にシャンパーニュの女相続人と結婚してシャンパーニュを得て、1312年にはリヨンを取りました。彼の3人の息子は順に王になりましたが、だれも生きのびる息子を残しませんでした。最後のシャルル4世が1328年に亡くなったとき、王は王国の大部分をもっていました。フランドル、ブルターニュ、ブルゴーニュにはまだ独自の支配者がいて、イングランド王はガスコーニュを保っていました。",
    },
    holders: {
      paris: K, orleans: K, berry: K, picardy: K, artois: K, calais: K, normandy: K, maine: K, anjou: K, auvergne: K,
      poitou: K, languedoc: K, toulouse: K, champagne: K, lyonnais: K, gascony: E, ponthieu: E,
    },
    marks: [{ at: [4.83, 45.76], icon: "🏙️", label: { en: "Lyon, 1312", ja: "リヨン（1312年）" } }],
  },
];

export const holderIn = (s: Snapshot, id: RegionId): Holder => s.holders[id] ?? "lord";

/** The latest snapshot at or before a year. Before 987, the first. */
export const snapshotAt = (year: Year): Snapshot =>
  SNAPSHOTS.reduce((found, s) => (s.year <= year ? s : found), SNAPSHOTS[0]!);

/** Each region's land area, measured by counting grid points that fall on land inside it. Computed on first use. */
let weights: Record<RegionId, number> | null = null;
function landWeight(): Record<RegionId, number> {
  if (weights) return weights;
  const w = Object.fromEntries(REGION_IDS.map((id) => [id, 0])) as Record<RegionId, number>;
  for (let lon = -5.4; lon <= 6.2; lon += 0.1)
    for (let lat = 42.3; lat <= 51.8; lat += 0.1) {
      const p: LonLat = [lon, lat];
      const id = REGION_IDS.find((r) => inside(p, REGIONS[r].ring));
      if (id && onLand(p)) w[id] += Math.cos((lat * Math.PI) / 180);
    }
  return (weights = w);
}

/** Each holder's share of the kingdom's land in a snapshot. The shares add up to 1. */
export function shares(s: Snapshot): Record<Holder, number> {
  const out: Record<Holder, number> = { king: 0, england: 0, lord: 0 };
  let total = 0;
  const w = landWeight();
  for (const id of REGION_IDS) {
    out[holderIn(s, id)] += w[id];
    total += w[id];
  }
  for (const h of HOLDERS) out[h] /= total;
  return out;
}
