import type { PhotoSpec } from "../types";

export const photos = [
  {
    id: "rn-francis-i",
    file: "File:François Ier Louvre.jpg",
    alt: {
      en: "Painted portrait of Francis I, a man with a dark beard in a wide-shouldered striped and gold-embroidered costume and a black hat trimmed with white feathers",
      ja: "フランソワ1世の肖像画。黒いひげの男性が、肩の張った縞模様の金の刺しゅう入りの服を着て、白い羽根飾りのある黒い帽子をかぶっている",
    },
    caption: {
      en: "Francis I, king from 1515 to 1547, painted by Jean Clouet around 1527 to 1530. The painting is in the Louvre.",
      ja: "1515年から1547年まで王だったフランソワ1世。ジャン・クルーエが1527〜1530年ごろに描きました。ルーヴル美術館の所蔵です。",
    },
  },
  {
    id: "rn-leonardo",
    file: "File:Francesco Melzi - Portrait of Leonardo.png",
    alt: {
      en: "Red chalk drawing of an old man in profile with long hair and a long beard",
      ja: "長い髪と長いひげの老人を横顔で描いた赤チョークの素描",
    },
    caption: {
      en: "Leonardo da Vinci in red chalk, around 1515 to 1517. It is attributed to his pupil Francesco Melzi, who went with him to France in 1516.",
      ja: "1515〜1517年ごろに赤チョークで描かれたレオナルド・ダ・ヴィンチ。弟子のフランチェスコ・メルツィの作とされています。メルツィは1516年、師とともにフランスへ移りました。",
    },
  },
  {
    id: "rn-mona-lisa",
    file: "File:Mona Lisa, by Leonardo da Vinci, from C2RMF retouched.jpg",
    alt: {
      en: "The Mona Lisa: a woman with folded hands and a slight smile in front of a hazy landscape",
      ja: "モナ・リザ。手を組んでかすかにほほえむ女性と、その後ろのかすんだ風景",
    },
    caption: {
      en: "Leonardo began the Mona Lisa in Florence around 1503 and brought it with him to France. It entered the collection of Francis I, which is why it hangs in the Louvre today.",
      ja: "レオナルドは1503年ごろフィレンツェで「モナ・リザ」を描き始め、フランスへ持ってきました。この絵はフランソワ1世のコレクションに入り、そのため今もルーヴル美術館にあります。",
    },
  },
  {
    id: "rn-chambord",
    file: "File:Chambord Castle Northwest facade.jpg",
    alt: {
      en: "Wide view of Chambord's long pale stone front with round towers, and a roof crowded with chimneys and spires",
      ja: "シャンボール城の白っぽい石の長い正面。丸い塔が並び、屋根には煙突や尖塔がひしめいている",
    },
    caption: {
      en: "Chambord's northwest front. Work began in September 1519 for Francis I, and later kings, including Louis XIV, added to it.",
      ja: "シャンボール城の北西側の正面。1519年9月、フランソワ1世の命で工事が始まり、ルイ14世など後の王たちも手を加えました。",
    },
  },
  {
    id: "rn-chambord-stairs",
    file: "File:Chambord Escalier.JPG",
    alt: {
      en: "The central stone staircase of Chambord seen from below, with a square pillar, open arches, and stone balustrades curving around it",
      ja: "下から見上げたシャンボール城の中央の石の階段。四角い柱のまわりを、開いたアーチと石の手すりが曲がりながら回っている",
    },
    caption: {
      en: "The double staircase at the center of the keep. The open arches let people on one flight see people on the other.",
      ja: "天守の中心にある二重らせん階段。アーチが開いているので、一方の階段にいる人から、もう一方の階段の人が見えます。",
    },
  },
  {
    id: "rn-chambord-core",
    file: "File:Chateau Chambord double-helix staircase.jpg",
    credit: "Daabomb101",
    alt: {
      en: "View straight up the hollow stone core of the staircase toward bright daylight at the top, with openings spiraling around it",
      ja: "階段の中央の空洞を真下から見上げた写真。上の明るい光に向かって、まわりの開口部がらせん状に続いている",
    },
    caption: {
      en: "Looking up the hollow core of the double staircase. Daylight comes in from the lantern tower on the roof.",
      ja: "二重らせん階段の中央の空洞を見上げたところ。屋根の明かり塔から日の光が入ってきます。",
    },
  },
  {
    id: "rn-calvin",
    file: "File:John Calvin Museum Catharijneconvent RMCC s84 cropped.png",
    alt: {
      en: "Painted portrait of John Calvin, a thin man with a long beard in a black cap, with a brown coat over a black robe",
      ja: "ジャン・カルヴァンの肖像画。黒い帽子をかぶり、黒い服の上に茶色の上着を着た、長いひげのやせた男性",
    },
    caption: {
      en: "John Calvin around 1550, by an unknown painter. Born at Noyon in northern France in 1509, he led the Protestant reform in Geneva.",
      ja: "1550年ごろのジャン・カルヴァン。作者はわかっていません。1509年に北フランスのノワイヨンで生まれ、ジュネーヴでプロテスタントの改革を率いました。",
    },
  },
  {
    id: "rn-catherine",
    file: "File:Catherine de Médicis - atelier de François Clouet.jpg",
    alt: {
      en: "Portrait of Catherine de' Medici, a woman in a black widow's dress and veil with a white ruff",
      ja: "カトリーヌ・ド・メディシスの肖像画。白いひだ襟のついた黒い喪服とベールの女性",
    },
    caption: {
      en: "Catherine de' Medici in a widow's black dress, from the workshop of François Clouet, painted after Henry II's death in 1559. She governed for her young son Charles IX.",
      ja: "黒い喪服を着たカトリーヌ・ド・メディシス。1559年にアンリ2世が亡くなった後、フランソワ・クルーエの工房で描かれました。彼女は幼い息子シャルル9世に代わって国を治めました。",
    },
  },
  {
    id: "rn-wassy",
    file: "File:Massacre de Vassy 1562 print by Hogenberg end of 16th century.jpg",
    alt: {
      en: "Hand-colored print of armed men attacking a crowd inside and around a barn, with a church in the background",
      ja: "武装した男たちが納屋の中と周りの人々を襲う様子を描いた、手で色をつけた版画。奥に教会が見える",
    },
    caption: {
      en: "The massacre at Wassy on 1 March 1562, in a print by Frans Hogenberg from the late 16th century.",
      ja: "1562年3月1日のヴァシーの虐殺。16世紀後半のフランス・ホーヘンベルフの版画です。",
    },
  },
  {
    id: "rn-bartholomew",
    file: "File:La masacre de San Bartolomé, por François Dubois.jpg",
    alt: {
      en: "Painting of a Paris street scene full of soldiers killing people, with bodies on the ground and in the river",
      ja: "兵士たちが人々を殺している、パリの街の絵。地面や川に遺体がある",
    },
    caption: {
      en: "The Saint Bartholomew's Day massacre, by François Dubois, a Protestant painter who fled to Switzerland. No one knows whether he saw it himself. He put several places in Paris into one scene. The painting is in the Musée cantonal des Beaux-Arts in Lausanne.",
      ja: "サン・バルテルミの虐殺。スイスへ逃れたプロテスタントの画家フランソワ・デュボワの作品です。彼が実際に事件を見たかどうかはわかっていません。パリのいくつもの場所を1つの場面にまとめて描いています。ローザンヌのヴォー州立美術館の所蔵です。",
    },
  },
  {
    id: "rn-henry-iv",
    file: "File:Frans Pourbus the Younger (Antwerp 1569 - Paris 1622) - Henri IV, King of France (1553-1610) - RCIN 402972 - Royal Collection.jpg",
    alt: {
      en: "Portrait of Henry IV, a smiling man with gray hair and a white beard, wearing black with a large white ruff",
      ja: "アンリ4世の肖像画。大きな白いひだ襟と黒い服の、白髪まじりの髪と白いひげでほほえむ男性",
    },
    caption: {
      en: "Henry IV, painted by Frans Pourbus the Younger in 1610, the year he was killed. It belongs to the British Royal Collection.",
      ja: "アンリ4世。暗殺された1610年に、フランス・プルビュス（子）が描きました。イギリス王室コレクションの所蔵です。",
    },
  },
  {
    id: "rn-edict",
    file: "File:Edit de Nantes Avril 1598.jpg",
    credit: "Archives nationales (France)",
    alt: {
      en: "First page of a handwritten document in French on old paper, starting with a large looping letter H",
      ja: "古い紙に書かれたフランス語の手書きの文書の1ページ目。大きな飾り文字のHから始まる",
    },
    caption: {
      en: "The first page of the Edict of Nantes, signed in April 1598. It begins with Henry IV's name and titles.",
      ja: "1598年4月に署名されたナントの勅令の1ページ目。アンリ4世の名と称号から始まります。",
    },
  },
  {
    id: "lx-louis-xiv",
    file: "File:Louis XIV of France.jpg",
    alt: {
      en: "Full-length portrait of Louis XIV in a long blue robe covered with gold lilies and lined with white ermine, wearing a long curly wig",
      ja: "金のユリの紋が散りばめられ、白いアーミンの毛皮で裏打ちされた青く長いマントをまとい、長い巻き毛のかつらをつけたルイ14世の全身像",
    },
    caption: {
      en: "Louis XIV in his coronation robes, painted by Hyacinthe Rigaud in 1701, when the king was about 63. It is in the Louvre.",
      ja: "戴冠式の衣装を着たルイ14世。1701年、王が63歳ごろのときにイアサント・リゴーが描きました。ルーヴル美術館の所蔵です。",
    },
  },
  {
    id: "lx-richelieu",
    file: "File:Cardinal de Richelieu mg 0053.jpg",
    alt: {
      en: "Portrait of Cardinal Richelieu in profile, with a gray beard, a red cap and red robes, a wide white collar, and a blue sash",
      ja: "横顔のリシュリュー枢機卿の肖像画。白いひげで、赤い帽子と赤い衣、白く広い襟、青い綬をつけている",
    },
    caption: {
      en: "Cardinal Richelieu, chief minister of Louis XIII from 1624 to 1642, painted by Philippe de Champaigne.",
      ja: "1624年から1642年までルイ13世の宰相だったリシュリュー枢機卿。フィリップ・ド・シャンパーニュが描きました。",
    },
  },
  {
    id: "lx-mazarin",
    file: "File:Cardinal Mazarin by Pierre Mignard (Musée Condé).jpg",
    alt: {
      en: "Portrait of Cardinal Mazarin, a man with a mustache and small beard, in a red cardinal's cap and cape",
      ja: "口ひげと小さなあごひげのマザラン枢機卿の肖像画。赤い枢機卿の帽子とケープをつけている",
    },
    caption: {
      en: "Cardinal Mazarin, born in Italy, chief minister from 1642 until his death in 1661, painted by Pierre Mignard around 1658 to 1660.",
      ja: "イタリア生まれのマザラン枢機卿。1642年から1661年に亡くなるまで宰相をつとめました。ピエール・ミニャールが1658〜1660年ごろに描きました。",
    },
  },
  {
    id: "lx-louis-1648",
    file: "File:Louis XIV 1648 Henri Testelin.jpg",
    alt: {
      en: "Portrait of the boy king Louis XIV in a royal robe covered with gold lilies and lined with ermine, holding a laurel branch and a scepter",
      ja: "金のユリの紋とアーミンの毛皮の王の衣装を着て、月桂樹の枝と王笏を持つ少年王ルイ14世の肖像画",
    },
    caption: {
      en: "Louis XIV at 9 or 10 in royal robes, in a portrait by Henri Testelin dated 1648, the year the Fronde began.",
      ja: "王の衣装を着た9〜10歳のルイ14世。フロンドの乱が始まった1648年の年記のある、アンリ・テストランの肖像画です。",
    },
  },
  {
    id: "lx-fronde",
    file: "File:Combat de deux cavaliers lors de la Fronde, faubourg Saint-Antoine, sous les murs de la Bastille.jpg",
    alt: {
      en: "Painting of horsemen firing pistols at each other below a high wall, with the towers of the Bastille behind them",
      ja: "高い城壁の下で騎兵たちがピストルを撃ち合い、奥にバスティーユの塔が見える絵",
    },
    caption: {
      en: "Horsemen fight below the walls of the Bastille in Paris during the Fronde, painted by an unknown artist in the 17th century.",
      ja: "フロンドの乱のさなか、パリのバスティーユの城壁の下で戦う騎兵たち。17世紀の作者不明の絵です。",
    },
  },
  {
    id: "lx-colbert",
    file: "File:Colbert1666.jpg",
    alt: {
      en: "Portrait of Jean-Baptiste Colbert, a man with long dark hair in a black cloak and a white lace collar, holding a letter",
      ja: "黒いマントと白いレースの襟をつけ、手紙を持つ、長い黒髪のジャン＝バティスト・コルベールの肖像画",
    },
    caption: {
      en: "Jean-Baptiste Colbert, painted by Philippe de Champaigne in 1655. The son of a merchant, he ran Louis XIV's finances from 1665 until his death in 1683. The painting is in the Metropolitan Museum of Art in New York.",
      ja: "1655年にフィリップ・ド・シャンパーニュが描いたジャン＝バティスト・コルベール。商人の息子で、1665年から1683年に亡くなるまでルイ14世の財政を取り仕切りました。ニューヨークのメトロポリタン美術館の所蔵です。",
    },
  },
  {
    id: "lx-versailles-1668",
    file: "File:Chateau de Versailles 1668 Pierre Patel.jpg",
    alt: {
      en: "Painting of the palace of Versailles seen from above, with avenues, gardens, and carriages arriving",
      ja: "上から見たヴェルサイユ宮殿の絵。並木道と庭園があり、馬車が到着している",
    },
    caption: {
      en: "Versailles around 1668, painted by Pierre Patel. Louis XIV later enlarged it many times, and the court moved there on 6 May 1682.",
      ja: "1668年ごろのヴェルサイユ。ピエール・パテルが描きました。ルイ14世はその後何度も宮殿を広げ、1682年5月6日に宮廷がここへ移りました。",
    },
  },
  {
    id: "lx-versailles-aerial",
    file: "File:Vue aérienne du domaine de Versailles par ToucanWings - Creative Commons By Sa 3.0 - 073.jpg",
    alt: {
      en: "Aerial photo of the palace of Versailles today, with its courtyards, long wings, and gardens",
      ja: "現在のヴェルサイユ宮殿の航空写真。中庭、長い翼棟、庭園が見える",
    },
    caption: {
      en: "Versailles from the air in 2013. The palace was the seat of the court and the government from 1682 to 1789, apart from the years 1715 to 1722.",
      ja: "2013年に空から見たヴェルサイユ。1715〜1722年を除き、1682年から1789年まで宮廷と政府がここに置かれました。",
    },
  },
  {
    id: "lx-hall-of-mirrors",
    file: "File:Chateau Versailles Galerie des Glaces.jpg",
    alt: {
      en: "The Hall of Mirrors, a long gallery with mirrors on one side, windows on the other, chandeliers, and a painted ceiling",
      ja: "鏡の間。片側に鏡、反対側に窓が並び、シャンデリアと天井画のある長い回廊",
    },
    caption: {
      en: "The Hall of Mirrors, built from 1678 to 1684. Its 357 mirrors face the windows. Charles Le Brun's ceiling paintings show Louis XIV's reign and victories.",
      ja: "1678年から1684年にかけて造られた鏡の間。357枚の鏡が窓と向かい合っています。シャルル・ル・ブランの天井画は、ルイ14世の治世と勝利を描いています。",
    },
  },
  {
    id: "lx-dragoon",
    file: "File:Le Dragon missionnaire.jpg",
    alt: {
      en: "Hand-colored print of a soldier pointing a musket at a man in a red coat, who signs a paper on a drum",
      ja: "赤い上着の男が太鼓の上の紙に署名し、兵士が銃をつきつけている、手で色をつけた版画",
    },
    caption: {
      en: "\"The missionary dragoon\" forces a Protestant to sign his conversion. Godefroy Engelmann copied it in the 19th century from a drawing made in 1686. In the dragonnades, the king lodged soldiers in Protestant homes until the families converted.",
      ja: "「伝道する竜騎兵」がプロテスタントに改宗の署名をさせています。1686年の素描を、19世紀にゴドフロワ・エンゲルマンが写した版画です。竜騎兵の迫害（ドラゴナード）では、王はプロテスタントの家に兵士を泊まらせ、家族が改宗するまで居座らせました。",
    },
  },
  {
    id: "rv-voltaire",
    file: "File:Nicolas de Largillière, François-Marie Arouet dit Voltaire (vers 1724-1725) -001.jpg",
    alt: {
      en: "Portrait of the young Voltaire, smiling slightly, in a long gray curled wig and a blue velvet coat",
      ja: "長い灰色の巻き毛のかつらと青いビロードの上着の、かすかにほほえむ若いヴォルテールの肖像画",
    },
    caption: {
      en: "Voltaire at about 30, painted by Nicolas de Largillière around 1724 to 1725.",
      ja: "30歳ごろのヴォルテール。ニコラ・ド・ラルジリエールが1724〜1725年ごろに描きました。",
    },
  },
  {
    id: "rv-montesquieu",
    file: "File:Montesquieu 1.png",
    alt: {
      en: "Portrait of Montesquieu in profile in an oval frame, wearing a golden robe like a Roman",
      ja: "楕円の枠の中に、ローマ人のような金色の衣をまとった横顔のモンテスキューが描かれた肖像画",
    },
    caption: {
      en: "Montesquieu in profile, by an unknown painter, copied from a medal that Jacques-Antoine Dassier made of him in 1753. The date 1728 on it is not the year it was painted. It is at Versailles.",
      ja: "横顔のモンテスキュー。作者はわかっていませんが、ジャック＝アントワーヌ・ダシエが1753年に作ったメダルをもとに描かれました。絵にある1728という数字は、描かれた年ではありません。ヴェルサイユ宮殿の所蔵です。",
    },
  },
  {
    id: "rv-rousseau",
    file: "File:Maurice Quentin de La Tour - Portrait of Jean-Jacques Rousseau - adjusted.jpg",
    credit: "Maurice Quentin de La Tour",
    alt: {
      en: "Pastel portrait of Jean-Jacques Rousseau, a smiling man in a powdered wig and brown coat",
      ja: "白いかつらと茶色の上着で、ほほえむジャン＝ジャック・ルソーのパステル画",
    },
    caption: {
      en: "Jean-Jacques Rousseau in a pastel by Maurice Quentin de La Tour, 1753.",
      ja: "モーリス・カンタン・ド・ラ・トゥールが1753年に描いた、ジャン＝ジャック・ルソーのパステル画。",
    },
  },
  {
    id: "rv-encyclopedie",
    file: "File:Encyclopedie de D'Alembert et Diderot - Premiere Page - ENC 1-NA5.jpg",
    credit: "Denis Diderot and Jean le Rond d'Alembert, editors",
    alt: {
      en: "Printed title page of the Encyclopédie in French, with a small engraved emblem",
      ja: "フランス語で印刷された『百科全書』の扉。小さな版画の紋章がある",
    },
    caption: {
      en: "The title page of the first volume of the Encyclopédie, 1751, edited by Denis Diderot and Jean le Rond d'Alembert. By 1772 it had 17 volumes of articles and 11 volumes of pictures.",
      ja: "1751年に出た『百科全書』第1巻の扉。編集はドニ・ディドロとジャン・ル・ロン・ダランベールです。1772年までに、本文17巻と図版11巻がそろいました。",
    },
  },
  {
    id: "rv-louis-xvi",
    file: "File:Antoine-François Callet - Louis XVI, roi de France et de Navarre (1754-1793), revêtu du grand costume royal en 1779 - Google Art Project.jpg",
    alt: {
      en: "Full-length portrait of Louis XVI in a violet robe with gold lilies and white ermine, holding a scepter",
      ja: "金のユリの紋と白いアーミンの毛皮の紫のマントを着て、王笏を持つルイ16世の全身像",
    },
    caption: {
      en: "Louis XVI in his coronation robes, painted by Antoine-François Callet in 1778 to 1779. He became king in 1774, at 19.",
      ja: "戴冠式の衣装のルイ16世。アントワーヌ＝フランソワ・カレが1778〜1779年に描きました。彼は1774年、19歳で王になりました。",
    },
  },
  {
    id: "rv-marie-antoinette",
    file: "File:Louise Elisabeth Vigée-Lebrun - Marie-Antoinette dit « à la Rose » - Google Art Project.jpg",
    alt: {
      en: "Portrait of Marie Antoinette in a blue-gray silk dress with a tall powdered hairstyle, holding a rose",
      ja: "青みがかった灰色の絹のドレスを着て、髪を高く結い、バラを持つマリー・アントワネットの肖像画",
    },
    caption: {
      en: "Queen Marie Antoinette, painted by Élisabeth Vigée Le Brun in 1783. Born in Austria, she married the future Louis XVI in 1770.",
      ja: "王妃マリー・アントワネット。エリザベート・ヴィジェ・ル・ブランが1783年に描きました。オーストリアに生まれ、1770年に後のルイ16世と結婚しました。",
    },
  },
  {
    id: "rv-estates-general",
    file: "File:Couder Stati generali.jpg",
    alt: {
      en: "Painting of a huge hall filled with deputies in black and in bright robes, with the king on a raised throne at the upper left",
      ja: "黒い服や色あざやかな衣の議員でいっぱいの巨大な広間の絵。左上の高い玉座に王がいる",
    },
    caption: {
      en: "The opening of the Estates-General at Versailles on 5 May 1789, painted by Auguste Couder in 1839, fifty years later.",
      ja: "1789年5月5日、ヴェルサイユでの全国三部会の開会。50年後の1839年に、オーギュスト・クデールが描きました。",
    },
  },
  {
    id: "rv-tennis-court",
    file: "File:Le Serment du Jeu de paume.jpg",
    alt: {
      en: "Drawing of a crowd of deputies raising their arms to swear an oath in a large bare hall, with a man standing on a table in the middle",
      ja: "がらんとした大きな広間で、議員たちが腕を上げて誓う様子の素描。中央で1人の男が机の上に立っている",
    },
    caption: {
      en: "The Tennis Court Oath of 20 June 1789, drawn by Jacques-Louis David in 1791 for a large painting he never finished.",
      ja: "1789年6月20日の球戯場の誓い。ジャック＝ルイ・ダヴィドが1791年に、完成しなかった大作のために描いた素描です。",
    },
  },
  {
    id: "rv-bastille",
    file: "File:Prise de la Bastille.jpg",
    alt: {
      en: "Watercolor of the Bastille's dark towers wrapped in smoke, with a crowd and soldiers in front",
      ja: "煙に包まれたバスティーユの黒っぽい塔と、その前の群衆と兵士を描いた水彩画",
    },
    caption: {
      en: "The storming of the Bastille on 14 July 1789, in a watercolor by Jean-Pierre Houël from the same year. In the center, the crowd seizes the governor, Bernard-René de Launay.",
      ja: "1789年7月14日のバスティーユ襲撃。同じ年にジャン＝ピエール・ウエルが描いた水彩画です。中央では、群衆が司令官ベルナール＝ルネ・ド・ローネーを捕らえています。",
    },
  },
  {
    id: "rv-declaration",
    file: "File:Le Barbier Dichiarazione dei diritti dell'uomo.jpg",
    alt: {
      en: "Painting of the Declaration's articles written in gold on two dark stone tablets, with a woman holding broken chains and a winged figure above",
      ja: "2枚の黒い石板に金色の文字で書かれた人権宣言の条文の絵。上には断ち切られた鎖を持つ女性と、翼のある人物が描かれている",
    },
    caption: {
      en: "The Declaration of the Rights of Man and of the Citizen, painted by Jean-Jacques-François Le Barbier around 1789 as two stone tablets, like the tablets of Moses. It is in the Musée Carnavalet in Paris.",
      ja: "ジャン＝ジャック＝フランソワ・ル・バルビエが1789年ごろに描いた人権宣言。モーセの十戒の石板のように、2枚の石板に書かれています。パリのカルナヴァレ博物館の所蔵です。",
    },
  },
  {
    id: "rv-gouges",
    file: "File:Olympe de Gouges.jpg",
    alt: {
      en: "Watercolor of a woman with tall powdered hair in a pale blue dress and white shawl, seated in an armchair with a book in her hand",
      ja: "高く結った白い髪に淡い青のドレスと白い肩掛けの女性が、本を手にひじかけ椅子に座っている水彩画",
    },
    caption: {
      en: "Olympe de Gouges in a watercolor by an unknown artist, now in the Louvre. She wrote the Declaration of the Rights of Woman and of the Female Citizen in 1791 and was guillotined on 3 November 1793.",
      ja: "作者不明の水彩画に描かれたオランプ・ド・グージュ。今はルーヴル美術館にあります。彼女は1791年に「女性および女性市民の権利宣言」を書き、1793年11月3日にギロチンで処刑されました。",
    },
  },
  {
    id: "rv-robespierre",
    file: "File:Robespierre.jpg",
    alt: {
      en: "Portrait of Maximilien Robespierre, a young man in a powdered wig, a striped coat, and a white cravat",
      ja: "白いかつら、縞の上着、白いクラヴァットのマクシミリアン・ロベスピエールの肖像画",
    },
    caption: {
      en: "Maximilien Robespierre around 1790, by an unknown painter. A lawyer from Arras, he was the best-known member of the Committee of Public Safety during the Terror. The painting is in the Musée Carnavalet.",
      ja: "1790年ごろのマクシミリアン・ロベスピエール。作者はわかっていません。アラスの弁護士で、恐怖政治の時代には公安委員会でいちばんよく知られた委員でした。カルナヴァレ博物館の所蔵です。",
    },
  },
  {
    id: "rv-execution",
    file: "File:Execution of Louis XVI.jpg",
    alt: {
      en: "Engraving of a guillotine on a platform in a huge square, surrounded by rows of soldiers and a crowd",
      ja: "広い広場の台の上のギロチンと、それを囲む兵士の列と群衆を描いた版画",
    },
    caption: {
      en: "The execution of Louis XVI on 21 January 1793, in today's Place de la Concorde. Engraving by Isidore-Stanislas Helman after Charles Monnet, 1794.",
      ja: "1793年1月21日、現在のコンコルド広場でのルイ16世の処刑。シャルル・モネの原画をもとに、イジドール＝スタニスラス・エルマンが1794年に作った版画です。",
    },
  },
  {
    id: "rv-brumaire",
    file: "File:Bouchot - Le general Bonaparte au Conseil des Cinq-Cents.jpg",
    alt: {
      en: "Painting of General Bonaparte in uniform, surrounded by angry deputies in red robes and shielded by soldiers",
      ja: "軍服のボナパルト将軍が、赤い衣の怒った議員たちに囲まれ、兵士に守られている絵",
    },
    caption: {
      en: "General Bonaparte in the Council of Five Hundred at Saint-Cloud on 10 November 1799, painted by François Bouchot in 1840. Deputies shouted at him and shoved him, and soldiers then cleared the hall.",
      ja: "1799年11月10日、サン・クルーの五百人会に乗りこんだボナパルト将軍。1840年にフランソワ・ブーショが描きました。議員たちは彼をどなりつけて押しのけ、その後、兵士が議場から議員を追い出しました。",
    },
  },
] as const satisfies readonly PhotoSpec[];
