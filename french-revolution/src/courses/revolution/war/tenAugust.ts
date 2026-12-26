import { PARIS_PLACES } from "../../../geo/paris";
import type { LonLat } from "../../../geo/project";
import type { Landmark } from "../paris-day/ParisDay";
import type { Hour } from "../paris-day/day";

const P = {
  hotelDeVille: PARIS_PLACES.hotelDeVille.at,
  tuileries: PARIS_PLACES.tuileries.at,
  manege: PARIS_PLACES.manege.at,
  saintAntoine: PARIS_PLACES.faubourgSaintAntoine.at,
  /** The workshop district on the Left Bank around the church of Saint-Médard. */
  saintMarcel: [2.352, 48.8375],
  /** The tower of the old Temple priory, demolished in 1808, near today's Square du Temple. */
  temple: [2.3612, 48.8652],
} as const satisfies Record<string, LonLat>;

export const TEN_AUGUST_LANDMARKS: readonly Landmark[] = [
  { at: P.hotelDeVille, name: PARIS_PLACES.hotelDeVille.name },
  { at: P.saintAntoine, name: { en: "Saint-Antoine", ja: "サン＝タントワーヌ" }, side: "below" },
  { at: P.saintMarcel, name: { en: "Saint-Marcel", ja: "サン＝マルセル" }, side: "below" },
  { at: P.temple, name: { en: "Temple", ja: "タンプル塔" }, side: "right" },
];

