import type { Bi } from "../i18n";
import type { photos } from "../photos/manifest/people";

/** An id from the people photo manifest, so a person can only point at a portrait that exists. */
type PortraitId = (typeof photos)[number]["id"];

export type Person = {
  readonly name: Bi;
  readonly born: number;
  /** Sources disagree on the birth year, so it shows as "c. 1743". */
  readonly bornCirca?: true;
  readonly died: number;
  /** One line on what the person was in the Revolution. */
  readonly role: Bi;
  readonly photo: PortraitId;
  /**
   * Where the face sits in the portrait, in percent from the top left, and how far a card zooms in on it.
   * Leave it out for a head-and-shoulders portrait, which the card frames on its own.
   */
  readonly face?: { readonly x: number; readonly y: number; readonly zoom: number };
};

const people = {
  "louis-xvi": {
    name: { en: "Louis XVI", ja: "ルイ16世" },
    born: 1754,
    died: 1793,
    role: { en: "King of France, 1774–1792", ja: "フランス国王（在位1774〜1792年）" },
    photo: "portrait-louis-xvi",
  },
  "marie-antoinette": {
    name: { en: "Marie Antoinette", ja: "マリー・アントワネット" },
    born: 1755,
    died: 1793,
    role: { en: "Queen of France, wife of Louis XVI", ja: "フランス王妃、ルイ16世の妻" },
    photo: "portrait-marie-antoinette",
    face: { x: 50, y: 17, zoom: 2 },
  },
  "louis-xvii": {
    name: { en: "Louis XVII", ja: "ルイ17世" },
    born: 1785,
    died: 1795,
    role: { en: "Son of Louis XVI, died in prison in 1795", ja: "ルイ16世の息子。1795年に獄中で死去" },
    photo: "portrait-louis-xvii",
  },
  turgot: {
    name: { en: "Anne Robert Jacques Turgot", ja: "アンヌ・ロベール・ジャック・テュルゴー" },
    born: 1727,
    died: 1781,
    role: { en: "Controller-general of finances, 1774–1776", ja: "財務総監（1774〜1776年）" },
    photo: "portrait-turgot",
  },
  necker: {
    name: { en: "Jacques Necker", ja: "ジャック・ネッケル" },
    born: 1732,
    died: 1804,
    role: { en: "Finance minister, 1777–1781 and 1788–1790", ja: "財務長官（1777〜1781年、1788〜1790年）" },
    photo: "portrait-necker",
    face: { x: 50, y: 28, zoom: 1.5 },
  },
  calonne: {
    name: { en: "Charles Alexandre de Calonne", ja: "シャルル・アレクサンドル・ド・カロンヌ" },
    born: 1734,
    died: 1802,
    role: { en: "Controller-general of finances, 1783–1787", ja: "財務総監（1783〜1787年）" },
    photo: "portrait-calonne",
    face: { x: 40, y: 22, zoom: 2.2 },
  },
  brienne: {
    name: { en: "Loménie de Brienne", ja: "ロメニー・ド・ブリエンヌ" },
    born: 1727,
    died: 1794,
    role: { en: "Archbishop who led the king's government, 1787–1788", ja: "国王の政府を率いた大司教（1787〜1788年）" },
    photo: "portrait-brienne",
    face: { x: 50, y: 25, zoom: 2.4 },
  },
  sieyes: {
    name: { en: "Emmanuel-Joseph Sieyès", ja: "エマニュエル＝ジョゼフ・シエイエス" },
    born: 1748,
    died: 1836,
    role: { en: "Priest who wrote What Is the Third Estate? (1789)", ja: "『第三身分とは何か』（1789年）を書いた聖職者" },
    photo: "portrait-sieyes",
    face: { x: 45, y: 19, zoom: 1.8 },
  },
  mirabeau: {
    name: { en: "Count of Mirabeau", ja: "ミラボー伯爵" },
    born: 1749,
    died: 1791,
    role: { en: "Noble elected by the Third Estate in 1789, a famous speaker", ja: "1789年に第三身分から選ばれた貴族。名演説家" },
    photo: "portrait-mirabeau",
    face: { x: 42, y: 40, zoom: 1 },
  },
  lafayette: {
    name: { en: "Marquis de Lafayette", ja: "ラファイエット侯爵" },
    born: 1757,
    died: 1834,
    role: { en: "Commander of the Paris National Guard, 1789–1791", ja: "パリ国民衛兵の司令官（1789〜1791年）" },
    photo: "portrait-lafayette",
  },
  bailly: {
    name: { en: "Jean-Sylvain Bailly", ja: "ジャン＝シルヴァン・バイイ" },
    born: 1736,
    died: 1793,
    role: { en: "Presided at the Tennis Court Oath, mayor of Paris 1789–1791", ja: "球戯場の誓いの議長、パリ市長（1789〜1791年）" },
    photo: "portrait-bailly",
    face: { x: 52, y: 18, zoom: 1.4 },
  },
  "olympe-de-gouges": {
    name: { en: "Olympe de Gouges", ja: "オランプ・ド・グージュ" },
    born: 1748,
    died: 1793,
    role: {
      en: "Playwright who wrote the Declaration of the Rights of Woman (1791)",
      ja: "『女性および女性市民の権利宣言』（1791年）を書いた劇作家",
    },
    photo: "portrait-olympe-de-gouges",
  },
  robespierre: {
    name: { en: "Maximilien Robespierre", ja: "マクシミリアン・ロベスピエール" },
    born: 1758,
    died: 1794,
    role: { en: "Jacobin leader on the Committee of Public Safety, 1793–1794", ja: "ジャコバン派の指導者、公安委員会委員（1793〜1794年）" },
    photo: "portrait-robespierre",
  },
  danton: {
    name: { en: "Georges Danton", ja: "ジョルジュ・ダントン" },
    born: 1759,
    died: 1794,
    role: { en: "Cordeliers Club speaker, minister of justice in 1792", ja: "コルドリエ・クラブの弁士、1792年の法務大臣" },
    photo: "portrait-danton",
  },
  marat: {
    name: { en: "Jean-Paul Marat", ja: "ジャン＝ポール・マラ" },
    born: 1743,
    died: 1793,
    role: { en: "Journalist who published The Friend of the People", ja: "新聞『人民の友』を出したジャーナリスト" },
    photo: "portrait-marat",
  },
  corday: {
    name: { en: "Charlotte Corday", ja: "シャルロット・コルデー" },
    born: 1768,
    died: 1793,
    role: { en: "Killed Marat in July 1793", ja: "1793年7月にマラを殺害" },
    photo: "portrait-corday",
  },
  "saint-just": {
    name: { en: "Louis Antoine de Saint-Just", ja: "ルイ・アントワーヌ・ド・サン＝ジュスト" },
    born: 1767,
    died: 1794,
    role: { en: "Youngest deputy in the Convention, Committee of Public Safety", ja: "国民公会の最年少議員、公安委員会委員" },
    photo: "portrait-saint-just",
  },
  desmoulins: {
    name: { en: "Camille Desmoulins", ja: "カミーユ・デムーラン" },
    born: 1760,
    died: 1794,
    role: { en: "Journalist who called Parisians to arms on 12 July 1789", ja: "1789年7月12日にパリの人々へ武器を取るよう呼びかけたジャーナリスト" },
    photo: "portrait-desmoulins",
  },
  hebert: {
    name: { en: "Jacques-René Hébert", ja: "ジャック＝ルネ・エベール" },
    born: 1757,
    died: 1794,
    role: { en: "Editor of Le Père Duchesne, voice of the sans-culottes", ja: "新聞『デュシェーヌ親父』の編集者、サン・キュロットの代弁者" },
    photo: "portrait-hebert",
    face: { x: 56, y: 24, zoom: 2.2 },
  },
  brissot: {
    name: { en: "Jacques Pierre Brissot", ja: "ジャック・ピエール・ブリソ" },
    born: 1754,
    died: 1793,
    role: { en: "Girondin leader who pushed for war in 1792", ja: "1792年に開戦を主張したジロンド派の指導者" },
    photo: "portrait-brissot",
  },
  "madame-roland": {
    name: { en: "Madame Roland", ja: "ロラン夫人" },
    born: 1754,
    died: 1793,
    role: { en: "Writer whose salon gathered the Girondins", ja: "ジロンド派が集まるサロンを開いた文筆家" },
    photo: "portrait-madame-roland",
    face: { x: 58, y: 30, zoom: 1.3 },
  },
  condorcet: {
    name: { en: "Nicolas de Condorcet", ja: "ニコラ・ド・コンドルセ" },
    born: 1743,
    died: 1794,
    role: { en: "Mathematician and deputy for women's rights and against slavery", ja: "女性の権利を唱え、奴隷制に反対した数学者・議員" },
    photo: "portrait-condorcet",
  },
  couthon: {
    name: { en: "Georges Couthon", ja: "ジョルジュ・クートン" },
    born: 1755,
    died: 1794,
    role: { en: "Committee of Public Safety, ally of Robespierre", ja: "公安委員会委員、ロベスピエールの盟友" },
    photo: "portrait-couthon",
  },
  carnot: {
    name: { en: "Lazare Carnot", ja: "ラザール・カルノー" },
    born: 1753,
    died: 1823,
    role: { en: "Committee of Public Safety member who organized the armies", ja: "軍を組織した公安委員会委員" },
    photo: "portrait-carnot",
  },
  tallien: {
    name: { en: "Jean-Lambert Tallien", ja: "ジャン＝ランベール・タリアン" },
    born: 1767,
    died: 1820,
    role: { en: "Deputy who helped overthrow Robespierre in July 1794", ja: "1794年7月のロベスピエール打倒に加わった議員" },
    photo: "portrait-tallien",
    face: { x: 50, y: 30, zoom: 1.15 },
  },
  barras: {
    name: { en: "Paul Barras", ja: "ポール・バラス" },
    born: 1755,
    died: 1829,
    role: { en: "Leading member of the Directory, 1795–1799", ja: "総裁政府の中心人物（1795〜1799年）" },
    photo: "portrait-barras",
    face: { x: 50, y: 42, zoom: 1.5 },
  },
  babeuf: {
    name: { en: "Gracchus Babeuf", ja: "グラキュス・バブーフ" },
    born: 1760,
    died: 1797,
    role: { en: "Journalist who led the Conspiracy of the Equals in 1796", ja: "1796年の「平等派の陰謀」を率いたジャーナリスト" },
    photo: "portrait-babeuf",
    face: { x: 50, y: 38, zoom: 1.5 },
  },
  talleyrand: {
    name: { en: "Charles-Maurice de Talleyrand", ja: "シャルル＝モーリス・ド・タレーラン" },
    born: 1754,
    died: 1838,
    role: { en: "Bishop of Autun, later foreign minister", ja: "オータン司教、のちに外務大臣" },
    photo: "portrait-talleyrand",
  },
  fouche: {
    name: { en: "Joseph Fouché", ja: "ジョゼフ・フーシェ" },
    born: 1759,
    died: 1820,
    role: { en: "Deputy who voted for the king's death, later minister of police", ja: "国王の死刑に賛成した議員、のちに警察大臣" },
    photo: "portrait-fouche",
    face: { x: 50, y: 30, zoom: 1.4 },
  },
  napoleon: {
    name: { en: "Napoleon Bonaparte", ja: "ナポレオン・ボナパルト" },
    born: 1769,
    died: 1821,
    role: { en: "General, First Consul 1799–1804, Emperor from 1804", ja: "将軍。第一統領（1799〜1804年）を経て1804年に皇帝" },
    photo: "portrait-napoleon",
    face: { x: 45, y: 35, zoom: 1.2 },
  },
  "lucien-bonaparte": {
    name: { en: "Lucien Bonaparte", ja: "リュシアン・ボナパルト" },
    born: 1775,
    died: 1840,
    role: { en: "President of the Council of Five Hundred at 18 Brumaire", ja: "ブリュメール18日のクーデタのときの五百人会議長" },
    photo: "portrait-lucien-bonaparte",
    face: { x: 48, y: 13, zoom: 1.4 },
  },
  josephine: {
    name: { en: "Joséphine de Beauharnais", ja: "ジョゼフィーヌ・ド・ボアルネ" },
    born: 1763,
    died: 1814,
    role: { en: "Wife of Napoleon, Empress from 1804", ja: "ナポレオンの妻、1804年から皇后" },
    photo: "portrait-josephine",
    face: { x: 52, y: 17, zoom: 1.8 },
  },
  cambaceres: {
    name: { en: "Jean-Jacques-Régis de Cambacérès", ja: "ジャン＝ジャック＝レジス・ド・カンバセレス" },
    born: 1753,
    died: 1824,
    role: { en: "Second Consul 1799–1804, an author of the Civil Code", ja: "第二統領（1799〜1804年）、民法典の起草者の一人" },
    photo: "portrait-cambaceres",
    face: { x: 50, y: 30, zoom: 1.3 },
  },
  "pius-vii": {
    name: { en: "Pope Pius VII", ja: "教皇ピウス7世" },
    born: 1742,
    died: 1823,
    role: { en: "Pope who signed the Concordat of 1801", ja: "1801年の政教協約（コンコルダ）を結んだ教皇" },
    photo: "portrait-pius-vii",
    face: { x: 48, y: 22, zoom: 1.4 },
  },
  "toussaint-louverture": {
    name: { en: "Toussaint Louverture", ja: "トゥサン・ルーヴェルチュール" },
    born: 1743,
    bornCirca: true,
    died: 1803,
    role: { en: "Leader of the Haitian Revolution, governor of Saint-Domingue", ja: "ハイチ革命の指導者、サン＝ドマング総督" },
    photo: "portrait-toussaint-louverture",
  },
  dessalines: {
    name: { en: "Jean-Jacques Dessalines", ja: "ジャン＝ジャック・デサリーヌ" },
    born: 1758,
    died: 1806,
    role: { en: "General who declared Haiti independent in 1804", ja: "1804年にハイチの独立を宣言した将軍" },
    photo: "portrait-dessalines",
  },
  sonthonax: {
    name: { en: "Léger-Félicité Sonthonax", ja: "レジェ＝フェリシテ・ソントナ" },
    born: 1763,
    died: 1813,
    role: { en: "Commissioner who freed the slaves of northern Saint-Domingue in 1793", ja: "1793年にサン＝ドマング北部の奴隷を解放した弁務官" },
    photo: "portrait-sonthonax",
    face: { x: 55, y: 20, zoom: 1.4 },
  },
  belley: {
    name: { en: "Jean-Baptiste Belley", ja: "ジャン＝バティスト・ベレー" },
    born: 1746,
    bornCirca: true,
    died: 1805,
    role: { en: "Formerly enslaved, the first Black deputy to sit in the Convention", ja: "元奴隷で、国民公会で初めて議席についた黒人議員" },
    photo: "portrait-belley",
    face: { x: 47, y: 16, zoom: 1.7 },
  },
  gregoire: {
    name: { en: "Abbé Grégoire", ja: "グレゴワール神父" },
    born: 1750,
    died: 1831,
    role: { en: "Priest and deputy for equal rights for Jews and Black people", ja: "ユダヤ人と黒人の平等な権利を求めた聖職者・議員" },
    photo: "portrait-gregoire",
    face: { x: 42, y: 17, zoom: 2 },
  },
  brunswick: {
    name: { en: "Duke of Brunswick", ja: "ブラウンシュヴァイク公" },
    born: 1735,
    died: 1806,
    role: { en: "Commander of the allied armies that invaded France in 1792", ja: "1792年にフランスへ侵攻した同盟軍の司令官" },
    photo: "portrait-brunswick",
  },
  dumouriez: {
    name: { en: "Charles-François Dumouriez", ja: "シャルル＝フランソワ・デュムリエ" },
    born: 1739,
    died: 1823,
    role: { en: "General who won at Valmy and Jemappes, then defected in 1793", ja: "ヴァルミーとジュマップで勝ったのち、1793年に敵側へ寝返った将軍" },
    photo: "portrait-dumouriez",
    face: { x: 52, y: 37, zoom: 2 },
  },
  kellermann: {
    name: { en: "François Christophe Kellermann", ja: "フランソワ・クリストフ・ケレルマン" },
    born: 1735,
    died: 1820,
    role: { en: "General who led the French army at Valmy in 1792", ja: "1792年のヴァルミーの戦いでフランス軍を率いた将軍" },
    photo: "portrait-kellermann",
    face: { x: 47, y: 24, zoom: 2.2 },
  },
  "philippe-egalite": {
    name: { en: "Philippe Égalité, Duke of Orléans", ja: "フィリップ・エガリテ（オルレアン公）" },
    born: 1747,
    died: 1793,
    role: { en: "The king's cousin, who voted for his execution", ja: "国王のいとこ。国王の処刑に賛成票を投じた" },
    photo: "portrait-philippe-egalite",
    face: { x: 50, y: 15, zoom: 1.6 },
  },
} satisfies Record<string, Person>;

export type PersonId = keyof typeof people;

/** Everyone the course names, keyed by a kebab-case id such as "louis-xvi". */
export const PEOPLE: Readonly<Record<PersonId, Person>> = people;

/** Life years as a card shows them: "1758–1794", or "c. 1743–1803" when the birth year is uncertain. */
export const lifespan = (p: Person): Bi => ({
  en: `${p.bornCirca ? "c. " : ""}${p.born}–${p.died}`,
  ja: `${p.born}${p.bornCirca ? "年頃" : ""}〜${p.died}年`,
});
