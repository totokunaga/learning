import type { LonLat } from "../../components/geo";
import type { Bi } from "../../i18n";
import { REGION_IDS, type RegionId } from "../medieval-map/regions";

/** Who controls a region. Burgundy means the lands of the Valois dukes of Burgundy. */
export type Holder = "france" | "england" | "burgundy" | "brittany";

/** A year and month, so events in the same year sort correctly. */
export type When = readonly [year: number, month: number];

export const before = (a: When, b: When) => a[0] < b[0] || (a[0] === b[0] && a[1] < b[1]);

export type Snapshot = {
  readonly when: When;
  readonly title: Bi;
  readonly text: Bi;
  /** Regions not listed are French. */
  readonly holders: Partial<Record<RegionId, Exclude<Holder, "france">>>;
};

const BRITTANY = { brittany: "brittany" } as const;

/** The war as five moments. Each map simplifies who held what, since many towns changed hands in between. */
export const SNAPSHOTS: readonly Snapshot[] = [
  {
    when: [1337, 5],
    title: { en: "1337: the war begins", ja: "1337年：戦争が始まる" },
    text: {
      en: "Edward III holds Gascony and Ponthieu as a vassal of the French king. In May 1337 Philip VI declares Gascony taken back, and Edward answers by claiming the French crown.",
      ja: "エドワード3世は、フランス王の家臣としてガスコーニュとポンティユーを持っています。1337年5月、フィリップ6世がガスコーニュを取り上げると宣言し、エドワードはフランス王位を要求して応じます。",
    },
    holders: { ...BRITTANY, gascony: "england", ponthieu: "england" },
  },
  {
    when: [1360, 10],
    title: { en: "1360: the Treaty of Brétigny", ja: "1360年：ブレティニー条約" },
    text: {
      en: "After Crécy and Poitiers, France gives Edward a much larger Aquitaine, plus Ponthieu and Calais, in full sovereignty. In return Edward gives up his claim to the crown.",
      ja: "クレシーとポワティエで敗れたフランスは、大きく広げたアキテーヌと、ポンティユーとカレーを、エドワードに完全な主権つきで渡します。その代わりに、エドワードは王位の要求を取り下げます。",
    },
    holders: { ...BRITTANY, gascony: "england", limousin: "england", poitou: "england", ponthieu: "england", calais: "england" },
  },
  {
    when: [1380, 9],
    title: { en: "1380: Charles V wins it back", ja: "1380年：シャルル5世の巻き返し" },
    text: {
      en: "War starts again in 1369. Charles V avoids big battles, and his commander Bertrand du Guesclin takes back town after town. When Charles dies in 1380, England keeps little more than Calais and the coast around Bordeaux.",
      ja: "1369年に戦争が再び始まります。シャルル5世は大きな会戦を避け、将軍ベルトラン・デュ・ゲクランが町を1つずつ取り返しました。1380年にシャルルが亡くなるころ、イングランドに残ったのはカレーとボルドー周辺の海岸くらいでした。",
    },
    holders: { ...BRITTANY, gascony: "england", calais: "england", burgundy: "burgundy" },
  },
  {
    when: [1429, 3],
    title: { en: "Early 1429: France split in three", ja: "1429年はじめ：3つに分かれたフランス" },
    text: {
      en: "Henry V wins at Agincourt in 1415 and conquers Normandy. The duke of Burgundy sides with England after his father is murdered in 1419. The Treaty of Troyes in 1420 makes Henry the heir of France. Charles VII holds the lands south of the Loire, and Orléans is under siege.",
      ja: "ヘンリー5世は1415年にアジャンクールで勝ち、ノルマンディーを征服します。1419年に父を殺されたブルゴーニュ公は、イングランドの側につきます。1420年のトロワ条約で、ヘンリーはフランス王の跡継ぎとされました。シャルル7世に残ったのはロワール川より南の土地で、オルレアンは包囲されています。",
    },
    holders: {
      ...BRITTANY,
      normandy: "england", maine: "england", paris: "england", champagne: "england", calais: "england", gascony: "england",
      burgundy: "burgundy", flanders: "burgundy", artois: "burgundy", picardy: "burgundy", ponthieu: "burgundy",
    },
  },
  {
    when: [1453, 10],
    title: { en: "1453: only Calais is left", ja: "1453年：残ったのはカレーだけ" },
    text: {
      en: "Burgundy makes peace with Charles VII at Arras in 1435, and Paris opens its gates to him in 1436. French cannon win Normandy in 1450 and Gascony in 1453. England keeps Calais until 1558.",
      ja: "ブルゴーニュは1435年にアラスでシャルル7世と和解し、1436年にはパリがシャルルに門を開きます。フランスの大砲が、1450年にノルマンディーを、1453年にガスコーニュを取り戻しました。イングランドは1558年までカレーを持ち続けます。",
    },
    holders: { ...BRITTANY, calais: "england", burgundy: "burgundy", flanders: "burgundy", artois: "burgundy", picardy: "burgundy", ponthieu: "burgundy" },
  },
];

