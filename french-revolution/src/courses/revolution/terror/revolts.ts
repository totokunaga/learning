import type { Bi } from "../../../i18n";
import { dayNumber, type IsoDate } from "../../../geo/dates";
import type { LonLat } from "../../../geo/project";

/** Who held the ground against the Convention. */
export type Front = "federalist" | "vendee" | "foreign";

/**
 * A stretch of France that the Convention did not control for a time. `depts` are today's
 * department codes, so a tinted department means fighting or rebel rule in part of it, not all.
 */
export type Revolt = {
  id: string;
  front: Front;
  name: Bi;
  at: LonLat;
  depts: readonly string[];
  from: IsoDate;
  /** The day the Convention's forces took it back. */
  to: IsoDate;
  what: Bi;
};

/** The months the stage covers, from the purge of the Girondins to the fall of Robespierre. */
export const SPAN = { from: "1793-06-02", to: "1794-07-28" } as const satisfies Record<string, IsoDate>;

export const REVOLTS: readonly Revolt[] = [
  {
    id: "vendee",
    front: "vendee",
    name: { en: "The Vendée", ja: "ヴァンデ" },
    at: [-1.05, 46.75],
    depts: ["85", "49", "44", "79"],
    from: "1793-03-11",
    to: "1794-07-28",
    what: {
      en: "The Catholic and Royal Army held the countryside south of the Loire. Its main army was destroyed in December 1793, but republican columns burned villages into 1794 and the fighting went on.",
      ja: "カトリック王党軍がロワール川の南の農村をおさえていました。主力は1793年12月に壊滅しましたが、共和国軍の部隊は1794年も村を焼きつづけ、戦いは終わりませんでした。",
    },
  },
  {
    id: "caen",
    front: "federalist",
    name: { en: "Caen and Normandy", ja: "カーンとノルマンディー" },
    at: [-0.3707, 49.1829],
    depts: ["14", "27"],
    from: "1793-06-09",
    to: "1793-08-02",
    what: {
      en: "Girondin deputies who escaped arrest gathered at Caen and raised a small army. It broke up after a skirmish near Pacy-sur-Eure on 13 July, and republican troops entered Caen on 2 August.",
      ja: "逮捕をのがれたジロンド派の議員がカーンに集まり、小さな軍をつくりました。この軍は7月13日、パシー＝シュル＝ウールの近くで小競り合いをしたあと散りぢりになり、8月2日には共和国軍がカーンに入りました。",
    },
  },
  {
    id: "bordeaux",
    front: "federalist",
    name: { en: "Bordeaux", ja: "ボルドー" },
    at: [-0.5792, 44.8378],
    depts: ["33"],
    from: "1793-06-09",
    to: "1793-10-16",
    what: {
      en: "The home of the Girondin leaders refused to obey the purged Convention. Its revolt faded over the summer, and the Convention's envoys entered the city without a fight on 16 October.",
      ja: "ジロンド派の指導者たちの地元ボルドーは、追放のあとの国民公会にしたがうことを拒みました。反乱は夏のあいだに弱まり、10月16日、国民公会の派遣議員が戦わずに町へ入りました。",
    },
  },
  {
    id: "lyon",
    front: "federalist",
    name: { en: "Lyon", ja: "リヨン" },
    at: [4.8357, 45.764],
    depts: ["69", "42"],
    from: "1793-05-29",
    to: "1793-10-09",
    what: {
      en: "France's second city executed the Jacobin leader Chalier in July and held out through a siege from 9 August to 9 October. Three days after it fell, the Convention decreed that Lyon would be destroyed and its name erased.",
      ja: "フランス第2の都市リヨンは、7月にジャコバン派の指導者シャリエを処刑し、8月9日から10月9日まで包囲に耐えました。陥落の3日後、国民公会はリヨンを破壊し、その名前を消すと決めました。",
    },
  },
  {
    id: "marseille",
    front: "federalist",
    name: { en: "Marseille", ja: "マルセイユ" },
    at: [5.3698, 43.2965],
    depts: ["13"],
    from: "1793-06-02",
    to: "1793-08-25",
    what: {
      en: "The port's sections had closed the Jacobin club and sent an army north. Republican troops retook the city in August.",
      ja: "マルセイユのセクションはジャコバン・クラブを閉じ、北へ軍を送りました。共和国軍は8月にマルセイユを取りもどしました。",
    },
  },
  {
    id: "toulon",
    front: "federalist",
    name: { en: "Toulon", ja: "トゥーロン" },
    at: [5.928, 43.1242],
    depts: ["83"],
    from: "1793-07-12",
    to: "1793-08-28",
    what: {
      en: "The naval port's rebels feared what had happened to Marseille. On 28 August they opened the harbour and the fleet to the British.",
      ja: "軍港トゥーロンの反乱者は、マルセイユと同じ目にあうことを恐れました。8月28日、彼らは港と艦隊をイギリス軍に明けわたしました。",
    },
  },
  {
    id: "toulon-british",
    front: "foreign",
    name: { en: "Toulon, held by the British", ja: "イギリス軍が占領したトゥーロン" },
    at: [5.928, 43.1242],
    depts: ["83"],
    from: "1793-08-28",
    to: "1793-12-19",
    what: {
      en: "An allied force, mostly British and Spanish, held the port until republican guns, placed by a young artillery officer named Bonaparte, made the harbour impossible to hold.",
      ja: "おもにイギリス軍とスペイン軍からなる連合軍が港を守っていましたが、ボナパルトという若い砲兵将校が配置した共和国軍の大砲によって、港を守りきれなくなりました。",
    },
  },
  {
    id: "north",
    front: "foreign",
    name: { en: "The northern frontier", ja: "北の国境" },
    at: [3.5232, 50.358],
    depts: ["59"],
    from: "1793-07-10",
    to: "1794-07-28",
    what: {
      en: "Austrian and British armies took the fortresses of Condé and Valenciennes in July 1793. The French held them off at Hondschoote and Wattignies that autumn, and won at Fleurus in June 1794.",
      ja: "オーストリア軍とイギリス軍は、1793年7月にコンデとヴァランシエンヌの要塞を落としました。フランス軍はその秋にオンドスコートとワティニーで押しかえし、1794年6月にはフルーリュスで勝ちました。",
    },
  },
  {
    id: "alsace",
    front: "foreign",
    name: { en: "Northern Alsace", ja: "アルザス北部" },
    at: [7.9447, 49.0377],
    depts: ["67"],
    from: "1793-10-13",
    to: "1793-12-28",
    what: {
      en: "The Austrians broke the French lines at Wissembourg and advanced toward Strasbourg, until Hoche and Pichegru pushed them back across the Rhine.",
      ja: "オーストリア軍はヴィサンブールでフランス軍の防衛線を破り、ストラスブールへせまりましたが、オッシュとピシュグリュがライン川の向こうへ押しかえしました。",
    },
  },
  {
    id: "roussillon",
    front: "foreign",
    name: { en: "Roussillon", ja: "ルシヨン" },
    at: [2.8954, 42.6887],
    depts: ["66"],
    from: "1793-04-17",
    to: "1794-05-01",
    what: {
      en: "A Spanish army crossed the Pyrenees and held part of the department until the French victory at Le Boulou in May 1794.",
      ja: "スペイン軍がピレネー山脈を越えて県の一部をおさえ、1794年5月にフランス軍がル・ブールーで勝つまで居すわりました。",
    },
  },
];

/** The revolts and occupations under way on a day number. */
export function activeOn(revolts: readonly Revolt[], day: number): Revolt[] {
  return revolts.filter((r) => dayNumber(r.from) <= day && day < dayNumber(r.to));
}

/** For each department code tinted on that day, the front it belongs to. */
export function frontsOn(revolts: readonly Revolt[], day: number): Map<string, Front> {
  const out = new Map<string, Front>();
  for (const r of activeOn(revolts, day)) for (const d of r.depts) out.set(d, r.front);
  return out;
}

/** The front that began most recently among those under way on a day number, or null if none is. */
export function newestOn(revolts: readonly Revolt[], day: number): Revolt | null {
  return [...activeOn(revolts, day)].sort((a, b) => dayNumber(b.from) - dayNumber(a.from))[0] ?? null;
}
