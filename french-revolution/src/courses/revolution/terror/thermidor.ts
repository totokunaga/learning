import { PARIS_PLACES } from "../../../geo/paris";
import type { LonLat } from "../../../geo/project";
import type { Landmark } from "../paris-day/ParisDay";
import type { Hour } from "../paris-day/day";

const P = {
  convention: PARIS_PLACES.tuileries.at,
  hotelDeVille: PARIS_PLACES.hotelDeVille.at,
  conciergerie: PARIS_PLACES.conciergerie.at,
  scaffold: PARIS_PLACES.placeDeLaRevolution.at,
  /** The Luxembourg palace, a prison in 1793 and 1794. */
  luxembourg: [2.3372, 48.8484],
  /** The mayor's offices and the city police, on the Île de la Cité. */
  mairie: [2.3448, 48.8557],
} as const satisfies Record<string, LonLat>;

export const THERMIDOR_LANDMARKS: readonly Landmark[] = [
  { at: P.convention, name: { en: "Convention", ja: "国民公会" }, side: "below" },
  { at: P.hotelDeVille, name: { en: "Commune (Hôtel de Ville)", ja: "コミューン（パリ市庁舎）" } },
  { at: P.luxembourg, name: { en: "Luxembourg prison", ja: "リュクサンブール監獄" }, side: "left" },
  { at: P.mairie, name: { en: "Mairie", ja: "市長庁舎" }, side: "below" },
  { at: P.scaffold, name: PARIS_PLACES.placeDeLaRevolution.name, side: "left" },
];

/**
 * 9 and 10 Thermidor Year II, 27 and 28 July 1794. The times follow Colin Jones, The Fall of
 * Robespierre (2021), and are approximate: witnesses disagree, the arrest most of all.
 */