export const holderAt = (snapshot: Snapshot, id: RegionId): Holder => snapshot.holders[id] ?? "france";

/** How many regions each side holds, as the legend counts them. */
export function tally(snapshot: Snapshot): Record<Holder, number> {
  const out: Record<Holder, number> = { france: 0, england: 0, burgundy: 0, brittany: 0 };
  for (const id of REGION_IDS) out[holderAt(snapshot, id)]++;
  return out;
}

export type BattleId = "crecy" | "poitiers" | "agincourt" | "orleans" | "patay" | "formigny" | "castillon";

export type Battle = {
  readonly id: BattleId;
  readonly name: Bi;
  readonly date: Bi;
  readonly when: When;
  readonly at: LonLat;
  readonly winner: "france" | "england";
  readonly leaders: Bi;
  readonly weapon: "longbow" | "leader" | "cannon";
  readonly why: Bi;
};

export const BATTLES: readonly Battle[] = [
  {
    id: "crecy", name: { en: "Crécy", ja: "クレシー" }, date: { en: "26 August 1346", ja: "1346年8月26日" }, when: [1346, 8],
    at: [1.88, 50.25], winner: "england", weapon: "longbow",
    leaders: { en: "Edward III against Philip VI", ja: "エドワード3世 対 フィリップ6世" },
    why: {
      en: "English longbowmen shot farther than the Genoese crossbowmen hired by France, and more than three times as fast. Their arrows broke up charge after charge of French knights.",
      ja: "イングランドの長弓兵は、フランスが雇ったジェノヴァの弩（いしゆみ）兵より遠くまで、3倍以上の速さで矢を射ました。その矢が、フランス騎士の突撃を何度もくずしました。",
    },
  },
  {
    id: "poitiers", name: { en: "Poitiers", ja: "ポワティエ" }, date: { en: "19 September 1356", ja: "1356年9月19日" }, when: [1356, 9],
    at: [0.41, 46.51], winner: "england", weapon: "longbow",
    leaders: { en: "Edward the Black Prince against John II", ja: "エドワード黒太子 対 ジャン2世" },
    why: {
      en: "The Black Prince held a wooded hill with a marsh on one side, and his archers shot down the attackers. King John II was taken prisoner, and France had to raise a huge ransom.",
      ja: "黒太子は、片側を湿地に守られた森の丘に陣取り、弓兵が攻めてくる敵を射倒しました。国王ジャン2世は捕虜になり、フランスは莫大な身代金を集めなければなりませんでした。",
    },
  },
  {
    id: "agincourt", name: { en: "Agincourt", ja: "アジャンクール" }, date: { en: "25 October 1415", ja: "1415年10月25日" }, when: [1415, 10],
    at: [2.13, 50.46], winner: "england", weapon: "longbow",
    leaders: { en: "Henry V against Charles d'Albret", ja: "ヘンリー5世 対 シャルル・ダルブレ" },
    why: {
      en: "French men-at-arms in heavy armor struggled across a narrow, freshly ploughed field of deep mud. English archers behind sharpened stakes shot into the crowd. Historians still argue about how large each army was.",
      ja: "重い鎧のフランス兵は、耕したばかりでぬかるんだ狭い畑を、なかなか進めませんでした。とがった杭の後ろにいたイングランドの弓兵が、密集した敵に矢を浴びせました。両軍の人数については、歴史家の意見がいまも分かれています。",
    },
  },
  {
    id: "orleans", name: { en: "Siege of Orléans", ja: "オルレアンの包囲" }, date: { en: "October 1428 to 8 May 1429", ja: "1428年10月〜1429年5月8日" }, when: [1429, 5],
    at: [1.9, 47.9], winner: "france", weapon: "leader",
    leaders: { en: "Joan of Arc and the Bastard of Orléans against the earl of Suffolk", ja: "ジャンヌ・ダルクとオルレアンの私生児 対 サフォーク伯" },
    why: {
      en: "Joan arrived on 29 April 1429 and pushed the commanders to attack the English forts around the city. After the fort of Les Tourelles fell on 7 May, the English left the next day.",
      ja: "ジャンヌは1429年4月29日に到着し、町のまわりにあるイングランドの砦を攻めるよう指揮官たちをうながしました。5月7日にトゥーレル砦が落ちると、イングランド軍は翌日に引きあげました。",
    },
  },
  {
    id: "patay", name: { en: "Patay", ja: "パテー" }, date: { en: "18 June 1429", ja: "1429年6月18日" }, when: [1429, 6],
    at: [1.7, 48.05], winner: "france", weapon: "leader",
    leaders: { en: "La Hire and Xaintrailles against John Talbot and John Fastolf", ja: "ラ・イルとザントライユ 対 ジョン・トールボットとジョン・ファストルフ" },
    why: {
      en: "French horsemen caught the English archers before they could set up their stakes, and the English army broke. Talbot was captured. Joan was with the main French army behind and did not fight.",
      ja: "フランスの騎兵は、イングランドの弓兵が杭を立て終わる前に襲いかかり、イングランド軍は崩れました。トールボットは捕らえられました。ジャンヌは後ろの本隊にいて、戦いには加わっていません。",
    },
  },
  {
    id: "formigny", name: { en: "Formigny", ja: "フォルミニー" }, date: { en: "15 April 1450", ja: "1450年4月15日" }, when: [1450, 4],
    at: [-0.9, 49.33], winner: "france", weapon: "cannon",
    leaders: { en: "The count of Clermont and Arthur de Richemont against Thomas Kyriell", ja: "クレルモン伯とアルテュール・ド・リッシュモン 対 トマス・キリエル" },
    why: {
      en: "Two French cannon fired from beyond bowshot, so the English archers left their position to attack the guns. Breton horsemen then struck their flank. By August 1450 all of Normandy was French.",
      ja: "フランスの大砲2門が弓の届かない所から撃ったため、イングランドの弓兵は大砲を奪おうと持ち場を離れました。そこへブルターニュの騎兵が横から襲いかかりました。1450年8月までに、ノルマンディー全体がフランスに戻りました。",
    },
  },
  {
    id: "castillon", name: { en: "Castillon", ja: "カスティヨン" }, date: { en: "17 July 1453", ja: "1453年7月17日" }, when: [1453, 7],
    at: [-0.04, 44.85], winner: "france", weapon: "cannon",
    leaders: { en: "Jean Bureau against John Talbot", ja: "ジャン・ビュロー 対 ジョン・トールボット" },
    why: {
      en: "Jean Bureau dug a fortified camp packed with cannon. Talbot attacked it and was killed with his son. Bordeaux surrendered on 19 October 1453, and historians date the end of the war to that year.",
      ja: "ジャン・ビュローは、大砲をずらりと並べた陣地を築きました。そこへ攻めこんだトールボットは、息子とともに戦死しました。1453年10月19日にボルドーが降伏し、歴史家はこの年を戦争の終わりとしています。",
    },
  },
];

/** Battles fought before the snapshot, in date order. */
export const battlesBy = (snapshot: Snapshot) => BATTLES.filter((b) => !before(snapshot.when, b.when));