/** The night of 9 to 10 August 1792 and the days after, with the times most accounts give. */
export const TEN_AUGUST: readonly Hour[] = [
  {
    id: "tocsin",
    at: { date: "1792-08-10", hh: 0, mm: 0 },
    where: P.hotelDeVille,
    place: PARIS_PLACES.hotelDeVille.name,
    moves: [
      { from: P.saintAntoine, to: P.hotelDeVille, side: "attack" },
      { from: P.saintMarcel, to: P.hotelDeVille, side: "attack" },
    ],
    title: { en: "The alarm bells ring", ja: "警鐘が鳴る" },
    what: {
      en: "Around midnight, church bells rang the alarm across the city. Delegates from the Paris sections met at the Hôtel de Ville, pushed aside the elected city council, and formed a new, insurrectionary Commune.",
      ja: "真夜中ごろ、町じゅうの教会で警鐘が鳴りひびきました。パリの各セクションの代表がパリ市庁舎に集まり、選ばれていた市議会を押しのけて、蜂起のための新しいコミューンをつくりました。",
    },
  },
  {
    id: "mandat",
    at: { date: "1792-08-10", hh: 5, mm: 0 },
    where: P.hotelDeVille,
    place: PARIS_PLACES.hotelDeVille.name,
    moves: [{ from: P.tuileries, to: P.hotelDeVille, side: "defend" }],
    title: { en: "The palace loses its commander", ja: "宮殿が指揮官を失う" },
    what: {
      en: "Mandat, the commander of the National Guard, had placed guns to defend the palace. The new Commune summoned him to the Hôtel de Ville and removed him, and as he was led away he was shot. The brewer Santerre took his place.",
      ja: "国民衛兵の司令官マンダは、宮殿を守るために大砲を配置していました。新しいコミューンはマンダを市庁舎によび出して解任し、マンダは連れ出される途中で撃ち殺されました。ビール醸造業者のサンテールが後をつぎました。",
    },
  },
  {
    id: "march",
    at: { date: "1792-08-10", hh: 7, mm: 0 },
    where: P.tuileries,
    place: PARIS_PLACES.tuileries.name,
    moves: [
      { from: P.saintAntoine, to: P.tuileries, side: "attack" },
      { from: P.saintMarcel, to: P.tuileries, side: "attack" },
    ],
    title: { en: "Two columns march on the palace", ja: "2つの隊列が宮殿へ向かう" },
    what: {
      en: "Armed men from the eastern Faubourg Saint-Antoine came along the right bank. From the Left Bank came the Faubourg Saint-Marcel and the fédérés from Marseille and Brest, volunteers who had stopped in Paris on their way to the front. Inside the palace waited some armed nobles, National Guards whose loyalty was wavering, and between 800 and 900 Swiss Guards, soldiers hired from Switzerland who had guarded French kings for generations.",
      ja: "東のフォーブール・サン＝タントワーヌから、武装した人々がセーヌ右岸を進みました。左岸からはフォーブール・サン＝マルセルの人々と、前線へ向かう途中でパリに立ち寄っていたマルセイユとブレストの連盟兵が進んできました。宮殿の中では、武装した貴族たちと忠誠のゆらぐ国民衛兵、そして800人から900人のスイス衛兵が待ちかまえていました。スイス衛兵は、何世代にもわたってフランス国王を守ってきた、スイスからやとわれた兵士です。",
    },
  },
  {
    id: "assembly",
    at: { date: "1792-08-10", hh: 8, mm: 30 },
    where: P.manege,
    place: PARIS_PLACES.manege.name,
    moves: [{ from: P.tuileries, to: P.manege, side: "neutral" }],
    title: { en: "The king leaves the palace", ja: "国王が宮殿を出る" },
    what: {
      en: "The king's advisers told him the palace could not be held. Louis XVI, Marie Antoinette, and their children walked across the garden and asked the Legislative Assembly for protection. The defenders were left without orders.",
      ja: "側近たちは国王に、宮殿は守りきれないと伝えました。ルイ16世とマリー・アントワネット、子どもたちは庭を歩いて横切り、立法議会に保護を求めました。守備兵たちは、命令のないまま取り残されました。",
    },
  },
  {
    id: "fighting",
    at: { date: "1792-08-10", hh: 9, mm: 30 },
    where: P.tuileries,
    place: PARIS_PLACES.tuileries.name,
    moves: [
      { from: [2.3365, 48.8605], to: P.tuileries, side: "attack" },
      { from: P.tuileries, to: [2.3365, 48.8605], side: "defend" },
    ],
    title: { en: "Fighting at the Tuileries", ja: "テュイルリー宮殿での戦闘" },
    what: {
      en: "The attackers pushed into the courtyard. The Swiss opened fire and drove them back, but the attackers returned with cannon. The king sent a written order to stop firing. Hundreds of Swiss were killed, many as they obeyed it and withdrew. Estimates of the Swiss dead run from about 300 to 600, and of the attackers' dead from 200 to 400.",
      ja: "攻撃側は中庭に押し入りました。スイス衛兵が発砲して押しもどしましたが、攻撃側は大砲を持ってもどってきました。国王は撃つのをやめるよう書面で命じました。何百人ものスイス衛兵が殺され、その多くは命令にしたがって退くところでした。スイス衛兵の死者は約300人から600人、攻撃側の死者は200人から400人と見つもられています。",
    },
  },
  {
    id: "suspended",
    at: { date: "1792-08-10", hh: 15, mm: 0 },
    where: P.manege,
    place: PARIS_PLACES.manege.name,
    moves: [],
    title: { en: "The Assembly suspends the king", ja: "議会が王権を停止する" },
    what: {
      en: "From a small reporters' box beside the hall, the royal family listened as the Assembly suspended the king. It then called for a National Convention, elected by almost all adult men, to write a new constitution.",
      ja: "議場の横にある記者用の小さな席から、国王一家は議会が王権を停止するのを聞いていました。議会は、新しい憲法をつくる国民公会を開くことを決め、ほとんどすべての成人男性がその議員を選べるようにしました。",
    },
  },
  {
    id: "temple",
    at: { date: "1792-08-13", hh: 18, mm: 0 },
    where: P.temple,
    place: { en: "Temple", ja: "タンプル塔" },
    moves: [{ from: P.manege, to: P.temple, side: "neutral" }],
    title: { en: "Prisoners in the Temple", ja: "タンプル塔の囚人" },
    what: {
      en: "The Commune took the royal family to the tower of the Temple, an old fortified priory in the Marais. Louis XVI would leave it only for his trial and his execution.",
      ja: "コミューンは国王一家を、マレ地区にある古い修道院の塔、タンプル塔へ移しました。ルイ16世がここを出るのは、裁判と処刑のときだけになります。",
    },
  },
];
