import type { AtlasEvent } from "../../../components/EventAtlas";
import type { LonLat } from "../../../geo/project";

const VERSAILLES: LonLat = [2.12, 48.805];
const PARIS: LonLat = [2.35, 48.857];

/** From the Notables to the opening of the Estates-General, February 1787 to May 1789. */
export const ROAD_TO_1789: readonly AtlasEvent[] = [
  {
    id: "notables",
    date: "1787-02-22",
    at: VERSAILLES,
    place: { en: "Versailles", ja: "ヴェルサイユ" },
    title: { en: "The Assembly of Notables opens", ja: "名士会が開かれる" },
    what: {
      en: "About 145 princes, bishops, nobles, judges, and mayors chosen by the king hear Calonne's plan for a land tax on all landowners.",
      ja: "国王が選んだ約145人の王族、司教、貴族、判事、市長が、すべての土地の持ち主にかける土地税というカロンヌの計画を聞きます。",
    },
    why: {
      en: "Calonne hoped that men picked by the king would approve what the Parlement would refuse. Instead they balked at the deficit and suspected Calonne himself was to blame.",
      ja: "国王が選んだ人々なら、高等法院が拒むような案も認めるだろうとカロンヌは考えました。ところが名士たちは赤字の大きさに反発し、カロンヌ自身に責任があるのではと疑いました。",
    },
  },
  {
    id: "lit",
    date: "1787-08-06",
    at: VERSAILLES,
    place: { en: "Versailles", ja: "ヴェルサイユ" },
    title: { en: "The king forces the new taxes", ja: "国王が新しい税を押しつける" },
    what: {
      en: "In a lit de justice, a ceremony in which the king sits in person before the Parlement, Louis XVI orders the land tax and the stamp tax registered.",
      ja: "国王が自ら高等法院に出向く親裁座（リ・ド・ジュスティス）という儀式で、ルイ16世は土地税と印紙税の登録を命じます。",
    },
    why: {
      en: "The Parlement of Paris had refused them and said that only the Estates-General could consent to new taxes.",
      ja: "パリ高等法院はこの税を拒み、新しい税に同意できるのは全国三部会だけだと言っていたからです。",
    },
  },
  {
    id: "troyes",
    date: "1787-09-19",
    at: [4.08, 48.3],
    place: { en: "Troyes", ja: "トロワ" },
    title: { en: "The exiled Parlement gives way", ja: "追放された高等法院が折れる" },
    what: {
      en: "Sent to Troyes in August, the judges of Paris register an extension of the old vingtième, and the king drops the new taxes and lets them go home.",
      ja: "8月にトロワへ追放されたパリの判事たちは、もとからあるヴァンティエームの延長を登録します。国王は新しい税をとりさげ、判事たちを帰らせます。",
    },
    why: {
      en: "Crowds in Paris had cheered the judges as defenders of liberty, and the crown needed the Parlement to register its loans.",
      ja: "パリの群衆は判事たちを自由の守り手としてたたえていました。また国王は、借金を登録してもらうためにも高等法院を必要としていました。",
    },
  },
  {
    id: "mayEdicts",
    date: "1788-05-08",
    at: VERSAILLES,
    place: { en: "Versailles", ja: "ヴェルサイユ" },
    title: { en: "The May Edicts", ja: "5月勅令" },
    what: {
      en: "The justice minister Lamoignon takes from the Parlements their power to register laws.",
      ja: "司法大臣ラモワニョンが、法を登録する権限を高等法院からとりあげます。",
    },
    why: {
      en: "If the courts could no longer refuse, the crown could raise its taxes without them.",
      ja: "法院が拒めなくなれば、国王は法院なしで税を上げられるからです。",
    },
  },
  {
    id: "tiles",
    date: "1788-06-07",
    at: [5.72, 45.19],
    place: { en: "Grenoble", ja: "グルノーブル" },
    title: { en: "The Day of the Tiles", ja: "屋根がわらの日" },
    what: {
      en: "Crowds close the city gates and throw roof tiles at the soldiers sent to exile the judges of the Parlement of Dauphiné. Accounts disagree on how many died.",
      ja: "群衆が町の門を閉じ、ドーフィネ高等法院の判事を追放しに来た兵士に屋根がわらを投げつけます。死者の数は記録によってちがいます。",
    },
    why: {
      en: "The Parlement brought judges, lawyers, and their clients to the city, and many townspeople saw it as the province's shield against the king's ministers.",
      ja: "高等法院があるおかげで、町には判事や弁護士やその依頼人が集まりました。多くの町の人々は、法院を国王の大臣から州を守る盾だと考えていました。",
    },
  },
  {
    id: "hail",
    date: "1788-07-13",
    at: [2.1, 49.05],
    place: { en: "Pontoise", ja: "ポントワーズ" },
    title: { en: "The hailstorm", ja: "ひょうの嵐" },
    what: {
      en: "Hail sweeps across France in two long bands just before the harvest, ruining crops around Pontoise, Chartres, and Senlis. The official estimate of the damage was 24 million livres.",
      ja: "収穫の直前、ひょうが2本の長い帯になってフランスを横切り、ポントワーズ、シャルトル、サンリスのまわりの作物をだめにします。公式の被害額の見積もりは2400万リーヴルでした。",
    },
    why: {
      en: "The land around Paris grew the grain the capital ate, so a ruined harvest there meant dearer bread in Paris for the year to come.",
      ja: "パリのまわりの土地は首都の人々が食べる穀物を育てていたので、ここの不作は、次の1年のパリのパンが高くなることを意味しました。",
    },
  },
  {
    id: "vizille",
    date: "1788-07-21",
    at: [5.77, 45.08],
    place: { en: "Vizille", ja: "ヴィジル" },
    title: { en: "The Vizille assembly", ja: "ヴィジルの集会" },
    what: {
      en: "About 490 clergy, nobles, and commoners of Dauphiné meet at a château near Grenoble and demand the Estates-General, with as many deputies for the Third Estate as for the other two together.",
      ja: "ドーフィネの聖職者・貴族・平民約490人がグルノーブル近くの城に集まり、全国三部会の召集と、第三身分の議員をほかの2つの身分を合わせた数と同じにすることを求めます。",
    },
    why: {
      en: "Dauphiné had had no estates of its own since the 1600s, so its three orders met on their own authority, and spoke for the whole kingdom.",
      ja: "ドーフィネには1600年代から州の議会がありませんでした。そこで3つの身分の代表は自分たちの判断で集まり、王国全体のために声をあげたのです。",
    },
  },
  {
    id: "summons",
    date: "1788-08-08",
    at: VERSAILLES,
    place: { en: "Versailles", ja: "ヴェルサイユ" },
    title: { en: "The Estates-General is called", ja: "全国三部会の召集が決まる" },
    what: {
      en: "The king sets the Estates-General for 1 May 1789. Eight days later the treasury begins paying part of its debts in notes.",
      ja: "国王は全国三部会を1789年5月1日に開くと決めます。8日後、国庫は借金の支払いの一部を手形で払いはじめます。",
    },
    why: {
      en: "Lenders no longer trusted the crown, and every other way to raise money had been blocked.",
      ja: "貸し手は国王を信用しなくなっていて、お金を集めるほかの方法はすべてふさがれていたからです。",
    },
  },
  {
    id: "forms1614",
    date: "1788-09-25",
    at: PARIS,
    place: { en: "Paris", ja: "パリ" },
    title: { en: "\"The forms of 1614\"", ja: "「1614年の形式で」" },
    what: {
      en: "Back in Paris, the Parlement rules that the Estates-General must meet in the forms of 1614: each order with about the same number of deputies, voting separately.",
      ja: "パリにもどった高等法院は、全国三部会は1614年の形式で開くべきだと決めます。各身分の議員はほぼ同じ数で、身分ごとに別々に投票するという形式です。",
    },
    why: {
      en: "Voting by order meant that clergy and nobles, two votes to one, could outvote the Third Estate. The Parlement lost much of its popularity at once.",
      ja: "身分ごとの投票では、聖職者と貴族が2票対1票で第三身分を負かせます。高等法院の人気はたちまち大きく落ちました。",
    },
  },
  {
    id: "doubling",
    date: "1788-12-27",
    at: VERSAILLES,
    place: { en: "Versailles", ja: "ヴェルサイユ" },
    title: { en: "The Third Estate's deputies are doubled", ja: "第三身分の議員が倍になる" },
    what: {
      en: "The king's council decides that the Third Estate will have as many deputies as the clergy and nobles together.",
      ja: "国王の顧問会議は、第三身分の議員の数を聖職者と貴族を合わせた数と同じにすると決めます。",
    },
    why: {
      en: "Necker hoped to win the Third Estate's support. But the council said nothing about how the deputies would vote, and that question was left open.",
      ja: "ネッケルは第三身分の支持を得たいと考えました。しかし顧問会議は、議員がどう投票するかについては何も決めず、その問題は残されました。",
    },
  },
  {
    id: "reveillon",
    date: "1789-04-27",
    at: [2.378, 48.852],
    place: { en: "Faubourg Saint-Antoine", ja: "フォーブール・サン＝タントワーヌ" },
    title: { en: "The Réveillon riot", ja: "レヴェイヨン事件" },
    what: {
      en: "Workers sack the house of the wallpaper maker Réveillon, rumored to have said that a worker could live on less. Troops fire on the crowd on 28 April. Counts of the dead run from 25 to 900.",
      ja: "壁紙製造業者レヴェイヨンが「労働者はもっと少ない賃金で暮らせる」と言ったといううわさが広まり、労働者たちがその屋敷をおそいます。4月28日、兵士が群衆に発砲しました。死者の数は25人から900人まで、記録によって大きくちがいます。",
    },
    why: {
      en: "Bread was at its dearest in decades, and Paris was in the middle of electing its deputies.",
      ja: "パンの値段はここ何十年でいちばん高く、パリはちょうど議員を選んでいる最中でした。",
    },
  },
  {
    id: "opening",
    date: "1789-05-05",
    at: VERSAILLES,
    place: { en: "Versailles", ja: "ヴェルサイユ" },
    title: { en: "The Estates-General opens", ja: "全国三部会が開かれる" },
    what: {
      en: "More than 1,100 deputies meet in the hall of the Menus-Plaisirs. Necker's long opening speech is almost all about the finances.",
      ja: "1100人をこえる議員が、ムニュ・プレジールの広間に集まります。ネッケルの長い開会演説は、ほとんどが財政の話でした。",
    },
    why: {
      en: "The deputies had come with grievance lists from all over France, and many expected far more than a vote on taxes.",
      ja: "議員たちはフランス中から陳情書をたずさえて来ていて、多くの議員は税についての投票よりはるかに大きなことを期待していました。",
    },
  },
];
