import type { AtlasEvent } from "../../../components/EventAtlas";

const PARIS = [2.3522, 48.8566] as const;
const PARIS_NAME = { en: "Paris", ja: "パリ" };

/** From the king's execution to the purge of the Girondins: blows from outside, and the answers Paris gave. */
export const SPRING_1793: readonly AtlasEvent[] = [
  {
    id: "execution",
    date: "1793-01-21",
    at: PARIS,
    place: PARIS_NAME,
    title: { en: "Louis XVI is executed", ja: "ルイ16世が処刑される" },
    what: {
      en: "The former king was guillotined on the Place de la Révolution before a silent crowd and thousands of National Guards.",
      ja: "元国王は革命広場で、だまって見守る群衆と何千人もの国民衛兵の前でギロチンにかけられました。",
    },
    why: {
      en: "The Convention had voted for death and then refused to delay it. Kings across Europe now saw the Republic as a regicide.",
      ja: "国民公会は死刑を可決し、その延期も退けていました。ヨーロッパの王たちにとって、共和国は国王殺しの国になりました。",
    },
  },
  {
    id: "britain",
    date: "1793-02-01",
    at: [1.85, 50.97],
    place: { en: "The Channel", ja: "英仏海峡" },
    title: { en: "War with Britain and the Dutch Republic", ja: "イギリス、オランダとの戦争" },
    what: {
      en: "The Convention declared war on Great Britain and the Dutch Republic. War with Spain followed in March.",
      ja: "国民公会はイギリスとオランダ共和国に宣戦しました。3月にはスペインとも戦争になりました。",
    },
    why: {
      en: "French armies had overrun Belgium in the autumn and opened the river Scheldt to shipping, which threatened the ports of the Dutch and the British.",
      ja: "フランス軍は前の年の秋にベルギーを占領し、スヘルデ川の航行を自由にしていました。これはオランダとイギリスの港をおびやかすものでした。",
    },
  },
  {
    id: "levy",
    date: "1793-02-24",
    at: PARIS,
    place: PARIS_NAME,
    title: { en: "A levy of 300,000 men", ja: "30万人の徴兵" },
    what: {
      en: "The Convention ordered each department to send a quota of unmarried men to the armies. If too few volunteered, the rest would be chosen locally.",
      ja: "国民公会は、各県が決められた数の未婚の男性を軍に送るよう命じました。志願者が足りなければ、残りは地元で選ばれることになっていました。",
    },
    why: {
      en: "Many volunteers of 1792 had gone home after their year of service, and the war now faced most of Europe.",
      ja: "1792年の義勇兵の多くは1年の任期を終えて家に帰っていました。しかも戦争の相手はヨーロッパのほとんどの国になっていました。",
    },
  },
  {
    id: "tribunal",
    date: "1793-03-10",
    at: PARIS,
    place: PARIS_NAME,
    title: { en: "The Revolutionary Tribunal", ja: "革命裁判所" },
    what: {
      en: "The Convention set up a special court in Paris to try enemies of the Revolution, with no appeal from its verdicts.",
      ja: "国民公会は、革命の敵を裁く特別な裁判所をパリに設けました。その判決に上訴はできませんでした。",
    },
    why: {
      en: "Danton argued that the state must be terrible so that the people would not have to be, a lesson drawn from the September Massacres.",
      ja: "ダントンは、民衆が恐ろしいことをしなくてすむよう、国家が恐ろしくなければならないと主張しました。九月虐殺から引き出された教訓でした。",
    },
  },
  {
    id: "vendee",
    date: "1793-03-11",
    at: [-1.8203, 46.9919],
    place: { en: "Machecoul, Vendée", ja: "マシュクール（ヴァンデ）" },
    title: { en: "The Vendée rises", ja: "ヴァンデの反乱" },
    what: {
      en: "Peasants in the west attacked the officials who came to draw lots for the levy. At Machecoul they killed about 160 republicans, by the count of the historian Jean-Clément Martin. Within weeks rebel bands held much of the countryside south of the Loire.",
      ja: "西部の農民は、徴兵のくじ引きに来た役人を襲いました。マシュクールでは、歴史家ジャン＝クレマン・マルタンの数えたところでは、約160人の共和派が殺されました。数週間のうちに、反乱軍はロワール川の南の農村の多くを支配しました。",
    },
    why: {
      en: "The levy came on top of years of anger at the new taxes, at town officials, and at the laws against priests who refused the oath to the constitution.",
      ja: "徴兵の前から、人々のあいだには何年も怒りが積もっていました。新しい税への怒り、町の役人への怒り、憲法への宣誓を拒んだ司祭を罰する法律への怒りです。",
    },
  },
  {
    id: "neerwinden",
    date: "1793-03-18",
    at: [5.0597, 50.7608],
    place: { en: "Neerwinden", ja: "ネールウィンデン" },
    title: { en: "Defeat at Neerwinden", ja: "ネールウィンデンでの敗北" },
    what: {
      en: "The Austrians defeated Dumouriez's army, and within weeks the French had lost Belgium.",
      ja: "オーストリア軍がデュムリエの軍を破り、数週間のうちにフランスはベルギーを失いました。",
    },
    why: {
      en: "The army was short of men and supplies, and many volunteers had left. Dumouriez blamed the Convention.",
      ja: "軍は兵も物資も足りず、多くの義勇兵が去っていました。デュムリエは国民公会のせいだと責めました。",
    },
  },
  {
    id: "dumouriez",
    date: "1793-04-05",
    at: [3.4286, 50.4486],
    place: { en: "Saint-Amand, near the Belgian frontier", ja: "サン＝タマン（ベルギー国境の近く）" },
    title: { en: "Dumouriez goes over to the enemy", ja: "デュムリエが敵側へ寝返る" },
    what: {
      en: "On 1 April the general handed the war minister and four deputies sent to arrest him to the Austrians. When his army would not march on Paris, he crossed the lines himself on 5 April. Some accounts give 4 April.",
      ja: "4月1日、将軍は自分を逮捕しに来た陸軍大臣と4人の議員をオーストリア軍に引きわたしました。軍がパリへ進むことを拒むと、4月5日には自ら敵の陣地へ逃れました。4月4日とする記録もあります。",
    },
    why: {
      en: "He wanted to restore the monarchy with his army behind him. He had been close to the Girondins, so his treason fell on them.",
      ja: "彼は自分の軍の力で王政をもどそうとしていました。ジロンド派と近かったので、その裏切りの責任はジロンド派に向けられました。",
    },
  },
  {
    id: "committee",
    date: "1793-04-06",
    at: PARIS,
    place: PARIS_NAME,
    title: { en: "The Committee of Public Safety", ja: "公安委員会" },
    what: {
      en: "The Convention created a committee of nine deputies with the power to oversee the ministers and act fast in an emergency.",
      ja: "国民公会は9人の議員からなる委員会をつくり、大臣たちを監督し、非常時にすばやく動く力をあたえました。",
    },
    why: {
      en: "Defeat, treason, and civil war in a single month convinced the deputies that a large assembly could not run a war.",
      ja: "敗北、裏切り、内戦が1か月のうちに重なり、議員たちは、大人数の議会では戦争を指揮できないと考えるようになりました。",
    },
  },
  {
    id: "lyon",
    date: "1793-05-29",
    at: [4.8357, 45.764],
    place: { en: "Lyon", ja: "リヨン" },
    title: { en: "Lyon overthrows its Jacobins", ja: "リヨンがジャコバン派をたおす" },
    what: {
      en: "After a day of street fighting, Lyon's moderate sections took over the city hall and arrested the Jacobin leaders.",
      ja: "1日の市街戦のあと、リヨンの穏健派のセクションが市庁舎をおさえ、ジャコバン派の指導者を逮捕しました。",
    },
    why: {
      en: "France's second city lived from its silk workshops, which the war had ruined. Its merchants feared the Paris radicals more than they feared the king's return.",
      ja: "フランス第2の都市リヨンは絹織物の工房で成りたっていましたが、戦争で大きな打撃を受けていました。商人たちは、国王がもどることよりもパリの急進派を恐れていました。",
    },
  },
  {
    id: "purge",
    date: "1793-06-02",
    at: PARIS,
    place: PARIS_NAME,
    title: { en: "The purge of the Girondins", ja: "ジロンド派の追放" },
    what: {
      en: "Armed National Guards surrounded the Convention with cannon. Most estimates put them in the tens of thousands. The deputies voted to arrest 29 Girondin deputies and two ministers.",
      ja: "武装した国民衛兵が、大砲とともに国民公会を取りかこみました。その数は、多くの推定では数万人にのぼります。議員たちはジロンド派の議員29人と大臣2人の逮捕を可決しました。",
    },
    why: {
      en: "The sans-culottes blamed the Girondins for the defeats and for high prices, and the Girondins had tried to break the power of the Paris Commune, the city government.",
      ja: "サン・キュロットは、敗北と物価高をジロンド派のせいにしていました。ジロンド派のほうも、パリの市政府であるパリ・コミューンの力をくじこうとしていました。",
    },
  },
];
