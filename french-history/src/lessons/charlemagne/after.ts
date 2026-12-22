import type { LonLat } from "../../components/geo";
import type { Bi } from "../../i18n";
import type { Year } from "../era";
import { inside } from "../medieval-map/geometry";
import { EUROPE, KINGDOM_RINGS, WEST, type PlaceId, type View } from "./europe";

export type KingdomId = keyof typeof KINGDOM_RINGS;

export const KINGDOMS: Record<KingdomId, { readonly king: Bi; readonly became: Bi; readonly label: LonLat }> = {
  west: {
    king: { en: "Charles the Bald", ja: "シャルル（禿頭王）" },
    became: { en: "West Francia, later France", ja: "西フランク王国、のちのフランス" },
    label: [0.6, 46.6],
  },
  middle: {
    king: { en: "Lothair I, emperor", ja: "皇帝ロタール1世" },
    became: { en: "Middle Francia, from the North Sea to Italy", ja: "中部フランク王国、北海からイタリアまで" },
    label: [10.9, 44.4],
  },
  east: {
    king: { en: "Louis the German", ja: "ルートヴィヒ（ドイツ人王）" },
    became: { en: "East Francia, later Germany", ja: "東フランク王国、のちのドイツ" },
    label: [13.2, 47.85],
  },
};

/** Which of the three kingdoms of 843 a point lay in, or null outside all three. */
export function kingdomOf(p: LonLat): KingdomId | null {
  for (const id of Object.keys(KINGDOM_RINGS) as KingdomId[]) if (inside(p, KINGDOM_RINGS[id])) return id;
  return null;
}

/** How the three shares of the empire are drawn at a step. */
export type Split = "one" | "three" | "west";

/** Viking ships sailing up a river, with the year of the raid. */
export type Raid = { readonly year: Year; readonly route: readonly LonLat[]; readonly target: PlaceId };

export type Step = {
  readonly year: Year;
  readonly title: Bi;
  readonly text: Bi;
  readonly view: View;
  readonly split: Split;
  readonly places: readonly PlaceId[];
  readonly raids?: boolean;
  readonly normandy?: boolean;
  readonly capetian?: boolean;
};

export const RAIDS: readonly Raid[] = [
  {
    year: 843,
    target: "nantes",
    route: [[-4.6, 46.6], [-3.2, 47.05], [-2.2, 47.27], [-1.55, 47.22]],
  },
  {
    year: 864,
    target: "toulouse",
    route: [[-3.2, 45.4], [-1.9, 45.65], [-1.05, 45.6], [-0.7, 45.3], [-0.55, 44.85], [0.0, 44.45], [0.62, 44.2], [1.1, 44.05], [1.44, 43.6]],
  },
  {
    year: 845,
    target: "paris",
    route: [[4.8, 53.4], [2.6, 51.6], [1.4, 50.75], [0.4, 50.0], [0.1, 49.5], [1.1, 49.44], [1.7, 49.05], [2.3, 48.95], [2.35, 48.86]],
  },
];

