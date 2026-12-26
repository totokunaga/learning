import type { AtlasEvent } from "../../../components/EventAtlas";
import { PARIS_PLACES } from "../../../geo/paris";
import type { LonLat } from "../../../geo/project";

const MENUS_PLAISIRS: LonLat = [2.1318, 48.8008];
const TENNIS_COURT: LonLat = [2.126, 48.8017];
const PALACE = PARIS_PLACES.versailles.at;
const PLACE_LOUIS_XV = PARIS_PLACES.placeDeLaRevolution.at;
const P = PARIS_PLACES;

const menus = { en: "Menus-Plaisirs hall", ja: "ムニュ・プレジールの広間" };

/** May to October 1789, from the opening of the Estates-General to the royal family's move to Paris. */
export const SUMMER_1789: readonly AtlasEvent[] = [
  {
    id: "opening",
    date: "1789-05-05",
    at: MENUS_PLAISIRS,
    place: menus,
    title: { en: "The Estates-General opens", ja: "全国三部会が開かれる" },
    what: {
      en: "The three orders meet together for the opening, then the Third Estate refuses to check its members' credentials apart from the others.",
      ja: "3つの身分は開会式にはそろって出ますが、そのあと第三身分は、議員の資格をほかの身分と別々に確かめることを拒みます。",
    },
    why: {
      en: "Checking credentials separately would set the rule that each order met and voted on its own.",
      ja: "資格を別々に確かめれば、身分ごとに集まって投票するというやり方が決まってしまうからです。",
    },
  },
  {
    id: "national-assembly",
    date: "1789-06-17",
    at: MENUS_PLAISIRS,
    place: menus,
    title: { en: "\"National Assembly\"", ja: "「国民議会」" },
    what: {
      en: "By 491 votes to 89, the Third Estate and a few priests who had joined it declare themselves the National Assembly.",
      ja: "第三身分と、そこに加わった少数の司祭が、491票対89票で、自分たちを国民議会と宣言します。",
    },
    why: {
      en: "Following Sieyès, they claimed that deputies elected by almost the whole nation could speak for all of it.",
      ja: "シエイエスにならい、国民のほとんどに選ばれた議員なら国民全体を代表できると主張したのです。",
    },
  },
  {
    id: "oath",
    date: "1789-06-20",
    at: TENNIS_COURT,
    place: { en: "Tennis court", ja: "球戯場" },
    title: { en: "The Tennis Court Oath", ja: "球戯場の誓い" },
    what: {
      en: "Locked out of their hall, the deputies crowd into an indoor tennis court nearby and swear never to separate until France has a constitution.",
      ja: "議場から閉め出された議員たちは、近くの屋内球戯場におしかけ、フランスに憲法ができるまでけっして解散しないと誓います。",
    },
    why: {
      en: "The hall had been closed to prepare a royal session, and the deputies feared the king meant to dissolve them.",
      ja: "国王の親臨会議の準備のために議場が閉められ、議員たちは、国王が議会を解散させるつもりだと恐れたのです。",
    },
  },
  {
    id: "royal-session",
    date: "1789-06-23",
    at: MENUS_PLAISIRS,
    place: menus,
    title: { en: "The royal session", ja: "国王の親臨会議" },
    what: {
      en: "Louis XVI orders the three orders to meet separately and leaves. The Third Estate stays in its seats, and Mirabeau tells the king's master of ceremonies that only bayonets will move them.",
      ja: "ルイ16世は身分ごとに分かれて会議を開くよう命じて退出します。第三身分は席を立たず、ミラボーは国王の式部官に、自分たちを動かせるのは銃剣だけだと言いはなちます。",
    },
    why: {
      en: "The king offered some reforms, but he would not accept an assembly of the whole nation that he did not control.",
      ja: "国王はいくつかの改革を示しましたが、自分の思いどおりにならない国民全体の議会は認めようとしなかったのです。",
    },
  },
  {
    id: "union",
    date: "1789-06-27",
    at: PALACE,
    place: { en: "Palace of Versailles", ja: "ヴェルサイユ宮殿" },
    title: { en: "The king gives way", ja: "国王が折れる" },
    what: {
      en: "Louis XVI tells the remaining clergy and nobles to join the Assembly. On 9 July it calls itself the National Constituent Assembly.",
      ja: "ルイ16世は、残っている聖職者と貴族に議会へ加わるよう命じます。7月9日、議会は憲法制定国民議会と名のります。",
    },
    why: {
      en: "A majority of the clergy and some nobles had already crossed over, and crowds were gathering in Versailles and Paris.",
      ja: "聖職者の過半数と一部の貴族はすでに合流していて、ヴェルサイユとパリには群衆が集まりはじめていました。",
    },
  },
  {
    id: "necker",
    date: "1789-07-11",
    at: PALACE,
    place: { en: "Palace of Versailles", ja: "ヴェルサイユ宮殿" },
    title: { en: "Necker is dismissed", ja: "ネッケルが解任される" },
    what: {
      en: "The king dismisses Necker and tells him to leave France. About 25,000 troops are now around Paris and Versailles.",
      ja: "国王はネッケルを解任し、フランスを出るよう命じます。パリとヴェルサイユのまわりには、すでに約2万5000人の兵士が集まっていました。",
    },
    why: {
      en: "Many in Paris read the troops and the dismissal together as the start of a move to crush the Assembly by force.",
      ja: "パリの多くの人は、兵士の集結と解任を、力で議会をつぶす動きの始まりだと受けとりました。",
    },
  },
  {
    id: "palais-royal",
    date: "1789-07-12",
    at: P.palaisRoyal.at,
    place: P.palaisRoyal.name,
    title: { en: "\"To arms!\"", ja: "「武器をとれ！」" },
    what: {
      en: "At about noon the journalist Camille Desmoulins stands on a chair outside the Café de Foy in the Palais-Royal and calls the crowd to arms.",
      ja: "正午ごろ、ジャーナリストのカミーユ・デムーランがパレ・ロワイヤルのカフェ・ド・フォワの前でいすに上り、群衆に武器をとれと呼びかけます。",
    },
    why: {
      en: "The Palais-Royal belonged to the king's cousin, the Duke of Orléans, and the police could not freely enter it, so it had become Paris's open-air debating hall.",
      ja: "パレ・ロワイヤルは国王のいとこのオルレアン公のもので、警察も自由には入れませんでした。そのため、パリの青空の討論場になっていたのです。",
    },
  },
  {
    id: "lambesc",
    date: "1789-07-12",
    at: PLACE_LOUIS_XV,
    place: { en: "Place Louis XV", ja: "ルイ15世広場" },
    title: { en: "The cavalry charge", ja: "騎兵の突撃" },
    what: {
      en: "That evening the German cavalry of the Prince de Lambesc charges a crowd near the Tuileries gardens. Over the next days crowds burn about 40 of the 54 customs posts in the city wall.",
      ja: "その夜、ランベスク公のドイツ人騎兵連隊が、テュイルリー庭園の近くで群衆に突撃します。続く数日のうちに、群衆は市の壁にある54の税関のうち約40を焼きます。",
    },
    why: {
      en: "The customs posts taxed the food and wine that came into Paris, so burning them was also a protest against dear bread.",
      ja: "税関はパリに入る食料やワインに税をかけていたので、焼き打ちは高いパンへの抗議でもありました。",
    },
  },
  {
    id: "militia",
    date: "1789-07-13",
    at: P.hotelDeVille.at,
    place: P.hotelDeVille.name,
    title: { en: "Paris raises a militia", ja: "パリが民兵を組織する" },
    what: {
      en: "The electors who had chosen Paris's deputies take charge at the Hôtel de Ville and approve a citizen militia of 48,000 men. Now it needs guns.",
      ja: "パリの議員を選んだ選挙人たちが市庁舎で指揮をとり、4万8000人の市民の民兵をつくると決めます。足りないのは銃でした。",
    },
    why: {
      en: "The electors wanted to defend the city against the troops and also to stop the looting that had begun.",
      ja: "選挙人たちは、兵士から町を守るとともに、始まっていた略奪を止めたいと考えていました。",
    },
  },
  {
    id: "invalides",
    date: "1789-07-14",
    at: P.invalides.at,
    place: P.invalides.name,
    title: { en: "Muskets from the Invalides", ja: "廃兵院の銃" },
    what: {
      en: "At about 10 in the morning a crowd takes around 30,000 muskets from the Invalides, the veterans' hospital. There is little powder to go with them.",
      ja: "朝10時ごろ、群衆が退役軍人の施設である廃兵院から約3万丁の銃を奪います。しかし火薬はほとんどありませんでした。",
    },
    why: {
      en: "The powder had been moved to the Bastille shortly before, so the crowd went there next.",
      ja: "火薬はその少し前にバスティーユへ移されていたので、群衆は次にそこへ向かいました。",
    },
  },
  {
    id: "bastille",
    date: "1789-07-14",
    at: P.bastille.at,
    place: P.bastille.name,
    title: { en: "The fall of the Bastille", ja: "バスティーユの陥落" },
    what: {
      en: "After fighting from about 1:30 in the afternoon, joined by French Guards with cannon, the crowd takes the fortress at about 5:30. About a hundred attackers are dead, and the governor, de Launay, is killed.",
      ja: "午後1時30分ごろから戦いが続き、大砲をもったフランス衛兵も加わって、群衆は5時30分ごろ要塞を落とします。攻めた側の死者は約100人で、司令官ド・ローネーは殺されました。",
    },
    why: {
      en: "The crowd came for powder. Only seven prisoners were inside, but the fortress stood for the king's power to jail people without trial.",
      ja: "群衆は火薬を求めて来たのです。中の囚人は7人だけでしたが、この要塞は、裁判なしで人を牢に入れる国王の力の象徴でした。",
    },
  },
  {
    id: "cockade",
    date: "1789-07-17",
    at: P.hotelDeVille.at,
    place: P.hotelDeVille.name,
    title: { en: "The king comes to Paris", ja: "国王がパリに来る" },
    what: {
      en: "Louis XVI comes to the Hôtel de Ville, where Bailly is now mayor and Lafayette commands the new National Guard, and puts the revolutionary cockade on his hat.",
      ja: "ルイ16世はパリ市庁舎を訪れます。バイイがすでに市長に、ラファイエットが新しい国民衛兵の司令官になっていました。国王は帽子に革命の花形帽章をつけます。",
    },
    why: {
      en: "He had pulled his troops out and recalled Necker. By coming, he accepted what Paris had done.",
      ja: "国王は兵士を引きあげさせ、ネッケルを呼びもどしていました。パリを訪れたことで、パリのしたことを認めたのです。",
    },
  },
  {
    id: "august-4",
    date: "1789-08-04",
    at: MENUS_PLAISIRS,
    place: menus,
    title: { en: "The night of 4 August", ja: "8月4日の夜" },
    what: {
      en: "From 7 in the evening to 2 in the morning, deputies give up the privileges of nobles, clergy, provinces, and towns, one after another.",
      ja: "夜7時から翌朝2時まで、議員たちは貴族、聖職者、州、都市の特権を次々に放棄します。",
    },
    why: {
      en: "Reports of château burnings were reaching Versailles every day, and the deputies wanted to calm the countryside.",
      ja: "城の焼き打ちの知らせが毎日ヴェルサイユに届いていて、議員たちは農村をしずめたいと考えたのです。",
    },
  },
  {
    id: "declaration",
    date: "1789-08-26",
    at: MENUS_PLAISIRS,
    place: menus,
    title: { en: "The Declaration of Rights", ja: "人権宣言" },
    what: {
      en: "After a week of debate, article by article, the Assembly adopts the Declaration of the Rights of Man and of the Citizen, 17 articles in all.",
      ja: "1条ずつ1週間議論したのち、議会は全17条の「人間と市民の権利の宣言」を採択します。",
    },
    why: {
      en: "The deputies wanted to state the principles first, so that the constitution they were writing could be judged against them.",
      ja: "議員たちは、これから書く憲法をはかる物さしとして、まず原則を示しておきたいと考えたのです。",
    },
  },
  {
    id: "march",
    date: "1789-10-05",
    at: P.hotelDeVille.at,
    place: P.hotelDeVille.name,
    title: { en: "The march on Versailles", ja: "ヴェルサイユ行進" },
    what: {
      en: "Thousands of Paris women gather at the Hôtel de Ville and walk about 20 km to Versailles. The National Guard follows in the afternoon.",
      ja: "何千人ものパリの女性が市庁舎に集まり、約20km歩いてヴェルサイユへ向かいます。午後には国民衛兵が後を追います。",
    },
    why: {
      en: "Bread was scarce, and news spread that officers at a banquet in Versailles had trampled the revolutionary cockade.",
      ja: "パンが足りず、さらにヴェルサイユの宴会で将校たちが革命の花形帽章を踏みつけたという知らせが広まっていました。",
    },
  },
  {
    id: "tuileries",
    date: "1789-10-06",
    at: P.tuileries.at,
    place: P.tuileries.name,
    title: { en: "The king moves to Paris", ja: "国王がパリに移る" },
    what: {
      en: "At dawn the crowd breaks into the palace and kills two royal guards. That afternoon the royal family is taken to Paris and reaches the Tuileries at about 10 at night.",
      ja: "夜明け、群衆は宮殿に押し入り、国王の護衛2人を殺します。その日の午後、国王一家はパリへ連れて行かれ、夜10時ごろテュイルリー宮殿に着きます。",
    },
    why: {
      en: "The crowd wanted the king where Paris could watch him. The Assembly followed and from November sat in the Salle du Manège, next to the palace.",
      ja: "群衆は、国王をパリの目の届くところに置きたかったのです。議会もあとを追い、11月からは宮殿のとなりの調馬場（マネージュ）で開かれました。",
    },
  },
];
