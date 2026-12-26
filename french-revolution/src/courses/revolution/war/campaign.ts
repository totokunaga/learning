import type { Bi } from "../../../i18n";
import type { AtlasEvent } from "../../../components/EventAtlas";
import { dayNumber, type IsoDate } from "../../../geo/dates";
import type { LonLat } from "../../../geo/project";

/** Where an army stood on a day. Between two stops it moves in a straight line at a steady pace. */
export type Stop = { date: IsoDate; at: LonLat };

export type ArmyId = "allies" | "dumouriez" | "kellermann";

export type Army = { id: ArmyId; side: "allies" | "france"; name: Bi; stops: readonly Stop[] };

/** The days the invasion stage covers, from the Brunswick Manifesto to the start of the Prussian retreat. */
export const CAMPAIGN = { from: "1792-07-25", to: "1792-10-01" } as const satisfies Record<string, IsoDate>;

export const PLACES = {
  paris: [2.3522, 48.8566],
  koblenz: [7.5886, 50.3569],
  redange: [5.9156, 49.4897],
  mouzon: [5.0767, 49.6064],
  vitry: [4.5847, 48.7247],
  dampierre: [4.7333, 48.9917],
  longwy: [5.7606, 49.5197],
  verdun: [5.3844, 49.1598],
  sedan: [4.9469, 49.7019],
  grandpre: [4.8717, 49.3436],
  croixAuxBois: [4.79, 49.405],
  sainteMenehould: [4.8975, 49.0903],
  valmy: [4.7655, 49.0838],
  laLune: [4.715, 49.072],
  metz: [6.1757, 49.1193],
  rochefort: [5.2217, 50.1607],
} as const satisfies Record<string, LonLat>;

/**
 * Three armies, placed on the dates Arthur Chuquet's history of the campaign (1886) gives for
 * them. Lines between stops stand for a march, not the roads taken: Kellermann went by Toul,
 * Bar-le-Duc, and Vitry. The Prussian army, with the Austrian and émigré corps beside it, is
 * drawn as one force under the Duke of Brunswick.
 */
export const ARMIES: readonly Army[] = [
  {
    id: "allies",
    side: "allies",
    name: { en: "Prussians and allies (Brunswick)", ja: "プロイセン軍と同盟軍（ブラウンシュヴァイク公）" },
    stops: [
      { date: "1792-07-30", at: PLACES.koblenz },
      { date: "1792-08-19", at: PLACES.redange },
      { date: "1792-08-23", at: PLACES.longwy },
      { date: "1792-08-29", at: [5.43, 49.19] },
      { date: "1792-09-02", at: PLACES.verdun },
      { date: "1792-09-10", at: PLACES.verdun },
      { date: "1792-09-15", at: [4.98, 49.32] },
      { date: "1792-09-19", at: PLACES.laLune },
      { date: "1792-09-30", at: PLACES.laLune },
      { date: "1792-10-01", at: [4.84, 49.12] },
    ],
  },
  {
    id: "dumouriez",
    side: "france",
    name: { en: "Army of the North (Dumouriez)", ja: "北方軍（デュムリエ）" },
    stops: [
      { date: "1792-08-28", at: PLACES.sedan },
      { date: "1792-09-01", at: PLACES.mouzon },
      { date: "1792-09-03", at: PLACES.grandpre },
      { date: "1792-09-14", at: PLACES.grandpre },
      { date: "1792-09-17", at: PLACES.sainteMenehould },
      { date: "1792-10-01", at: PLACES.sainteMenehould },
    ],
  },
  {
    id: "kellermann",
    side: "france",
    name: { en: "Army of the Centre (Kellermann)", ja: "中央軍（ケレルマン）" },
    stops: [
      { date: "1792-09-04", at: PLACES.metz },
      { date: "1792-09-14", at: PLACES.vitry },
      { date: "1792-09-18", at: PLACES.dampierre },
      { date: "1792-09-19", at: [4.8, 49.06] },
      { date: "1792-09-20", at: PLACES.valmy },
      { date: "1792-10-01", at: PLACES.valmy },
    ],
  },
];