export const STEPS: readonly Step[] = [
  {
    year: 814,
    title: { en: "One heir", ja: "ただ1人の跡継ぎ" },
    text: {
      en: "Charlemagne's only surviving legitimate son, Louis the Pious, inherits the whole empire. Frankish kings usually divided their lands among their sons, so Louis's own sons will expect a share.",
      ja: "カール大帝の嫡子で生き残っていたのはルートヴィヒ（敬虔王）だけで、彼が帝国全体を受け継ぎます。フランクの王は領地を息子たちに分けるのがふつうだったので、ルートヴィヒの息子たちもそれぞれ取り分を期待します。",
    },
    view: EUROPE,
    split: "one",
    places: ["aachen"],
  },
  {
    year: 841,
    title: { en: "Brothers at war", ja: "兄弟の戦い" },
    text: {
      en: "Louis the Pious dies in 840. His eldest son Lothair claims to rule over his brothers. On 25 June 841, Charles and Louis defeat Lothair at Fontenoy. In February 842 they swear an alliance at Strasbourg.",
      ja: "ルートヴィヒ敬虔王は840年に亡くなります。長男のロタールは、弟たちの上に立とうとします。841年6月25日、シャルルとルートヴィヒはフォントノワでロタールを破り、842年2月にはストラスブールで同盟を誓います。",
    },
    view: EUROPE,
    split: "one",
    places: ["fontenoy", "strasbourg"],
  },
  {
    year: 843,
    title: { en: "The Treaty of Verdun", ja: "ヴェルダン条約" },
    text: {
      en: "In August 843 at Verdun the three brothers split the empire. Charles the Bald takes the west. Louis the German takes the lands beyond the Rhine. Lothair keeps the title of emperor and a long middle strip with Aachen and Rome.",
      ja: "843年8月、3人の兄弟はヴェルダンで帝国を分けます。シャルル禿頭王は西を、ルートヴィヒ・ドイツ人王はライン川の向こうの土地を取ります。ロタールは皇帝の称号と、アーヘンとローマを含む細長い中部を受け取ります。",
    },
    view: EUROPE,
    split: "three",
    places: ["verdun", "aachen", "rome"],
  },
  {
    year: 845,
    title: { en: "Vikings on the rivers", ja: "川をさかのぼるヴァイキング" },
    text: {
      en: "Viking ships from Scandinavia row up the rivers of West Francia. They sack Nantes in 843. In 845 they take Paris, and Charles the Bald pays them 7,000 pounds of silver and gold to leave. The raids go on for decades, and in 864 a fleet on the Garonne besieges Toulouse.",
      ja: "スカンディナヴィアから来たヴァイキングの船が、西フランクの川をさかのぼります。843年にはナントを略奪します。845年にはパリを占領し、シャルル禿頭王は金銀7000リーヴルを払って立ち去らせます。略奪はその後も何十年も続き、864年にはガロンヌ川の船団がトゥールーズを包囲します。",
    },
    view: WEST,
    split: "west",
    places: ["nantes", "toulouse", "paris"],
    raids: true,
  },
  {
    year: 886,
    title: { en: "Paris holds", ja: "パリが持ちこたえる" },
    text: {
      en: "In 885 and 886 a large Viking army besieges Paris for months. Odo, count of Paris, defends the walls. In 888 the great lords make Odo king instead of a Carolingian.",
      ja: "885年から886年にかけて、ヴァイキングの大軍が何か月もパリを包囲します。パリ伯ウードが城壁を守り抜きます。888年、有力な貴族たちはカロリング家の人ではなく、ウードを王に選びます。",
    },
    view: WEST,
    split: "west",
    places: ["paris"],
  },
  {
    year: 911,
    title: { en: "Normandy", ja: "ノルマンディーの誕生" },
    text: {
      en: "King Charles the Simple gives the Viking leader Rollo the lands around Rouen. In return Rollo is baptized and promises to guard the Seine against other raiders. His land becomes Normandy, the land of the Northmen.",
      ja: "シャルル単純王は、ヴァイキングの首領ロロにルーアン周辺の土地を与えます。その代わりにロロは洗礼を受け、ほかの略奪者からセーヌ川を守ると約束します。この土地は「北の人々の国」ノルマンディーになります。",
    },
    view: WEST,
    split: "west",
    places: ["rouen"],
    normandy: true,
  },
  {
    year: 987,
    title: { en: "A new king", ja: "新しい王" },
    text: {
      en: "Louis V, the last Carolingian king of West Francia, dies in a hunting accident in May 987. The great lords meet at Senlis and elect Hugh Capet, Odo's great-nephew, whose own lands lie between Paris and Orléans.",
      ja: "西フランク最後のカロリング家の王ルイ5世が、987年5月に狩りの事故で亡くなります。有力な貴族たちはサンリスに集まり、ユーグ・カペーを王に選びます。ウードの兄弟の孫にあたるユーグの領地は、パリとオルレアンの間にありました。",
    },
    view: WEST,
    split: "west",
    places: ["senlis", "paris", "orleans"],
    capetian: true,
  },
];
