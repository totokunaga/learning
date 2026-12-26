import type { PhotoSpec } from "../types";

/** Lessons 1 to 4: France before 1789, the road to 1789, the summer of 1789, and the new order of 1789 to 1791. */
export const photos = [
  {
    id: "three-orders",
    file: "File:Révolution française. Ancien Régime. Caricature sur les Trois-Ordres Le Tiers-Etat portant sur son dos le Clergé et la, G.23830.jpg",
    alt: { en: "A bent peasant carries a priest and a noble on his back", ja: "腰を曲げた農民が、聖職者と貴族を背負っている" },
    caption: {
      en: "A cartoon of 1789: an old peasant of the Third Estate, leaning on a hoe, carries a priest and a noble on his back. Rabbits and birds, which only lords could hunt, eat his crops. The caption, in a peasant's French, hopes that \"this game will soon be over\". Musée Carnavalet, Paris.",
      ja: "1789年の風刺画。くわにもたれた第三身分の年老いた農民が、聖職者と貴族を背負っています。領主しか狩ることのできないウサギや鳥が、農民の作物を食べています。農民の言葉で書かれた題は「このゲームがもうすぐ終わるといいが」という意味です。パリ、カルナヴァレ博物館。",
    },
  },
  {
    id: "deliver-us",
    file: "File:Des Barrières .. - Des Capitaineries et Gardes de Chasses .. - De la Milice .. - Des Suppots de la Chicane Délivrez nous, G.23034.jpg",
    alt: { en: "Four small scenes of officials bothering peasants, printed on one sheet", ja: "役人が農民を苦しめる4つの小さな場面を1枚に刷った版画" },
    caption: {
      en: "\"Deliver us, Lord\", a print of about 1789 that turns a prayer into a list of complaints. Clockwise from top left: a clerk at the town gate searches a woman's basket for goods to tax, a gamekeeper seizes a peasant with a hare, a peasant brings a judge a gift of game, and a drummer enlists a young man for the militia. Musée Carnavalet, Paris.",
      ja: "「主よ、われらを救いたまえ」。1789年ごろの版画で、祈りの言葉を不満の一覧に変えています。左上から時計回りに、町の門で税をかける品物をさがして女性のかごを調べる役人、ウサギを持った農民をつかまえる狩猟番、判事に獲物を贈る農民、若者を民兵に入れる太鼓手です。パリ、カルナヴァレ博物館。",
    },
  },
  {
    id: "gabelle-map",
    file: "File:Carte des gabelles, 1788.jpg",
    alt: { en: "A hand-colored map of France divided into zones of different colors", ja: "手で色をぬった、いくつもの色の地域に分かれたフランスの地図" },
    caption: {
      en: "A hand-colored map of France's salt-tax zones in 1788. The numbers give the price of salt in livres and sous a quintal: about 60 livres around Paris in the white zone, 1.5 to 3 livres in Brittany, shown in red. Necker's figures of 1784, used in the map above, give Brittany 2 to 9. Bibliothèque nationale de France.",
      ja: "1788年のフランスの塩税の区分を、手で色をぬって示した地図。数字は塩1キンタルの値段（リーヴルとスー）で、白いパリのまわりでは約60リーヴル、赤いブルターニュでは1.5〜3リーヴルです。上の地図で使ったネッケルの1784年の数字では、ブルターニュは2〜9リーヴルです。フランス国立図書館。",
    },
  },
  {
    id: "versailles-martin",
    file: "File:Versailles Pierre-Denis Martin.jpg",
    alt: { en: "The palace of Versailles seen from the parade ground, with carriages in front", ja: "練兵場から見たヴェルサイユ宮殿。手前に馬車が並ぶ" },
    caption: {
      en: "The palace of Versailles seen from the Place d'Armes, painted by Pierre-Denis Martin in 1722. Court and government lived here from 1682 until October 1789, apart from the years 1715 to 1722. Palace of Versailles.",
      ja: "ピエール＝ドニ・マルタンが1722年に描いた、練兵場（プラス・ダルム）から見たヴェルサイユ宮殿。1715年から1722年をのぞき、1682年から1789年10月まで、宮廷と政府はここにありました。ヴェルサイユ宮殿美術館。",
    },
  },
  {
    id: "notables-1787",
    file: "File:Assemblée des Notables, Versailles, 1787 MET DP811940.jpg",
    alt: { en: "A drawing of a large hall with rows of seated men facing a throne", ja: "玉座に向かって男たちが何列にも座る大広間の素描" },
    caption: {
      en: "The Assembly of Notables at Versailles in 1787, drawn by Jean-Michel Moreau the Younger. The Metropolitan Museum of Art, New York.",
      ja: "ジャン＝ミシェル・モロー（弟）が描いた、1787年のヴェルサイユの名士会。ニューヨーク、メトロポリタン美術館。",
    },
  },
  {
    id: "tiles-debelle",
    file: "File:Journée des Tuiles (Alexandre Debelle), Musée de la Révolution française - Vizille.jpg",
    alt: { en: "People on the rooftops of Grenoble throw tiles at soldiers in the street", ja: "グルノーブルの屋根の上の人々が、通りの兵士に屋根がわらを投げる" },
    caption: {
      en: "The Day of the Tiles, 7 June 1788, painted by Alexandre Debelle in 1889, a century later. Musée de la Révolution française, Vizille.",
      ja: "アレクサンドル・ドゥベルが100年後の1889年に描いた、1788年6月7日の「屋根がわらの日」。ヴィジル、フランス革命博物館。",
    },
  },
  {
    id: "estates-general-couder",
    file: "File:Couder Stati generali.jpg",
    alt: { en: "A vast hall full of deputies seated in rows before the king on a raised throne", ja: "高い玉座の国王の前に、議員が何列にも座る大広間" },
    caption: {
      en: "The opening of the Estates-General at Versailles on 5 May 1789, painted by Auguste Couder in 1839, fifty years later. The king sits on the throne at top left. The clergy sit on the left, the nobles in plumed hats on the right, and the Third Estate, dressed in plain black, in front. Palace of Versailles.",
      ja: "1789年5月5日、ヴェルサイユでの全国三部会の開会。50年後の1839年にオーギュスト・クデールが描きました。左上の玉座に国王が座っています。左側に聖職者、右側に羽根かざりの帽子をかぶった貴族、手前に黒い質素な服の第三身分が座っています。ヴェルサイユ宮殿美術館。",
    },
  },
  {
    id: "tennis-court-david",
    file: "File:Serment du Jeu de Paume - Jacques-Louis David.jpg",
    alt: { en: "Hundreds of deputies in a bare hall raise their arms toward a man standing on a table", ja: "がらんとした広間で、何百人もの議員が、テーブルの上に立つ男に向かって腕を上げている" },
    caption: {
      en: "The Tennis Court Oath, 20 June 1789, painted by Jacques-Louis David in the 1790s. Bailly, standing on a table in the middle, reads out the oath, and the deputies raise their arms to swear it. Musée Carnavalet, Paris.",
      ja: "ジャック＝ルイ・ダヴィッドが1790年代に描いた「球戯場の誓い」（1789年6月20日）。中央のテーブルに立つバイイが誓いを読みあげ、議員たちは腕を上げて誓っています。パリ、カルナヴァレ博物館。",
    },
  },
  {
    id: "bastille-houel",
    file: "File:Prise de la Bastille.jpg",
    alt: { en: "Smoke rises over the towers of the Bastille as a crowd fills the courtyard", ja: "群衆が中庭を埋め、バスティーユの塔の上に煙が上がる" },
    caption: {
      en: "The taking of the Bastille, a watercolor by Jean-Pierre Houël, 1789. In the center, the governor, de Launay, is being arrested. Bibliothèque nationale de France.",
      ja: "ジャン＝ピエール・ウエルの水彩画「バスティーユの奪取」（1789年）。中央では、司令官ド・ローネーがとらえられています。フランス国立図書館。",
    },
  },
  {
    id: "declaration-lebarbier",
    file: "File:Jean-Jacques Le Barbier - Déclaration des droits de l'homme et du citoyen - P708 - Musée Carnavalet.jpg",
    alt: { en: "The articles of the Declaration painted on two stone tablets under an eye in a triangle", ja: "三角形のなかの目の下に、2枚の石板に書かれた宣言の条文" },
    caption: {
      en: "The Declaration of the Rights of Man and of the Citizen, painted by Jean-Jacques Le Barbier about 1789. The articles are written on two tablets, like the Ten Commandments. On the left, France holds the chains she has broken. Musée Carnavalet, Paris.",
      ja: "ジャン＝ジャック・ル・バルビエが1789年ごろに描いた「人間と市民の権利の宣言」。条文は、十戒のように2枚の石板に書かれています。左にいるのはフランスを表す女性で、断ち切った鎖を手にしています。パリ、カルナヴァレ博物館。",
    },
  },
  {
    id: "march-prieur",
    file: "File:Les Dames de la Halle partant pour aller chercher le roi à Versailles - le 5 octobre 1789 - estampe - Prieur inv. & del. ; Berthault sculp. ; (eau-forte par Duplessi-Bertaux) - btv1b6944179x.jpg",
    alt: { en: "A crowd of women hauling cannon sets off along a road below a wooded hill", ja: "大砲を引く女性の群れが、木の茂る丘の下の道を出発する" },
    caption: {
      en: "\"The market women setting off to fetch the king from Versailles, 5 October 1789\", engraved by Pierre-Gabriel Berthault after a drawing by Jean-Louis Prieur. The women take cannon with them. Bibliothèque nationale de France.",
      ja: "「国王を迎えにヴェルサイユへ出発する市場の女性たち、1789年10月5日」。ジャン＝ルイ・プリウールの素描をもとに、ピエール＝ガブリエル・ベルトーが彫った版画です。女性たちは大砲も引いていきました。フランス国立図書館。",
    },
  },
  {
    id: "federation-thevenin",
    file: "File:Charles Thévenin - La fête de la Fédération, le 14 juillet 1790, au Champ-de-Mars, actuel 7ème arrondissement - La Fête de la Fédération, le 14 juillet 1790, au Champ-de-Mars - Musée Carnavalet - 2.jpg",
    alt: { en: "A huge crowd in an open field around a raised altar", ja: "高い祭壇のまわりの広場を埋める大群衆" },
    caption: {
      en: "The Festival of the Federation on the Champ de Mars, 14 July 1790, painted by Charles Thévenin. National Guards from all over France, under their banners, fill the field, and spectators crowd the earth banks built around it. Musée Carnavalet, Paris.",
      ja: "シャルル・テヴナンが描いた、1790年7月14日のシャン・ド・マルスの全国連盟祭。フランス中から来た国民衛兵が旗をかかげて広場を埋め、まわりに築かれた土手の観客席には見物人がひしめいています。パリ、カルナヴァレ博物館。",
    },
  },
  {
    id: "departments-1790",
    author: "Dépôt de l'atlas national, Paris",
    file: "File:Carte de la France divisée en ses 83 Départemens - 1790 - btv1b8493178s.jpg",
    alt: { en: "A printed map of France divided into 83 numbered departments", ja: "83の県に分けて番号をつけた、印刷されたフランスの地図" },
    caption: {
      en: "A map of France divided into its 83 departments, 1790, \"checked by the Constitution Committee against the original plans of each department\". Roman numerals group the departments into nine regions, and the table on the left lists the old province each came from. Bibliothèque nationale de France.",
      ja: "83の県に分けたフランスの地図（1790年）。「各県の原図をもとに憲法委員会が確認した」と書かれています。ローマ数字は県を9つの地域にまとめたもので、左の表には各県がもとはどの州だったかがのっています。フランス国立図書館。",
    },
  },
  {
    id: "assignat-1791",
    file: "File:Assignat de 10 livres, série 1490me, 1791, GB300.jpg",
    alt: { en: "A small printed banknote for 10 livres", ja: "10リーヴルの小さな印刷紙幣" },
    caption: {
      en: "An assignat for 10 livres, created by the law of 16 December 1791, \"the third year of liberty\". The heading Domaines nationaux, national lands, names what the paper was meant to rest on: the Church lands the state was selling. Musée Carnavalet, Paris.",
      ja: "1791年12月16日の法律で作られた10リーヴルのアシニャ。「自由の第3年」と書かれています。上の「ドメーヌ・ナシオノー（国有地）」という見出しは、この紙幣の裏づけが、国が売っている教会の土地であることを示しています。パリ、カルナヴァレ博物館。",
    },
  },
  {
    id: "varennes-lesueur",
    file: "File:Arrestation de Louis XVI à Varennes, 21-22 juin 1791. D.9095.jpg",
    alt: { en: "A man in a red coat faces an official in a tricolor sash, with two women and two children behind him and guards with pikes beside", ja: "赤い上着の男が三色の飾り帯の役人と向きあい、うしろに2人の女性と2人の子ども、横にやりをもった衛兵がいる" },
    caption: {
      en: "The arrest of Louis XVI at Varennes, 21 to 22 June 1791, in cut-out gouache figures by Jean-Baptiste Lesueur. The king, in a red coat, faces a town official wearing a tricolor sash, with his family behind him. Musée Carnavalet, Paris.",
      ja: "1791年6月21日から22日にかけて、ヴァレンヌでルイ16世が逮捕された場面。ジャン＝バティスト・ルシュウールによる切り抜きのグワッシュ画です。赤い上着の国王が、三色の飾り帯をつけた町の役人と向きあい、うしろに家族がいます。パリ、カルナヴァレ博物館。",
    },
  },
] as const satisfies readonly PhotoSpec[];