const lerp = (a: LonLat, b: LonLat, f: number): LonLat => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];

/**
 * Where an army is on `day` (a day number), and the line it has marched so far. Null before its
 * first stop, when it has not yet entered the map. After its last stop it stays there.
 */
export function armyOn(army: Army, day: number): { at: LonLat; trail: LonLat[] } | null {
  const days = army.stops.map((s) => dayNumber(s.date));
  if (day < days[0]!) return null;
  const trail: LonLat[] = [];
  for (let i = 0; i < army.stops.length; i++) {
    const stop = army.stops[i]!;
    if (days[i]! > day) {
      const prev = army.stops[i - 1]!;
      const at = lerp(prev.at, stop.at, (day - days[i - 1]!) / (days[i]! - days[i - 1]!));
      return { at, trail: [...trail, at] };
    }
    trail.push(stop.at);
  }
  return { at: trail.at(-1)!, trail };
}

/** Distance along the earth's surface, in kilometres. */
export function kmBetween(a: LonLat, b: LonLat): number {
  const rad = Math.PI / 180;
  const [dLat, dLon] = [(b[1] - a[1]) * rad, (b[0] - a[0]) * rad];
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[1] * rad) * Math.cos(b[1] * rad) * Math.sin(dLon / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

/** The index of the last event on or before `day`, or -1 before the first. `events` must be in date order. */
export function latestEvent(events: readonly { date: IsoDate }[], day: number): number {
  let found = -1;
  events.forEach((e, i) => {
    if (dayNumber(e.date) <= day) found = i;
  });
  return found;
}

/** What happened on the frontier and in Paris, in date order. */
export const CAMPAIGN_EVENTS: readonly AtlasEvent[] = [
  {
    id: "manifesto",
    date: "1792-07-25",
    at: PLACES.koblenz,
    place: { en: "Koblenz", ja: "コブレンツ" },
    title: { en: "The Brunswick Manifesto", ja: "ブラウンシュヴァイク宣言" },
    what: {
      en: "At Koblenz, the Duke of Brunswick signed a manifesto to the people of Paris. Five days later his army left its camp near the city and marched toward France.",
      ja: "ブラウンシュヴァイク公は、コブレンツでパリの人々にあてた宣言に署名しました。5日後、彼の軍は町の近くの陣地を出て、フランスへ向かいました。",
    },
    why: {
      en: "Koblenz was the émigrés' capital, and they helped write the text. It promised Paris military execution if the royal family were harmed, which made the king look like the invaders' ally.",
      ja: "コブレンツは亡命貴族の拠点で、宣言の文には彼らも手を加えました。国王一家に危害が加えられればパリを軍事的に罰すると脅していたので、国王は侵略者の仲間のように見えました。",
    },
  },
  {
    id: "tuileries",
    date: "1792-08-10",
    at: PLACES.paris,
    place: { en: "Paris", ja: "パリ" },
    title: { en: "Paris overthrows the king", ja: "パリが国王をたおす" },
    what: {
      en: "Armed Parisians and volunteers from the provinces stormed the Tuileries palace. The Assembly suspended Louis XVI.",
      ja: "武装したパリの人々と地方から来た義勇兵がテュイルリー宮殿を襲撃しました。議会はルイ16世の王権を停止しました。",
    },
    why: {
      en: "The manifesto had reached Paris, and the Prussian army was on the march. Many Parisians believed the king was on the enemy's side.",
      ja: "宣言はすでにパリに届き、プロイセン軍は進軍中でした。パリの人々の多くは、国王は敵の味方だと信じていました。",
    },
  },
  {
    id: "lafayette",
    date: "1792-08-19",
    at: PLACES.rochefort,
    place: { en: "Rochefort, Austrian Netherlands", ja: "ロシュフォール（オーストリア領ネーデルラント）" },
    title: { en: "Lafayette flees, and the Prussians cross the frontier", ja: "ラファイエットが逃れ、プロイセン軍が国境を越える" },
    what: {
      en: "Lafayette, who commanded the army at Sedan, rode across the frontier with his staff. The Austrians arrested him near Rochefort and held him for five years. The same day, the Prussian army crossed into France near Rédange.",
      ja: "セダンの軍を率いていたラファイエットは、幕僚とともに国境を越えました。オーストリア軍はロシュフォールの近くで彼を捕らえ、5年間閉じこめました。同じ日、プロイセン軍がレダンジュの近くでフランスに入りました。",
    },
    why: {
      en: "He had tried to turn his army against the new government in Paris. When his soldiers would not follow him, he faced arrest at home.",
      ja: "彼は自分の軍をパリの新しい政府に向けようとしましたが、兵士はついてきませんでした。国内にとどまれば逮捕されるところでした。",
    },
  },
  {
    id: "longwy",
    date: "1792-08-23",
    at: PLACES.longwy,
    place: { en: "Longwy", ja: "ロンウィ" },
    title: { en: "Longwy surrenders", ja: "ロンウィが降伏する" },
    what: {
      en: "The frontier fortress gave up after a short bombardment.",
      ja: "国境の要塞は、短い砲撃のあとに降伏しました。",
    },
    why: {
      en: "Longwy guarded the road from Luxembourg into France. Its quick fall made people in Paris suspect treason.",
      ja: "ロンウィは、ルクセンブルクからフランスへ入る道を守っていました。あまりに早く落ちたので、パリの人々は裏切りを疑いました。",
    },
  },
  {
    id: "verdun",
    date: "1792-09-02",
    at: PLACES.verdun,
    place: { en: "Verdun", ja: "ヴェルダン" },
    title: { en: "Verdun surrenders", ja: "ヴェルダンが降伏する" },
    what: {
      en: "In the night its commander, Beaurepaire, was found shot dead. Most historians think he killed himself rather than give up, but some have doubted it. In the morning the town surrendered.",
      ja: "夜のうちに、司令官のボールペールが撃たれて死んでいるのが見つかりました。降伏するよりも自殺を選んだと考える歴史家が多いのですが、疑う人もいます。朝になって、町は降伏しました。",
    },
    why: {
      en: "Verdun was the last fortress on the road to Paris. Past it, only the forest of the Argonne stood between the Prussians and the capital.",
      ja: "ヴェルダンはパリへの道にある最後の要塞でした。その先でプロイセン軍と首都のあいだにあるのは、アルゴンヌの森だけでした。",
    },
  },
  {
    id: "massacres",
    date: "1792-09-02",
    at: PLACES.paris,
    place: { en: "Paris", ja: "パリ" },
    title: { en: "The September Massacres begin", ja: "九月虐殺が始まる" },
    what: {
      en: "Crowds broke into the Paris prisons. Between 2 and 6 September, after mock trials, they killed between 1,100 and 1,400 prisoners, about half of those held.",
      ja: "群衆がパリの牢獄に押し入りました。9月2日から6日までに、形だけの裁判のあと1100人から1400人ほどの囚人を殺しました。これは囚人のおよそ半分にあたります。",
    },
    why: {
      en: "Paris heard that Verdun was besieged and close to falling, and the Commune called men to arms. As volunteers left for the front, Parisians feared that the prisoners would break out behind them and join the enemy.",
      ja: "パリには、ヴェルダンが包囲されて落ちかけているという知らせが届き、コミューンは人々に武器を取るようよびかけました。義勇兵が前線へ出ていくなか、パリの人々は、そのすきに囚人が脱獄して敵に加わるのではないかと恐れました。",
    },
  },
  {
    id: "argonne",
    date: "1792-09-13",
    at: PLACES.croixAuxBois,
    place: { en: "La Croix-aux-Bois pass", ja: "クロワ＝オ＝ボワの峠" },
    title: { en: "The Argonne line breaks", ja: "アルゴンヌの防衛線が破られる" },
    what: {
      en: "On the night of 12 to 13 September Austrian troops took a lightly guarded pass through the forest. A French counter-attack failed, and Dumouriez left Grandpré and fell back south to Sainte-Menehould.",
      ja: "9月12日から13日にかけての夜、オーストリア軍が守りの手薄な森の峠を奪いました。フランス軍の反撃は失敗し、デュムリエはグランプレを離れて南のサント＝ムヌーまで下がりました。",
    },
    why: {
      en: "The Argonne was a ridge of thick woods that an army with heavy guns could cross only by a few roads. Dumouriez had tried to hold all of them with too few men.",
      ja: "アルゴンヌは深い森におおわれた丘で、重い大砲を持つ軍が通れる道はわずかしかありませんでした。デュムリエは、足りない兵でそのすべてを守ろうとしていたのです。",
    },
  },
  {
    id: "valmy",
    date: "1792-09-20",
    at: PLACES.valmy,
    place: { en: "Valmy", ja: "ヴァルミー" },
    title: { en: "The cannonade of Valmy", ja: "ヴァルミーの砲撃戦" },
    what: {
      en: "About 36,000 men under Kellermann held the hill by the windmill of Valmy through a long artillery duel against about 34,000 Prussians. The Prussian infantry began to advance, then stopped. About 300 French and 200 Prussians were killed or wounded.",
      ja: "ケレルマンの率いる約3万6000人は、約3万4000人のプロイセン軍と長い砲撃戦をくりひろげ、そのあいだヴァルミーの風車のある丘を守りぬきました。プロイセンの歩兵はいったん前進を始めましたが、途中で止まりました。死傷者はフランス軍が約300人、プロイセン軍が約200人でした。",
    },
    why: {
      en: "By then the Prussians had come round the forest and stood between the French and Paris. Brunswick's men were sick and short of food, and he would not risk his army against a line that held.",
      ja: "このときプロイセン軍は森を回りこみ、フランス軍とパリのあいだにいました。ブラウンシュヴァイク公の兵は病気と食料不足に苦しんでいて、公は持ちこたえる敵の戦列に軍をぶつける危険をおかしませんでした。",
    },
  },
  {
    id: "republic",
    date: "1792-09-21",
    at: PLACES.paris,
    place: { en: "Paris", ja: "パリ" },
    title: { en: "The monarchy is abolished", ja: "王政が廃止される" },
    what: {
      en: "The new National Convention gathered for the first time on 20 September. The next day it abolished the monarchy, and from 22 September it dated its acts from Year I of the Republic.",
      ja: "新しい国民公会は9月20日に初めて集まりました。翌日に王政を廃止し、9月22日からは文書の日付を「共和国第1年」と記しました。",
    },
    why: {
      en: "The king had been a prisoner since August. Voters had elected the Convention to decide what would replace him.",
      ja: "国王は8月から囚われの身でした。国民公会は、国王に代わるものを決めるために選ばれていました。",
    },
  },
  {
    id: "retreat",
    date: "1792-09-30",
    at: PLACES.laLune,
    place: { en: "La Lune", ja: "ラ・リュヌ" },
    title: { en: "The Prussians turn back", ja: "プロイセン軍が引き返す" },
    what: {
      en: "After ten days of talks and rain, Brunswick's army left its camp and began the retreat to the frontier. The French retook Verdun on 14 October and Longwy on 22 October.",
      ja: "10日間の交渉と雨のあと、ブラウンシュヴァイク公の軍は陣地を出て、国境へ向けて退却を始めました。フランス軍は10月14日にヴェルダンを、10月22日にロンウィを取りもどしました。",
    },
    why: {
      en: "Dysentery was spreading through the camp, supplies were not coming through, and the road to Paris was no longer open.",
      ja: "陣地では赤痢が広がり、補給は届かず、パリへの道はもう開いていませんでした。",
    },
  },
];
