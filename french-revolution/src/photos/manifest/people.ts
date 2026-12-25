import type { PhotoSpec } from "../types";

/** One portrait per person in src/people/people.ts. Captions name the artist and year when Commons gives them. */
export const photos = [
  {
    id: "portrait-louis-xvi",
    file: "File:Louis XVI painting by Joseph-Siffred Duplessis (détail) Versailles.jpg",
    alt: {
      en: "Louis XVI in a powdered wig, with a blue sash and a silver star on his coat",
      ja: "髪粉をふったかつらをつけ、青い綬と銀の星章を身につけたルイ16世",
    },
    caption: {
      en: "Joseph-Siffred Duplessis painted the king around 1775, the year after he came to the throne.",
      ja: "ジョゼフ＝シフレド・デュプレシが1775年ごろに描いた国王です。即位の翌年にあたります。",
    },
  },
  {
    id: "portrait-marie-antoinette",
    file: "File:Louise Elisabeth Vigée-Lebrun - Marie-Antoinette dit « à la Rose » - Google Art Project.jpg",
    alt: {
      en: "Marie Antoinette in a blue-grey silk dress and a feathered hat, holding a rose",
      ja: "青みがかった灰色の絹のドレスに羽根飾りの帽子をつけ、バラを持つマリー・アントワネット",
    },
    caption: {
      en: "Élisabeth Vigée Le Brun painted the queen holding a rose in 1783.",
      ja: "エリザベート・ヴィジェ＝ル・ブランが1783年に描いた、バラを持つ王妃です。",
    },
  },
  {
    id: "portrait-louis-xvii",
    file: "File:Louis Charles of France5.jpg",
    alt: {
      en: "A boy with light brown hair in a blue jacket and a white lace collar, in an oval gilt frame",
      ja: "青い上着に白いレースの襟をつけた明るい茶色の髪の少年。楕円形の金色の額に入っている",
    },
    caption: {
      en: "Alexander Kucharsky painted the king's son in 1792 or 1793.",
      ja: "アレクサンデル・クハルスキが1792年か1793年に描いた国王の息子です。",
    },
  },
  {
    id: "portrait-turgot",
    file: "File:Joseph Ducreux - Portrait of Anne Robert Jacques Turgot, Controller-General of France.jpg",
    alt: {
      en: "Turgot in a grey wig and a dark coat with a lace cravat, in an oval",
      ja: "灰色のかつらに暗い色の上着、レースの襟飾りをつけたテュルゴー。楕円形の画面",
    },
    caption: {
      en: "Joseph Ducreux painted this portrait of Turgot.",
      ja: "ジョゼフ・デュクルーが描いたテュルゴーの肖像画です。",
    },
  },
  {
    id: "portrait-necker",
    file: "File:Necker, Jacques, par Boillet, BNF Gallica.jpg",
    alt: {
      en: "Colored engraving of Necker in a brown coat, in an oval above a line of text",
      ja: "茶色の上着を着たネッケルの彩色版画。楕円形の枠の下に文字がある",
    },
    caption: {
      en: "Colored engraving by Boillet, 1789. The text under it calls Necker minister of state and director-general of finances.",
      ja: "ボワイエによる1789年の彩色版画です。下の文字は、ネッケルを国務大臣・財務長官と呼んでいます。",
    },
  },
  {
    id: "portrait-calonne",
    file: "File:Vigée-Lebrun, Elisabeth-Louise - Charles-Alexandre de Calonne (1734-1802) - Google Art Project.jpg",
    alt: {
      en: "Calonne seated at a desk with papers and quills, in a dark blue coat, with a red curtain behind him",
      ja: "紺色の上着を着て、書類と羽根ペンののった机に向かうカロンヌ。後ろに赤いカーテンがある",
    },
    caption: {
      en: "Élisabeth Vigée Le Brun painted Calonne at his desk in 1784, while he was controller-general of finances.",
      ja: "エリザベート・ヴィジェ＝ル・ブランが1784年に描いた、机に向かうカロンヌです。財務総監を務めていたころです。",
    },
  },
  {
    id: "portrait-brienne",
    file: "File:Et.ne Ch.es de Lomenie-de Brienne, - Archevêque de Toulouse, - Principal Ministre d'État, et Chef du - Conseil Royal des Finances, - estampe - P. Cossard pinx. ; (gravé par Jean-François Janinet) - btv1b10026961p.jpg",
    alt: {
      en: "Colored engraving of Loménie de Brienne in a pink bishop's robe, in an oval above his coat of arms",
      ja: "ピンク色の司教服を着たロメニー・ド・ブリエンヌの彩色版画。楕円形の枠の下に紋章がある",
    },
    caption: {
      en: "Colored engraving by Jean-François Janinet after a painting by P. Cossard, 1787. The text names him archbishop of Toulouse and principal minister of state.",
      ja: "P・コサールの絵をもとにジャン＝フランソワ・ジャニネが作った1787年の彩色版画です。文字は、彼をトゥールーズ大司教・宰相と呼んでいます。",
    },
  },
  {
    id: "portrait-sieyes",
    file: "File:Emmanuel Joseph Sieyès, by Jacques Louis David.jpg",
    alt: {
      en: "Sieyès seated in a dark coat, with short curly reddish hair",
      ja: "暗い色の上着を着て座る、赤みがかった短い巻き毛のシエイエス",
    },
    caption: {
      en: "Jacques-Louis David painted Sieyès in 1817, long after the Revolution.",
      ja: "ジャック＝ルイ・ダヴィッドが1817年に描いたシエイエスです。革命から長い年月がたったあとの姿です。",
    },
  },
  {
    id: "portrait-mirabeau",
    file: "File:Mirabeau par Joseph Boze.jpg",
    alt: {
      en: "Mirabeau, a broad-faced man with a large powdered wig, in a dark coat and white cravat",
      ja: "大きな髪粉のかつらをつけ、暗い色の上着に白い襟飾りをつけた、顔の大きなミラボー",
    },
    caption: {
      en: "Joseph Boze painted this portrait of Mirabeau in the late 18th century. It is in the Musée Granet in Aix-en-Provence.",
      ja: "ジョゼフ・ボーズが18世紀後半に描いたミラボーの肖像画です。エクス＝アン＝プロヴァンスのグラネ美術館にあります。",
    },
  },
  {
    id: "portrait-lafayette",
    file: "File:La Fayette by Weyler.jpg",
    alt: {
      en: "Lafayette in a blue uniform with a red collar and gold epaulettes, in an oval",
      ja: "赤い襟と金の肩章のついた青い軍服を着たラファイエット。楕円形の画面",
    },
    caption: {
      en: "Jean-Baptiste Weyler painted Lafayette in uniform some time before 1791.",
      ja: "ジャン＝バティスト・ヴェイレールが1791年より前に描いた、軍服姿のラファイエットです。",
    },
  },
  {
    id: "portrait-bailly",
    file: "File:Jean Sylvain Bailly, Maire de Paris.png",
    alt: {
      en: "Bailly in a white wig and a black coat with a white lace cravat",
      ja: "白いかつらに黒い上着、白いレースの襟飾りをつけたバイイ",
    },
    caption: {
      en: "Jean-Laurent Mosnier painted Bailly in 1789, the year he became mayor of Paris.",
      ja: "ジャン＝ローラン・モニエが1789年に描いたバイイです。パリ市長になった年です。",
    },
  },
  {
    id: "portrait-olympe-de-gouges",
    file: "File:Olympe de Gouges.png",
    alt: {
      en: "Olympe de Gouges with grey powdered hair and a white shawl",
      ja: "髪粉で灰色になった髪に白いショールをかけたオランプ・ド・グージュ",
    },
    caption: {
      en: "A portrait from the late 18th century, credited to Alexander Kucharsky.",
      ja: "18世紀後半の肖像画で、アレクサンデル・クハルスキの作とされています。",
    },
  },
  {
    id: "portrait-robespierre",
    file: "File:Robespierre.jpg",
    alt: {
      en: "Robespierre in a powdered wig and a striped jacket with a high collar",
      ja: "髪粉をふったかつらをつけ、高い襟の縞模様の上着を着たロベスピエール",
    },
    caption: {
      en: "A portrait by an unknown painter from about 1790, now in the Musée Carnavalet in Paris.",
      ja: "作者不明の1790年ごろの肖像画です。パリのカルナヴァレ博物館にあります。",
    },
  },
  {
    id: "portrait-danton",
    file: "File:Anonyme - Portrait de Georges Danton (1759-1794), orateur et homme politique - P712 - musée Carnavalet.jpg",
    alt: {
      en: "Danton, a heavy-set man in a powdered wig, a dark coat and a white cravat",
      ja: "髪粉をふったかつらをつけ、暗い色の上着に白い襟飾りをつけた、がっしりした体格のダントン",
    },
    caption: {
      en: "A portrait by an unknown painter from 1790, now in the Musée Carnavalet in Paris.",
      ja: "作者不明の1790年の肖像画です。パリのカルナヴァレ博物館にあります。",
    },
  },
  {
    id: "portrait-marat",
    file: "File:Jean-Paul Marat portre.jpg",
    alt: {
      en: "Marat with untidy dark hair and a white scarf tied loosely at his neck, in a coat with a spotted fur collar",
      ja: "乱れた黒髪で、首に白いスカーフをゆるく巻き、斑点のある毛皮の襟の上着を着たマラ",
    },
    caption: {
      en: "Joseph Boze painted Marat in 1793, the year he was killed.",
      ja: "ジョゼフ・ボーズが1793年に描いたマラです。殺害された年です。",
    },
  },
  {
    id: "portrait-corday",
    file: "File:Charlotte Corday.PNG",
    alt: {
      en: "Charlotte Corday in a white bonnet and a white shawl",
      ja: "白い帽子をかぶり、白いショールをかけたシャルロット・コルデー",
    },
    caption: {
      en: "Jean-Jacques Hauer painted this portrait of Corday in 1793 or 1794.",
      ja: "ジャン＝ジャック・オエールが1793年か1794年に描いたコルデーの肖像画です。",
    },
  },
  {
    id: "portrait-saint-just",
    file: "File:Saint-Just-French anon-MBA Lyon 1955-2-IMG 0450.jpg",
    alt: {
      en: "Saint-Just, a young man with dark curly hair and a high white cravat",
      ja: "黒い巻き毛で、白い襟飾りを高く巻いた若者のサン＝ジュスト",
    },
    caption: {
      en: "A portrait from 1793 in the Musée des Beaux-Arts de Lyon. Some sources credit it to Pierre-Paul Prud'hon.",
      ja: "リヨン美術館にある1793年の肖像画です。ピエール＝ポール・プリュードンの作とする資料もあります。",
    },
  },
  {
    id: "portrait-desmoulins",
    file: "File:Camille Desmoulins, Musée Carnavalet.jpg",
    alt: {
      en: "Desmoulins with long dark hair, in a grey coat and a white cravat, in an oval",
      ja: "長い黒髪で、灰色の上着に白い襟飾りをつけたデムーラン。楕円形の画面",
    },
    caption: {
      en: "A portrait by an unknown painter from 1790, now in the Musée Carnavalet in Paris.",
      ja: "作者不明の1790年の肖像画です。パリのカルナヴァレ博物館にあります。",
    },
  },
  {
    id: "portrait-hebert",
    file: "File:Jacques René Hébert. G.35262.jpg",
    alt: {
      en: "Engraving of Hébert in profile, in an oval above several lines of text",
      ja: "横顔のエベールの版画。楕円形の枠の下に数行の文字がある",
    },
    caption: {
      en: "Engraving by Edme Bovinet from a drawing by François Bonneville.",
      ja: "フランソワ・ボヌヴィルの素描をもとに、エドム・ボヴィネが彫った版画です。",
    },
  },
  {
    id: "portrait-brissot",
    file: "File:François Bonneville - Portrait de Jacques-Pierre Brissot de Warville (1754-1793), journaliste et conventionnel - P2608 - Musée Carnavalet.jpg",
    alt: {
      en: "Brissot with short dark hair, in a dark coat and a striped cravat, in an oval",
      ja: "短い黒髪で、暗い色の上着に縞模様の襟飾りをつけたブリソ。楕円形の画面",
    },
    caption: {
      en: "François Bonneville painted Brissot in 1790. The portrait is in the Musée Carnavalet in Paris.",
      ja: "フランソワ・ボヌヴィルが1790年に描いたブリソです。パリのカルナヴァレ博物館にあります。",
    },
  },
  {
    id: "portrait-madame-roland",
    file: "File:Madame Roland Conciergerie.jpg",
    alt: {
      en: "Drawing of Madame Roland in profile, with curled grey hair and a white shawl, in an oval",
      ja: "灰色の巻き髪に白いショールをかけたロラン夫人の横顔の素描。楕円形の枠",
    },
    caption: {
      en: "A drawing by an unknown artist from 1793. Its title says it was drawn in the Conciergerie prison in Paris.",
      ja: "作者不明の1793年の素描です。題名には、パリのコンシェルジュリー監獄で描いたとあります。",
    },
  },
  {
    id: "portrait-condorcet",
    file: "File:Nicolas de Condorcet.PNG",
    alt: {
      en: "Condorcet with white powdered hair, in a green coat, in an oval",
      ja: "髪粉をふった白い髪で、緑色の上着を着たコンドルセ。楕円形の画面",
    },
    caption: {
      en: "A portrait by an unknown painter from between 1789 and 1794. It was once credited to Jean-Baptiste Greuze.",
      ja: "作者不明の1789〜1794年ごろの肖像画です。かつてはジャン＝バティスト・グルーズの作とされていました。",
    },
  },
  {
    id: "portrait-couthon",
    file: "File:François Bonneville - Portrait présumé de Georges Couthon (1755-1794), conventionnel - P16 - Musée Carnavalet.jpg",
    alt: {
      en: "A man with a blond wig, a red waistcoat and a dark coat",
      ja: "金色のかつらをつけ、赤いベストに暗い色の上着を着た男性",
    },
    caption: {
      en: "François Bonneville, 1790. The Musée Carnavalet calls it a presumed portrait of Couthon, so the sitter is not certain.",
      ja: "フランソワ・ボヌヴィル作、1790年。カルナヴァレ博物館はクートンと推定される肖像画としており、モデルは確かではありません。",
    },
  },
  {
    id: "portrait-carnot",
    file: "File:Lazare-Carnot-par-Boilly.jpg",
    alt: {
      en: "Carnot with untidy grey hair, in a dark coat and a white cravat",
      ja: "乱れた灰色の髪で、暗い色の上着に白い襟飾りをつけたカルノー",
    },
    caption: {
      en: "Louis-Léopold Boilly painted Carnot in 1813, twenty years after he joined the Committee of Public Safety.",
      ja: "ルイ＝レオポール・ボワイーが1813年に描いたカルノーです。公安委員会に入ってから20年後の姿です。",
    },
  },
  {
    id: "portrait-tallien",
    file: "File:Talien. sic, G.40052.jpg",
    alt: {
      en: "Engraving of Tallien in a powdered wig, a high collar and a cravat",
      ja: "髪粉をふったかつらに高い襟と襟飾りをつけたタリアンの版画",
    },
    caption: {
      en: "Engraving by Louis-Paul-Pierre Dumont after a drawing by an unknown artist. Dumont was born in 1822, after Tallien died, so he copied an older image.",
      ja: "作者不明の素描をもとに、ルイ＝ポール＝ピエール・デュモンが彫った版画です。デュモンはタリアンの死後の1822年に生まれたので、古い肖像を写したものです。",
    },
  },
  {
    id: "portrait-barras",
    file: "File:Compagnie M Paul Barras.jpg",
    alt: {
      en: "Engraving of Barras in a plumed hat and a wide lace collar, in an oval",
      ja: "羽根飾りの帽子をかぶり、幅の広いレースの襟をつけたバラスの版画。楕円形の枠",
    },
    caption: {
      en: "Engraving by Jean-Baptiste Compagnie after François Bonneville, 1796. The text calls Barras a member of the Executive Directory.",
      ja: "フランソワ・ボヌヴィルの原画をもとにジャン＝バティスト・コンパニーが作った1796年の版画です。文字は、バラスを総裁政府の一員と呼んでいます。",
    },
  },
  {
    id: "portrait-babeuf",
    file: "File:François-Noël Babeuf.jpg",
    alt: {
      en: "Engraving of Babeuf in a tall hat, in an oval above his name",
      ja: "背の高い帽子をかぶったバブーフの版画。楕円形の枠の下に名前がある",
    },
    caption: {
      en: "Engraving by François Bonneville, 1794.",
      ja: "フランソワ・ボヌヴィルによる1794年の版画です。",
    },
  },
  {
    id: "portrait-talleyrand",
    file: "File:Talleyrand 01.jpg",
    alt: {
      en: "Talleyrand with light curly hair, in a dark green coat with a white cravat and the star of an order",
      ja: "明るい色の巻き毛で、白い襟飾りと勲章の星をつけた深緑の上着を着たタレーラン",
    },
    caption: {
      en: "A portrait by Pierre-Paul Prud'hon from the 19th century.",
      ja: "ピエール＝ポール・プリュードンによる19世紀の肖像画です。",
    },
  },
  {
    id: "portrait-fouche",
    file: "File:Joseph Fouché par François Bonneville.jpg",
    alt: {
      en: "Engraving of Fouché with short hair and a high collar, in an oval above his name",
      ja: "短髪で高い襟の服を着たフーシェの版画。楕円形の枠の下に名前がある",
    },
    caption: {
      en: "Engraving by François Bonneville. The text calls Fouché a senator and former minister of police, which dates it to 1802–1804.",
      ja: "フランソワ・ボヌヴィルの版画です。文字はフーシェを元老院議員・元警察大臣と呼んでいるので、1802〜1804年の作とわかります。",
    },
  },
  {
    id: "portrait-napoleon",
    file: "File:Antoine-Jean Gros - Bonaparte au pont d'Arcole.jpg",
    alt: {
      en: "Bonaparte with long dark hair and a dark uniform, holding a flagstaff and looking back over his shoulder",
      ja: "長い黒髪で暗い色の軍服を着て、旗竿を握りながら振り返るボナパルト",
    },
    caption: {
      en: "Antoine-Jean Gros painted General Bonaparte at the bridge of Arcole in 1796, as a study for a painting he showed at the Salon of 1801.",
      ja: "アントワーヌ＝ジャン・グロが1796年に描いた、アルコレ橋のボナパルト将軍です。1801年のサロンに出した絵のための習作です。",
    },
  },
  {
    id: "portrait-lucien-bonaparte",
    file: "File:Fabre - Lucien Bonaparte.jpg",
    alt: {
      en: "Lucien Bonaparte with dark hair, in a dark coat, holding a book, with a landscape behind him",
      ja: "黒髪で暗い色の上着を着て、本を持つリュシアン・ボナパルト。背景に風景が広がる",
    },
    caption: {
      en: "François-Xavier Fabre painted Lucien Bonaparte some time after 1800.",
      ja: "フランソワ＝グザヴィエ・ファーブルが1800年以降に描いたリュシアン・ボナパルトです。",
    },
  },
  {
    id: "portrait-josephine",
    file: "File:Baron François Gérard - Joséphine in coronation costume - Google Art Project (cropped, Josephine detail).jpg",
    alt: {
      en: "Joséphine wearing a jeweled crown and a white dress embroidered with gold",
      ja: "宝石の冠をかぶり、金の刺繍の入った白いドレスを着たジョゼフィーヌ",
    },
    caption: {
      en: "Detail of François Gérard's portrait of Joséphine in her coronation costume, 1807–1808.",
      ja: "フランソワ・ジェラールが1807〜1808年に描いた、戴冠式の衣装を着たジョゼフィーヌの肖像画の一部です。",
    },
  },
  {
    id: "portrait-cambaceres",
    file: "File:Cambacérès par Boilly.jpg",
    alt: {
      en: "Engraving of Cambacérès in a powdered wig and an embroidered coat covered with medals, in an oval",
      ja: "髪粉をふったかつらに、勲章をたくさんつけた刺繍の上着を着たカンバセレスの版画。楕円形の枠",
    },
    caption: {
      en: "Engraving by J.-M. Gaillard-Monet after Louis-Léopold Boilly, who drew it from a bust modeled from life. Its title calls him Duke of Parma, a title he received in 1808.",
      ja: "ルイ＝レオポール・ボワイーの絵をもとにJ・M・ガイヤール＝モネが彫った版画です。ボワイーは本人をモデルにした胸像から描きました。題名は彼をパルマ公と呼んでおり、この称号は1808年に与えられました。",
    },
  },
  {
    id: "portrait-pius-vii",
    file: "File:Jacques-Louis David 018.jpg",
    alt: {
      en: "Pope Pius VII seated in a red cape with gold embroidery and a white skullcap",
      ja: "金の刺繍の入った赤いケープを着て、白い小さな帽子をかぶって座る教皇ピウス7世",
    },
    caption: {
      en: "Jacques-Louis David painted Pius VII in 1805.",
      ja: "ジャック＝ルイ・ダヴィッドが1805年に描いたピウス7世です。",
    },
  },
  {
    id: "portrait-toussaint-louverture",
    file: "File:Toussaint Louverture - Girardin.jpg",
    alt: {
      en: "Toussaint Louverture in a large bicorne hat with a tricolor cockade and a dark uniform with gold buttons",
      ja: "三色の花形帽章のついた大きな二角帽をかぶり、金ボタンの暗い色の軍服を着たトゥサン・ルーヴェルチュール",
    },
    caption: {
      en: "An oil portrait signed by Girardin at Nantes in Year XIII of the Republican calendar, 1804–1805. It was painted after Toussaint died in 1803.",
      ja: "共和暦13年（1804〜1805年）にナントでジラルダンが署名した油彩の肖像画です。トゥサンが1803年に亡くなったあとに描かれました。",
    },
  },
  {
    id: "portrait-dessalines",
    file: "File:Jean Jacques Dessalines.jpg",
    alt: {
      en: "Dessalines in a tall black plumed bicorne hat and a red and gold uniform",
      ja: "羽根飾りのついた黒い大きな二角帽をかぶり、赤と金の軍服を着たデサリーヌ",
    },
    caption: {
      en: "Louis Rigaud painted this portrait in 1878, 72 years after Dessalines died.",
      ja: "ルイ・リゴーが1878年に描いた肖像画です。デサリーヌが亡くなってから72年後の作品です。",
    },
  },
  {
    id: "portrait-belley",
    file: "File:Girodet le cytoyen Belley 1798.jpg",
    alt: {
      en: "Belley in a dark coat and a tricolor sash, leaning on a marble bust of Raynal, with a wide landscape behind",
      ja: "暗い色の上着に三色の帯を締め、レーナルの大理石の胸像にもたれるベレー。背景に広い風景がある",
    },
    caption: {
      en: "Anne-Louis Girodet painted Belley in 1797 and showed the portrait at the Salon of 1798. Belley leans on a bust of Guillaume-Thomas Raynal, a writer who attacked slavery.",
      ja: "アンヌ＝ルイ・ジロデが1797年に描き、1798年のサロンに出品した肖像画です。ベレーは、奴隷制を批判した作家ギヨーム＝トマ・レーナルの胸像にもたれています。",
    },
  },
  {
    id: "portrait-gregoire",
    file: "File:Henri Gregoire.jpg",
    alt: {
      en: "Grégoire in dark clerical robes, seated at a desk with a pen",
      ja: "黒い聖職者の服を着て、ペンを手に机に向かって座るグレゴワール",
    },
    caption: {
      en: "Pierre Joseph Célestin François painted Grégoire in 1800.",
      ja: "ピエール・ジョゼフ・セレスタン・フランソワが1800年に描いたグレゴワールです。",
    },
  },
  {
    id: "portrait-brunswick",
    file: "File:Annetti - Charles William Ferdinand, Duke of Brunswick.png",
    alt: {
      en: "Miniature of the Duke of Brunswick with white hair, in a blue coat, in an oval",
      ja: "白髪で青い上着を着たブラウンシュヴァイク公の細密画。楕円形の画面",
    },
    caption: {
      en: "A watercolor miniature on ivory signed by Annetti, from about 1790 to 1795.",
      ja: "アネッティの署名がある、象牙に描かれた水彩の細密画です。1790〜1795年ごろの作品です。",
    },
  },
  {
    id: "portrait-dumouriez",
    file: "File:Portret van Charles François Dumouriez, RP-P-1910-6634.jpg",
    alt: {
      en: "Engraving of Dumouriez in profile, in an oval above the words General Dumouriez",
      ja: "横顔のデュムリエの版画。楕円形の枠の下に「デュムリエ将軍」の文字がある",
    },
    caption: {
      en: "An engraving titled General Dumouriez, made between 1778 and 1814, now in the Rijksmuseum in Amsterdam.",
      ja: "「デュムリエ将軍」と題された版画で、1778〜1814年の間に作られました。アムステルダム国立美術館にあります。",
    },
  },
  {
    id: "portrait-kellermann",
    file: "File:Constance Mayer-p041-F. Christophe Kellerman, duc de Valmy.jpg",
    alt: {
      en: "Engraving of Kellermann with white hair, in a uniform embroidered with gold, above several lines of text",
      ja: "白髪で金の刺繍の軍服を着たケレルマンの版画。下に数行の文字がある",
    },
    caption: {
      en: "Engraving from a book of portraits of the senior officers of the Legion of Honour, published in 1810. The text calls him Duke of Valmy and Marshal of the Empire.",
      ja: "1810年に出版された、レジオン・ドヌール勲章の高位受章者の肖像集にある版画です。文字は彼をヴァルミー公、帝国元帥と呼んでいます。",
    },
  },
  {
    id: "portrait-philippe-egalite",
    file: "File:Louis Philippe d'Orléans Reynolds Chantilly détail.jpg",
    alt: {
      en: "The Duke of Orléans in a hussar uniform with a blue sash and a fur-lined cape",
      ja: "青い綬をかけ、毛皮で縁取られたマントをはおった軽騎兵の軍服姿のオルレアン公",
    },
    caption: {
      en: "Detail of a copy of Joshua Reynolds's 1779 portrait, showing the duke in hussar uniform.",
      ja: "ジョシュア・レノルズが1779年に描いた肖像画の複製の一部です。軽騎兵の軍服を着た公爵の姿です。",
    },
  },
  {
    id: "portrait-sonthonax",
    file: "File:Sonthonax.jpg",
    alt: { en: "Sonthonax with long hair, in a dark coat and a red sash, holding a document", ja: "長髪で暗い色の上着に赤い帯を締め、書類を持つソントナ" },
    caption: { en: "A portrait by an unknown painter, late 18th century.", ja: "作者不明の18世紀後半の肖像画です。" },
  },
] as const satisfies readonly PhotoSpec[];
