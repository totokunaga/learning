import type { PhotoSpec } from "../types";

/** Images for lessons 5 to 7: the war of 1792, the Republic and the king's trial, and the Terror. */
export const photos = [
  {
    id: "tuileries-bertaux",
    file: "File:Jacques Bertaux - Prise du palais des Tuileries - 1793.jpg",
    alt: {
      en: "A painting of the smoke-filled courtyard of the Tuileries palace, where armed men with pikes and a tricolor flag fight red-coated Swiss Guards, with fallen men on the cobbles",
      ja: "煙がたちこめるテュイルリー宮殿の中庭で、槍と三色旗を持つ武装した人々が赤い服のスイス衛兵と戦い、石畳にたおれた人々がいる絵",
    },
    caption: {
      en: "Jacques Bertaux painted the attack on the Tuileries in 1793, the year after it happened. The Swiss Guards wore red coats.",
      ja: "ジャック・ベルトーが、テュイルリー宮殿の襲撃の翌年、1793年に描いた絵です。スイス衛兵は赤い上着を着ていました。",
    },
  },
  {
    id: "valmy-vernet",
    file: "File:Valmy Battle painting.jpg",
    alt: {
      en: "A wide painting of French soldiers and officers on horseback on a hill beside a windmill, with cannon smoke over the fields",
      ja: "風車のそばの丘に馬に乗った将校と兵士が並び、野原に大砲の煙がただよう横長の絵",
    },
    caption: {
      en: "Horace Vernet painted the battle of Valmy in 1826, more than thirty years later. The windmill marks the French position.",
      ja: "ヴァルミーの戦いを、30年以上たった1826年にオラース・ヴェルネが描いた絵です。風車のところがフランス軍の陣地です。",
    },
  },
  {
    id: "valmy-windmill",
    file: "File:Valmy Windmuehle 01 09.jpg",
    alt: {
      en: "A wooden windmill on a grassy hilltop under a blue sky, with a stone monument in the distance",
      ja: "青空の下、草の生えた丘の上に立つ木の風車と、遠くの石の記念碑",
    },
    caption: {
      en: "The windmill on the hill at Valmy today is a modern rebuilding. The monument in the background honors Kellermann.",
      ja: "ヴァルミーの丘に今ある風車は、のちに建てなおされたものです。奥の記念碑はケレルマンをたたえています。",
    },
  },
  {
    id: "marseillaise-pils",
    file: "File:Pils - Rouget de Lisle chantant la Marseillaise.jpg",
    alt: {
      en: "A painting of a young officer singing with one arm raised, while a woman plays a keyboard and a room of listeners watches him",
      ja: "片手を高くあげて歌う若い将校と、鍵盤楽器をひく女性、そしてそれを見つめる人々を描いた絵",
    },
    caption: {
      en: "In 1849 Isidore Pils imagined Rouget de Lisle singing his song for the first time, at the house of the mayor of Strasbourg, Dietrich, who had asked for it.",
      ja: "1849年にイジドール・ピルスが描いた絵で、ルージェ・ド・リールが自分の歌を初めて歌う場面を想像しています。場所は、歌をたのんだストラスブール市長、ディートリッシュの家です。",
    },
  },
  {
    id: "armoire-de-fer",
    file: "File:Le squelette de Mirabeau sortant de l'armoire de fer (cropped).jpg",
    alt: {
      en: "A print of a skeleton in a wig, holding a purse, rising from a wall safe full of papers, while a seated minister and a locksmith with a hammer react",
      ja: "書類があふれる壁の金庫から、かつらをつけて財布を持った骸骨が出てくる版画。座った大臣と、金づちを持った錠前職人がおどろいている",
    },
    caption: {
      en: "A print of 1792 mocks the opening of the iron chest. Mirabeau's skeleton climbs out, because the papers showed he had taken money from the court.",
      ja: "鉄の戸棚が開けられたことを皮肉った1792年の版画です。ミラボーの骸骨がはい出しているのは、彼が宮廷から金を受け取っていたことが書類からわかったからです。",
    },
  },
  {
    id: "calendar-debucourt",
    file: "File:Calendrier Républicain, G.4140.jpg",
    alt: {
      en: "An engraved calendar page decorated with allegorical figures, listing the months of the new Republican year",
      ja: "寓意的な人物で飾られ、新しい共和暦の月を並べた版画の暦",
    },
    caption: {
      en: "A Republican calendar engraved by Philibert-Louis Debucourt in 1793, now in the Musée Carnavalet in Paris.",
      ja: "フィリベール＝ルイ・ドビュクールが1793年に版画にした共和暦です。今はパリのカルナヴァレ博物館にあります。",
    },
  },
  {
    id: "execution-louis-xvi",
    file: "File:Execution of Louis XVI.jpg",
    alt: {
      en: "An engraving of a scaffold in a huge square ringed by soldiers, where an executioner holds up the king's head to the crowd",
      ja: "兵士にかこまれた広大な広場の処刑台で、死刑執行人が国王の首を群衆に向けてかかげている版画",
    },
    caption: {
      en: "Isidore Stanislas Helman engraved the execution of Louis XVI in 1794, after a drawing by Charles Monnet. Soldiers fill the square.",
      ja: "シャルル・モネの下絵をもとに、イジドール・スタニスラス・エルマンが1794年に版画にしたルイ16世の処刑です。広場を兵士がうめています。",
    },
  },
  {
    id: "death-of-marat",
    file: "File:Death of Marat by David.jpg",
    alt: {
      en: "A painting of Marat slumped dead in his bath, a pen in one hand and a letter in the other, a knife on the floor",
      ja: "浴槽の中で力なくたおれたマラ。片手にペン、もう片手に手紙を持ち、床にナイフが落ちている絵",
    },
    caption: {
      en: "Jacques-Louis David, a deputy and a friend of Marat, painted The Death of Marat in 1793 and gave it to the Convention.",
      ja: "議員でマラの友人でもあったジャック＝ルイ・ダヴィッドが1793年に描き、国民公会にささげた『マラの死』です。",
    },
  },
  {
    id: "supreme-being",
    file: "File:Fête de l'Etre suprême 2.jpg",
    author: "Pierre-Antoine Demachy",
    alt: {
      en: "A painting of a vast crowd on the Champ de Mars around an artificial mountain topped by a tree and a column",
      ja: "シャン・ド・マルスの広場で、木と柱を頂に置いた人工の山をとりかこむ大群衆の絵",
    },
    caption: {
      en: "Pierre-Antoine Demachy painted the Festival of the Supreme Being of 8 June 1794. An artificial mountain stood on the Champ de Mars.",
      ja: "ピエール＝アントワーヌ・ドマシーが描いた、1794年6月8日の最高存在の祭典です。シャン・ド・マルスに人工の山がつくられました。",
    },
  },
  {
    id: "guillotine",
    file: "File:Guillotine Luxembourg 01.jpg",
    alt: {
      en: "A tall wooden guillotine with a slanted steel blade, standing in a museum room",
      ja: "博物館の部屋に立つ、ななめの鋼の刃がついた背の高い木のギロチン",
    },
    caption: {
      en: "A guillotine kept in the history museum of the city of Luxembourg, last used in 1821. The machines of the 1790s worked the same way.",
      ja: "ルクセンブルク市の歴史博物館にあるギロチンで、最後に使われたのは1821年です。1790年代のギロチンも同じしくみでした。",
    },
  },
  {
    id: "thermidor-arrest",
    file: "File:La nuit du 9 au 10 Thermidor an II. Arrestation de Maximilien Robespierre, 1794, G.29643.jpg",
    alt: {
      en: "An engraving of soldiers bursting into a crowded room at night, where a man fires a pistol at Robespierre",
      ja: "夜、兵士が人でいっぱいの部屋になだれこみ、1人の男がロベスピエールにピストルを撃つ場面の版画",
    },
    caption: {
      en: "The arrest of Robespierre at the Hôtel de Ville, engraved by Jean-Joseph Tassaert after Fulchran-Jean Harriet in the 1790s. It shows the gendarme's shot, one of two accounts of how Robespierre was wounded.",
      ja: "パリ市庁舎でのロベスピエールの逮捕を、フュルクラン＝ジャン・アリエの下絵をもとにジャン＝ジョゼフ・タサールが1790年代に版画にしたものです。描かれているのは憲兵が撃った場面ですが、ロベスピエールがどう傷を負ったかについては2つの説があり、これはその1つです。",
    },
  },
  {
    id: "robespierre-signature",
    file: "File:Appel à la section des Piques rédigé à l’hôtel de ville dans la nuit du 9 thermidor (27 juillet), la signature de Robesp, AUT328(1).jpg",
    alt: {
      en: "A handwritten sheet of paper with several signatures at the bottom, the last one only two letters long, beside a dark stain",
      ja: "下にいくつかの署名がある手書きの紙。最後の署名は2文字だけで、そばに黒っぽいしみがある",
    },
    caption: {
      en: "An appeal to the Piques section, written at the Hôtel de Ville that night. Robespierre's signature stops after two letters. Accounts differ on why he stopped and on what made the stain.",
      ja: "その夜パリ市庁舎で書かれた、ピック・セクションへのよびかけです。ロベスピエールの署名は2文字で止まっています。なぜ止まったのか、しみが何なのかについては説が分かれています。",
    },
  },
] as const satisfies readonly PhotoSpec[];