export const THERMIDOR: readonly Hour[] = [
  {
    id: "speech",
    at: { date: "1794-07-27", hh: 12, mm: 0 },
    where: P.convention,
    place: { en: "The Convention, in the Tuileries", ja: "テュイルリー宮殿の国民公会" },
    moves: [],
    title: { en: "Saint-Just is shouted down", ja: "サン＝ジュストの演説がさえぎられる" },
    what: {
      en: "The day before, Robespierre had told the Convention that traitors sat among the deputies, but he would not name them. Now Saint-Just began a speech in his defense. Within minutes Tallien interrupted him, and deputy after deputy attacked Robespierre, who could not make himself heard.",
      ja: "前の日、ロベスピエールは国民公会で、議員のなかに裏切り者がいると言いながら、名前はあげませんでした。この日、サン＝ジュストが彼を弁護する演説を始めると、数分のうちにタリアンがそれをさえぎり、議員が次々にロベスピエールを攻撃しました。ロベスピエールが発言しようとしても、その声はかき消されました。",
    },
  },
  {
    id: "arrest",
    at: { date: "1794-07-27", hh: 13, mm: 45 },
    where: P.convention,
    place: { en: "The Convention, in the Tuileries", ja: "テュイルリー宮殿の国民公会" },
    moves: [],
    title: { en: "The arrest decree", ja: "逮捕の決議" },
    what: {
      en: "The Convention voted to arrest Robespierre, his brother Augustin, Saint-Just, Couthon, and Le Bas. Accounts put the vote anywhere from early to late afternoon. Ushers led the five out of the hall.",
      ja: "国民公会は、ロベスピエールと弟のオーギュスタン、サン＝ジュスト、クートン、ル・バの逮捕を可決しました。採決の時刻は、記録によって午後の早い時間から夕方近くまでばらつきがあります。5人は廷吏に議場から連れ出されました。",
    },
  },
  {
    id: "prison",
    at: { date: "1794-07-27", hh: 18, mm: 30 },
    where: P.luxembourg,
    place: { en: "Luxembourg prison", ja: "リュクサンブール監獄" },
    moves: [{ from: P.convention, to: P.luxembourg, side: "neutral" }],
    title: { en: "A prison refuses its prisoner", ja: "監獄が囚人を受け入れない" },
    what: {
      en: "The Commune of Paris, led by his allies, sided with Robespierre and rang the alarm. Each prisoner was sent to a different jail, but the keepers of the Luxembourg, on the Commune's orders, would not lock Robespierre up.",
      ja: "ロベスピエールの仲間が率いるパリ・コミューンは彼の側につき、警鐘を鳴らしました。囚人はそれぞれ別の牢獄へ送られましたが、リュクサンブール監獄の看守は、コミューンの命令でロベスピエールを閉じこめることを拒みました。",
    },
  },
  {
    id: "mairie",
    at: { date: "1794-07-27", hh: 19, mm: 30 },
    where: P.mairie,
    place: { en: "The mairie, on the Île de la Cité", ja: "シテ島の市長庁舎" },
    moves: [{ from: P.luxembourg, to: P.mairie, side: "neutral" }],
    title: { en: "Waiting at the mairie", ja: "市長庁舎で待つ" },
    what: {
      en: "Robespierre was taken instead to the mayor's offices on the Île de la Cité, where the police of the city still treated him as a free man. For hours he stayed there, perhaps unwilling to act against the Convention.",
      ja: "ロベスピエールはかわりにシテ島の市長庁舎へ連れていかれました。そこではパリの警察が、彼をまだ自由の身としてあつかいました。彼は何時間もそこにとどまりました。国民公会にさからう行動をためらったのかもしれません。",
    },
  },
  {
    id: "outlaws",
    at: { date: "1794-07-27", hh: 21, mm: 0 },
    where: P.convention,
    place: { en: "The Convention, in the Tuileries", ja: "テュイルリー宮殿の国民公会" },
    moves: [],
    title: { en: "Declared outlaws", ja: "法の保護の外におかれる" },
    what: {
      en: "The Convention put the deputy Barras in charge of its armed forces. It declared the arrested deputies and the rebel members of the Commune outlaws, who could be executed without trial once identified. From about 11 at night, envoys read the decree aloud in the sections.",
      ja: "国民公会は、議員のバラスに自分たちの軍の指揮をまかせました。そして、逮捕された議員と、さからったコミューンのメンバーを法の保護の外におきました。本人と確認されれば裁判なしで処刑できるということです。夜11時ごろから、使者が各セクションでこの決議を読みあげました。",
    },
  },
  {
    id: "commune",
    at: { date: "1794-07-27", hh: 23, mm: 0 },
    where: P.hotelDeVille,
    place: PARIS_PLACES.hotelDeVille.name,
    moves: [{ from: P.mairie, to: P.hotelDeVille, side: "attack" }],
    title: { en: "Robespierre joins the Commune", ja: "ロベスピエールがコミューンに加わる" },
    what: {
      en: "Robespierre went to the Hôtel de Ville, where the others had gathered. Between 2,000 and 3,000 armed men with about 30 cannon stood on the square outside. But only 16 of the 48 sections answered the Commune's call, and it did not march on the Convention.",
      ja: "ロベスピエールは、ほかの仲間が集まっていたパリ市庁舎へ行きました。前の広場には、武装した2000人から3000人ほどが、約30門の大砲とともに集まっていました。けれども、コミューンのよびかけにこたえたのは48のセクションのうち16だけで、コミューンは国民公会へ進みませんでした。",
    },
  },
  {
    id: "empty",
    at: { date: "1794-07-28", hh: 1, mm: 30 },
    where: P.hotelDeVille,
    place: { en: "Place de Grève, outside the Hôtel de Ville", ja: "パリ市庁舎前のグレーヴ広場" },
    moves: [],
    title: { en: "The square empties", ja: "広場から人が消える" },
    what: {
      en: "With no orders, and hearing that the men inside were outlaws, the National Guards on the square drifted home. By 1 or 2 in the morning about 400 were left.",
      ja: "命令は来ず、中にいる人々が法の保護の外におかれたという知らせも届きました。広場の国民衛兵は、ばらばらと家へ帰っていきました。夜中の1時か2時には、残っていたのは400人ほどでした。",
    },
  },
  {
    id: "storm",
    at: { date: "1794-07-28", hh: 2, mm: 0 },
    where: P.hotelDeVille,
    place: PARIS_PLACES.hotelDeVille.name,
    moves: [{ from: P.convention, to: P.hotelDeVille, side: "defend" }],
    title: { en: "The Hôtel de Ville is stormed", ja: "パリ市庁舎への突入" },
    what: {
      en: "Columns loyal to the Convention walked into the Hôtel de Ville almost unopposed. Robespierre's jaw was shattered by a pistol shot. Whether a gendarme fired it or he tried to kill himself is still disputed. Le Bas shot himself, and Augustin Robespierre jumped from a window.",
      ja: "国民公会に味方する隊列は、ほとんど抵抗を受けずにパリ市庁舎へ入りました。ロベスピエールはピストルの弾であごをくだかれました。憲兵が撃ったのか、自殺しようとしたのかは今も議論があります。ル・バは自分を撃ち、オーギュスタン・ロベスピエールは窓から飛びおりました。",
    },
  },
  {
    id: "table",
    at: { date: "1794-07-28", hh: 3, mm: 0 },
    where: P.convention,
    place: { en: "The committee rooms, in the Tuileries", ja: "テュイルリー宮殿の委員会の部屋" },
    moves: [{ from: P.hotelDeVille, to: P.convention, side: "neutral" }],
    title: { en: "On a table in the Tuileries", ja: "テュイルリー宮殿の机の上で" },
    what: {
      en: "Before dawn Robespierre was carried to an antechamber of the committee rooms in the Tuileries, near where he had worked for a year. He lay there on a table for hours, wounded and unable to speak.",
      ja: "夜明け前、ロベスピエールはテュイルリー宮殿へ運ばれ、委員会の部屋に続く控えの間に置かれました。そこは、彼が1年間働いてきた場所のすぐ近くでした。傷を負い、口もきけないまま、彼は何時間も机の上に横たわっていました。",
    },
  },
  {
    id: "scaffold",
    at: { date: "1794-07-28", hh: 18, mm: 0 },
    where: P.scaffold,
    place: PARIS_PLACES.placeDeLaRevolution.name,
    moves: [{ from: P.conciergerie, to: P.scaffold, side: "neutral" }],
    title: { en: "The guillotine", ja: "ギロチン" },
    what: {
      en: "Outlaws needed no trial, so the Revolutionary Tribunal at the Conciergerie only confirmed who they were. Early that evening Robespierre, Saint-Just, Couthon, and 19 others were guillotined on the Place de la Révolution, where the king had died. The next day 71 men of the Commune followed them.",
      ja: "法の保護の外におかれた人には裁判がいらないので、コンシェルジュリーの革命裁判所は本人確認だけをしました。その日の夕方早く、ロベスピエール、サン＝ジュスト、クートンら22人が、かつて国王が処刑された革命広場でギロチンにかけられました。翌日には、コミューンの男たち71人が続きました。",
    },
  },
];
