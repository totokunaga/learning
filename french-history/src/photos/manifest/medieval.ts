import type { PhotoSpec } from "../types";

const charlemagne = [
  {
    id: "ch-statuette",
    file: "File:Statuette équestre dite de Charlemagne - Musée du Louvre Objets d'Art OA 8260.jpg",
    alt: { en: "A small bronze statue of a crowned king on horseback holding an orb", ja: "宝珠を持って馬に乗る、冠をかぶった王の小さな青銅像" },
    caption: {
      en: "A small bronze rider made in the 9th century and long kept in the treasury of Metz Cathedral. The Louvre says it shows Charlemagne or his grandson Charles the Bald. Scholars still disagree about which.",
      ja: "9世紀に作られ、長くメス大聖堂の宝物庫に伝わった小さな青銅の騎馬像です。ルーヴル美術館は、カール大帝か孫のシャルル禿頭王のどちらかを表したものとしています。どちらなのか、研究者の意見は今も分かれています。",
    },
  },
  {
    id: "ch-coronation",
    file: "File:Sacre de Charlemagne.jpg",
    alt: { en: "A medieval painting of a pope placing a crown on a kneeling king in a church", ja: "教会でひざまずく王に教皇が冠をのせる中世の絵" },
    caption: {
      en: "The coronation of 800 as Jean Fouquet imagined it for a copy of the Great Chronicles of France, painted about 1455 to 1460, more than 650 years later.",
      ja: "800年の戴冠を、ジャン・フーケが『フランス大年代記』の写本のために想像して描いた絵です。描かれたのは1455〜1460年ごろで、650年以上あとのことです。",
    },
  },
  {
    id: "ch-denier",
    file: "File:Charlemagne denier Mayence 812 814.jpg",
    credit: "Bibliothèque nationale de France",
    alt: { en: "A worn silver coin showing a man's head in profile with a wreath", ja: "月桂冠をつけた男性の横顔が刻まれた、すり減った銀貨" },
    caption: {
      en: "A silver penny, or denier, struck at Mainz between 812 and 814. It shows Charlemagne like a Roman emperor, with a laurel wreath and the words KAROLVS IMP AVG, Charles emperor augustus. Coins like this are among the few images of him made in his lifetime.",
      ja: "812〜814年にマインツで造られた銀貨（ドゥニエ銀貨）です。カール大帝を月桂冠をつけたローマ皇帝のように表し、「皇帝にして尊厳なるカール」という意味のラテン語の略語を刻んでいます。このような貨幣は、彼の生きていた時代に作られた数少ない肖像です。",
    },
  },
  {
    id: "ch-chapel",
    file: "File:Aix dom int vue cote.jpg",
    alt: { en: "The inside of an eight-sided chapel with round arches on two floors and a gold mosaic dome", ja: "2階建ての半円アーチが並び、金のモザイクの丸屋根がある八角形の礼拝堂の内部" },
    caption: {
      en: "Charlemagne's palace chapel at Aachen, begun around 796 and consecrated by Pope Leo III in 805. It is now the center of Aachen Cathedral, and Charlemagne was buried here in 814. The dome mosaics and marble facing were added in the late 19th century.",
      ja: "アーヘンにあるカール大帝の宮廷礼拝堂です。796年ごろに建て始められ、805年に教皇レオ3世が献堂しました。今はアーヘン大聖堂の中心部分で、814年にカール大帝はここに葬られました。丸屋根のモザイクと壁の大理石は、19世紀の終わりに加えられたものです。",
    },
  },
  {
    id: "ch-minuscule",
    file: "File:Minuscule caroline.jpg",
    credit: "British Library",
    alt: { en: "A manuscript page of neat, rounded Latin handwriting with red capital letters at the start of each verse", ja: "整った丸い文字のラテン語が書かれ、各節の頭に赤い大文字がある写本のページ" },
    caption: {
      en: "A page from a Gospel book written in Carolingian minuscule in the 9th century, now in the British Library. Compare its small letters with the ones on your screen.",
      ja: "9世紀にカロリング小文字体で書かれた福音書のページで、今は大英図書館にあります。画面の文字の小文字と比べてみましょう。",
    },
  },
  {
    id: "ch-hugh",
    file: "File:Coronation of Hugues Capet 2.jpg",
    alt: { en: "A medieval miniature of a crowned king on a throne, holding a scepter, against a red background", ja: "赤い背景の前で玉座に座り、王笏を持つ、冠をかぶった王の中世の細密画" },
    caption: {
      en: "Hugh Capet on his throne, painted in a French manuscript of the 13th or 14th century, about 300 years after his reign. The painter never saw him, so the face is imagined.",
      ja: "玉座に座るユーグ・カペーです。13〜14世紀のフランスの写本に描かれたもので、在位から約300年後の作品です。画家は本人を見ていないので、顔は想像です。",
    },
  },
  {
    id: "ch-oaths",
    file: "File:Serments de Strasbourg (2).jpg",
    alt: { en: "An open medieval manuscript written in small dark letters", ja: "小さな黒い文字で書かれた、開かれた中世の写本" },
    caption: {
      en: "The older of the two surviving copies of Nithard's history, made around the year 1000 and kept at the National Library of France. It lies open at folio 13, where the oaths begin near the top of the right-hand column with Pro deo amur.",
      ja: "ニタルトの歴史書の写本は2つしか残っておらず、これはその古いほうです。1000年ごろに書き写され、フランス国立図書館に保管されています。開かれているのは13葉目で、右の列の上のほうから誓いの文が始まります。",
    },
  },
  {
    id: "ch-oseberg",
    file: "File:Osebergskipet.jpg",
    alt: { en: "The curled, carved prow of a dark wooden ship built from overlapping planks", ja: "板を重ねて造られた黒っぽい木造船の、渦巻き形に彫刻されたへさき" },
    caption: {
      en: "The prow of the Oseberg ship, found in a burial mound in Norway and now in Oslo. Tree rings date the burial to 834, when the great Viking raids on Francia were starting. Viking warships were built the same way, from overlapping planks, and were shallow enough to row up rivers.",
      ja: "ノルウェーの墳丘墓から見つかり、今はオスロにあるオーセベリ船のへさきです。木の年輪から、埋葬は834年とわかっています。フランク王国への大規模なヴァイキングの襲撃が始まったころです。ヴァイキングの軍船も同じように板を重ねて造られ、川をさかのぼれるほど底が浅かったのです。",
    },
  },
] as const satisfies readonly PhotoSpec[];

const capetians = [
  {
    id: "cp-hugh-capet",
    file: "File:Donation par Hugues Capet 1 - Archives Nationales - AE-II-84.jpg",
    credit: "Archives nationales (France)",
    alt: { en: "A wide sheet of old parchment covered in lines of medieval Latin handwriting, with a cross made of letters near the bottom", ja: "中世のラテン語の手書きの行がぎっしり並ぶ横長の古い羊皮紙。下のほうに文字でできた十字がある" },
    caption: {
      en: "A charter of 20 June 988 in which Hugh Capet gives the estate of Maisons-Alfort, just southeast of Paris, to the abbey of Saint-Maur-des-Fossés. The cross of letters near the bottom is the king's monogram, his mark on the document. The original is in the National Archives of France.",
      ja: "988年6月20日の特許状です。ユーグ・カペーが、パリのすぐ南東にあるメゾン・アルフォールの領地をサン・モール・デ・フォッセ修道院に与えています。下のほうにある文字の十字は王のモノグラムで、王がこの文書に記したしるしです。原本はフランス国立公文書館にあります。",
    },
  },
  {
    id: "cp-homage",
    file: "File:Hommage au Moyen Age - miniature.jpg",
    credit: "Archives départementales des Pyrénées-Orientales",
    alt: { en: "A medieval painting of a kneeling man placing his hands between the hands of a seated man, while a clerk between them writes", ja: "ひざまずいた男性が座った男性の両手のあいだに自分の両手を差し入れ、そのあいだで書記が書きとめている中世の絵" },
    caption: {
      en: "A man who holds land kneels and puts his hands between the hands of the king's agent, while a clerk writes it down. The picture is from a 1293 record of the lands of King James II of Majorca in Roussillon, now in the south of France. The same gesture of the hands was the heart of homage.",
      ja: "土地を預かる男性がひざまずき、王の代理人の両手のあいだに自分の両手を差し入れています。そのようすを書記が書きとめています。これは、マヨルカ王ハイメ2世がルシヨン（今の南フランス）に持っていた土地の1293年の記録にある絵です。この手のしぐさが、臣従の礼の中心でした。",
    },
  },
  {
    id: "cp-peasants",
    file: "File:Les Très Riches Heures du duc de Berry mars.jpg",
    alt: { en: "A medieval calendar painting of peasants ploughing with oxen and working in vineyards below a white castle", ja: "白い城の下で、農民が牛にすきを引かせ、ぶどう畑で働いている中世の暦の絵" },
    caption: {
      en: "March in the Très Riches Heures, a prayer book made for the duke of Berry. Peasants plough with oxen, prune vines, and watch sheep below the duke's castle of Lusignan. The painting was begun between 1412 and 1416, about a century after this lesson ends.",
      ja: "ベリー公のために作られた祈祷書『いとも豪華なる時祷書』の3月の絵です。公のリュジニャン城の下で、農民が牛ですきを引き、ぶどうの木を剪定し、羊の番をしています。描き始められたのは1412〜1416年で、このレッスンの時代より100年ほどあとです。",
    },
  },
  {
    id: "cp-philip-ii",
    file: "File:Sacre de Philippe Auguste.jpg",
    alt: { en: "A medieval miniature of bishops in white placing a crown on a young king in a blue robe with gold lilies", ja: "白い衣の司教たちが、金のユリの模様の青い衣を着た若い王に冠をのせている中世の細密画" },
    caption: {
      en: "The coronation of Philip II, painted in the Great Chronicles of France about 1375 to 1380, two centuries after the event. He was crowned at Reims in 1179, while his father was still alive.",
      ja: "フィリップ2世の戴冠式です。『フランス大年代記』に1375〜1380年ごろ描かれたもので、できごとから200年ほどあとの作品です。フィリップは父がまだ生きていた1179年に、ランスで戴冠しました。",
    },
  },
  {
    id: "cp-gaillard",
    file: "File:Château Gaillard dominant la vallée de la Seine.jpg",
    alt: { en: "The ruined towers and walls of a white stone castle on a grassy hill, with a river valley behind", ja: "草の丘の上に立つ白い石の城の、崩れた塔と城壁。うしろに川の谷が広がる" },
    caption: {
      en: "The ruins of Château Gaillard above the Seine in Normandy. Richard the Lionheart built it in 1196 to 1198 to guard Normandy against the king of France. Philip II took it in March 1204 after a long siege, and Normandy fell soon after.",
      ja: "ノルマンディーのセーヌ川を見下ろすガイヤール城の廃墟です。リチャード獅子心王が、フランス王からノルマンディーを守るため1196〜1198年に建てました。フィリップ2世は長い包囲のすえ1204年3月にこれを落とし、まもなくノルマンディー全体が降伏しました。",
    },
  },
  {
    id: "cp-bouvines",
    file: "File:Bataille de Bouvines.jpg",
    alt: { en: "A medieval miniature of two crowned knights charging each other on horseback with lances, one with gold lilies on blue and one with an eagle shield", ja: "冠をかぶった2人の騎士が馬に乗り、槍を構えてぶつかり合う中世の細密画。一方は青地に金のユリ、もう一方はワシの盾を持つ" },
    caption: {
      en: "The battle of Bouvines in 1214, painted in the Great Chronicles of France about 1375 to 1380, more than 150 years later. Philip II, in blue with gold lilies, charges the emperor Otto IV, whose shield shows an eagle.",
      ja: "1214年のブーヴィーヌの戦いです。『フランス大年代記』に1375〜1380年ごろ描かれたもので、150年以上あとの作品です。青地に金のユリの衣のフィリップ2世が、ワシの盾を持つ皇帝オットー4世に向かって突撃しています。",
    },
  },
  {
    id: "cp-eleanor",
    file: "File:Church of Fontevraud Abbey Eleanor of Aquitaine effigy.jpg",
    alt: { en: "A painted stone statue of a crowned woman lying on a tomb and holding an open book", ja: "冠をかぶり、開いた本を持って墓の上に横たわる女性の彩色された石像" },
    caption: {
      en: "The painted stone effigy on Eleanor of Aquitaine's tomb at Fontevraud Abbey in Anjou. She was buried there in 1204, near her husband Henry II and her son Richard.",
      ja: "アンジューのフォントヴロー修道院にある、アリエノール・ダキテーヌの墓の彩色された石像です。アリエノールは1204年にここに葬られました。近くには夫ヘンリー2世と息子リチャードも眠っています。",
    },
  },
  {
    id: "cp-louis-ix",
    file: "File:Blanche of Castile and King Louis IX of France.jpg",
    alt: { en: "A medieval miniature of a crowned queen and a young crowned king seated side by side on thrones", ja: "冠をかぶった王妃と若い王が、玉座に並んで座っている中世の細密画" },
    caption: {
      en: "Queen Blanche of Castile and her son Louis IX on their thrones, from a picture Bible made in Louis's lifetime and now in Toledo Cathedral. Louis became king at 12, and his mother ruled for him until he grew up.",
      ja: "玉座に並ぶ王妃ブランシュ・ド・カスティーユと息子のルイ9世です。ルイの生きていた時代に作られた絵入りの聖書の一場面で、今はトレド大聖堂にあります。ルイは12歳で王になり、成長するまでは母が代わりに国を治めました。",
    },
  },
  {
    id: "cp-philip-iv",
    file: "File:Philip iv and family. 2.jpg",
    alt: { en: "A medieval miniature of a king on a throne in the middle of a row of crowned and seated family members", ja: "玉座の王を中心に、冠をかぶった家族が並んで座っている中世の細密画" },
    caption: {
      en: "Philip IV and his family, painted in 1313 for a book presented to the king. From the left are his sons Charles and Philip, his daughter Isabella, the king, his son Louis, and his brother Charles of Valois. All three sons became kings. Isabella was queen of England, and her son's claim to France led to the Hundred Years' War.",
      ja: "1313年に王に献上された本に描かれた、フィリップ4世とその家族です。左から息子のシャルルとフィリップ、娘のイザベル、王、息子のルイ、王の弟ヴァロワ伯シャルルです。3人の息子はみな王になりました。イザベルはイングランド王妃で、その息子がフランス王位を求めたことが百年戦争につながります。",
    },
  },
  {
    id: "cp-suger",
    file: "File:Basilique Saint-Denis - Verrière de l'Arbre de Jessé - Suger.JPG",
    alt: { en: "A stained glass panel of a monk in a green robe kneeling under the words SUGERIUS ABBAS", ja: "SUGERIUS ABBAS という文字の下で、緑の衣の修道士がひざまずいているステンドグラス" },
    caption: {
      en: "Abbot Suger kneels in the Tree of Jesse window at Saint-Denis, under the words SUGERIUS ABBAS, abbot Suger. The window was made for his new choir in the 1140s, but it was heavily restored in the 19th century.",
      ja: "サン・ドニの教会の「エッサイの木」の窓で、修道院長シュジェールがひざまずいています。上の文字 SUGERIUS ABBAS は「修道院長シュジェール」という意味です。窓は1140年代に彼の新しい内陣のために作られましたが、19世紀に大きく修復されています。",
    },
  },
  {
    id: "cp-notre-dame",
    file: "File:Flying buttresses of Notre Dame, Paris 13 September 2010.jpg",
    alt: { en: "A view from high above of stone arches that leap from a row of outer piers over a sloping roof to a cathedral's upper wall", ja: "外側に並ぶ柱から、傾いた屋根を越えて大聖堂の上の壁へ架かる石のアーチを、高い所から見下ろした写真" },
    caption: {
      en: "Flying buttresses of Notre-Dame de Paris seen from above in 2010. Each arch carries the outward push of the vault over the roof of the side aisles to a pier outside.",
      ja: "2010年に上から撮影された、パリのノートルダム大聖堂のフライング・バットレスです。それぞれのアーチが、ヴォールトの外へ押す力を、側廊の屋根を越えて外の柱へ伝えています。",
    },
  },
  {
    id: "cp-chartres-rose",
    file: "File:Chartres RosetteNord 121 DSC08241.jpg",
    alt: { en: "A huge round stained glass window full of small figures, gold lilies on blue, and gold castles on red, above five tall pointed windows", ja: "小さな人物、青地に金のユリ、赤地に金の城が詰まった巨大な円い窓と、その下に並ぶ5つの縦長のとがった窓" },
    caption: {
      en: "The north rose window of Chartres Cathedral, about 10.5 meters across and made around 1230. It is dedicated to the Virgin Mary. The gold lilies on blue are the arms of France, and the gold castles on red are the arms of Castile, the family of Blanche of Castile. They suggest that the royal family paid for it.",
      ja: "シャルトル大聖堂の北のバラ窓です。直径は約10.5メートルで、1230年ごろに作られました。聖母マリアにささげられた窓です。青地に金のユリはフランス王家の紋章、赤地に金の城はブランシュ・ド・カスティーユの生まれたカスティーリャ王家の紋章です。そこから、王家が費用を出したと考えられています。",
    },
  },
  {
    id: "cp-sainte-chapelle",
    file: "File:Sainte Chapelle - Upper level 1.jpg",
    alt: { en: "The inside of a tall chapel whose walls are almost entirely made of stained glass windows", ja: "壁のほとんどがステンドグラスの窓でできた、天井の高い礼拝堂の内部" },
    caption: {
      en: "The upper chapel of the Sainte-Chapelle in Paris, consecrated in 1248. It has about 670 square meters of stained glass, and about two thirds of it is original. Thin stone piers between the windows carry the vault.",
      ja: "1248年に献堂された、パリのサント・シャペルの上の礼拝堂です。ステンドグラスは約670平方メートルあり、その約3分の2が当時のものです。窓のあいだの細い石の柱がヴォールトを支えています。",
    },
  },
] as const satisfies readonly PhotoSpec[];

const hundredYears = [
  {
    id: "hy-edward-iii",
    file: "File:King Edward III half groat York mint.jpg",
    alt: { en: "Both faces of a worn silver coin. One shows a crowned face inside a ring of arches with Latin letters around the edge. The other shows a long cross with three dots in each quarter.", ja: "すり減った銀貨の表と裏。片面には、アーチの輪の中に冠をかぶった顔があり、ふちにラテン文字が並ぶ。もう片面には長い十字と、その四つの区画に3つずつの点がある。" },
    caption: {
      en: "A silver half groat, a coin worth two pennies, struck at York in Edward III's reign. The Latin words around the crowned head call him king of England and France. Like other coins of the time, the face stands for the king and is not a portrait.",
      ja: "エドワード3世の治世にヨークで造られた、2ペンス分のハーフ・グロート銀貨です。冠をかぶった顔のまわりのラテン語は、彼をイングランドとフランスの王と呼んでいます。当時のほかの硬貨と同じく、この顔は王を表す図柄で、本人の肖像ではありません。",
    },
  },
  {
    id: "hy-philip-vi",
    file: "File:Sacre philippe VI.jpg",
    alt: { en: "A medieval painting of a seated king in a blue robe with gold lilies, crowned by a bishop while churchmen watch", ja: "金の百合の青い衣の王が座り、聖職者たちが見守るなかで司教に冠をのせられている中世の絵" },
    caption: {
      en: "The coronation of Philip VI at Reims in 1328, in the copy of the Great Chronicles of France made for King Charles V in the 1370s, about 50 years later.",
      ja: "1328年のランスでのフィリップ6世の戴冠です。約50年後の1370年代に、シャルル5世のために作られた『フランス大年代記』の写本に描かれました。",
    },
  },
  {
    id: "hy-crecy",
    file: "File:Crécy - Grandes Chroniques de France.jpg",
    alt: { en: "A medieval painting of armored knights on horseback fighting with swords and axes", ja: "馬に乗った鎧の騎士たちが、剣や斧で戦っている中世の絵" },
    caption: {
      en: "The battle of Crécy in a copy of the Great Chronicles of France made about 1415, some 70 years later. The English fight under a red banner with gold lions, the French in blue with gold lilies.",
      ja: "約70年後の1415年ごろに作られた『フランス大年代記』の写本に描かれたクレシーの戦いです。イングランド軍は金の獅子が描かれた赤い旗のもとで、フランス軍は金の百合の花が描かれた青い服で戦っています。",
    },
  },
  {
    id: "hy-tournai",
    file: "File:Doutielt3.jpg",
    alt: { en: "A medieval painting of townspeople carrying coffins and digging graves", ja: "町の人々がひつぎを運び、墓を掘っている中世の絵" },
    caption: {
      en: "People of Tournai, a town in Flanders, bury victims of the Black Death. Pierart dou Tielt painted it about 1353 for the chronicle of Gilles Li Muisis, so it was made just after the plague.",
      ja: "フランドルの町トゥルネーの人々が、黒死病の犠牲者を埋葬しています。1353年ごろ、ピエラール・ドゥ・ティエルトがジル・リ・ミュイジの年代記のために描いた絵で、流行の直後に作られました。",
    },
  },
  {
    id: "hy-black-prince-tomb",
    file: "File:TombaPrincepNegre (cropped).JPG",
    alt: { en: "A gilded metal statue of a knight in armor lying on a stone tomb", ja: "石の墓の上に横たわる、金色の鎧の騎士の像" },
    caption: {
      en: "The tomb of Edward the Black Prince in Canterbury Cathedral. He died in 1376, a year before his father, and never became king.",
      ja: "カンタベリー大聖堂にあるエドワード黒太子の墓です。黒太子は父より1年早い1376年に亡くなり、王にはなりませんでした。",
    },
  },
  {
    id: "hy-agincourt",
    file: "File:Battle of Agincourt, St. Alban's Chronicle by Thomas Walsingham.jpg",
    credit: "Lambeth Palace Library",
    alt: { en: "A medieval painting of two armies of knights clashing, with archers in front", ja: "弓兵を前に、騎士の軍勢がぶつかり合う中世の絵" },
    caption: {
      en: "The battle of Agincourt in an English chronicle from St Albans, painted in the 1400s. On the left, English archers in white coats with the red cross of St George draw their longbows.",
      ja: "イングランドのセント・オールバンズで書かれた年代記に、1400年代に描かれたアジャンクールの戦いです。左側では、聖ジョージの赤い十字がついた白い上着のイングランドの弓兵が、長弓を引いています。",
    },
  },
  {
    id: "hy-henry-v",
    file: "File:Henry V Corpus Christi MS 213.png",
    alt: { en: "A medieval painting of a young crowned king in a red robe seated on a blue throne", ja: "青い玉座に座る、赤い服を着て冠をかぶった若い王の中世の絵" },
    caption: {
      en: "Henry V, from a book that Jean Galopes made for him around 1420. It is one of the few pictures of Henry painted in his lifetime.",
      ja: "1420年ごろにジャン・ガロープがヘンリー5世のために作った本に描かれたヘンリーです。ヘンリーの生前に描かれた、数少ない絵の1つです。",
    },
  },
  {
    id: "hy-chinon",
    file: "File:Chinon - Château vu depuis la plage.jpg",
    alt: { en: "Long castle walls and towers on a ridge above a river and a town", ja: "川と町を見下ろす尾根に続く、長い城壁と塔" },
    caption: {
      en: "The castle of Chinon above the river Vienne. Joan met Charles here in 1429.",
      ja: "ヴィエンヌ川を見下ろすシノン城です。1429年、ジャンヌはここでシャルルに会いました。",
    },
  },
  {
    id: "hy-orleans",
    file: "File:Siege orleans.jpg",
    alt: { en: "A medieval painting of soldiers with cannon and crossbows fighting across city walls and wooden fences", ja: "大砲や弩を持った兵士が、城壁と木の柵をはさんで戦う中世の絵" },
    caption: {
      en: "The siege of Orléans in a copy of Martial d'Auvergne's poem about Charles VII, painted about 1484. Both sides used cannon there. Early in the siege, debris from a cannon shot killed the English commander, the earl of Salisbury.",
      ja: "マルシャル・ドーヴェルニュがシャルル7世についてうたった詩の写本に、1484年ごろ描かれたオルレアンの包囲です。この包囲では両軍が大砲を使いました。包囲の初めには、砲撃で飛び散った破片が、イングランドの指揮官ソールズベリー伯の命を奪いました。",
    },
  },
  {
    id: "hy-coronation",
    file: "File:BNF NAF 4811, folio 55 verso - couronnement de Charles VII.jpg",
    alt: { en: "A medieval painting of a king crowned in a cathedral while armored soldiers and a woman with a banner watch", ja: "大聖堂で戴冠する王を、鎧の兵士たちと旗を持つ女性が見守る中世の絵" },
    caption: {
      en: "The coronation of Charles VII at Reims on 17 July 1429, in a French chronicle of the 1400s. On the right, Joan stands in armor holding a banner with the arms of France.",
      ja: "1429年7月17日のランスでのシャルル7世の戴冠を、1400年代のフランスの年代記が描いたものです。右側には、フランス王家の紋章の旗を持ち、鎧を着たジャンヌが立っています。",
    },
  },
  {
    id: "hy-charles-vii",
    file: "File:Charles VII by Jean Fouquet 1445 1450.jpg",
    credit: "Jean Fouquet",
    alt: { en: "A painted portrait of a man in a red robe and a blue hat between white curtains", ja: "白いカーテンのあいだに座る、赤い服と青い帽子の男性の肖像画" },
    caption: {
      en: "Charles VII, painted in his lifetime by Jean Fouquet, about 1445 to 1450. The painting is in the Louvre.",
      ja: "ジャン・フーケが1445〜1450年ごろ、シャルル7世の生前に描いた肖像画です。ルーヴル美術館にあります。",
    },
  },
  {
    id: "hy-joan-sketch",
    file: "File:Joan parliament of paris.jpg",
    alt: { en: "A small pen drawing in the margin of a page of handwriting, showing a woman with long hair holding a sword and a banner", ja: "手書きのページの余白にあるペン画で、長い髪の女性が剣と旗を持っている" },
    caption: {
      en: "Clément de Fauquembergue, clerk of the Parlement of Paris, drew this in his register on 10 May 1429, when news from Orléans reached Paris. It is the only picture of Joan made in her lifetime, but he never saw her.",
      ja: "パリ高等法院の書記クレマン・ド・フォーカンベルグが、オルレアンの知らせがパリに届いた1429年5月10日に、記録簿の余白に描いた絵です。ジャンヌの生前に描かれた唯一の絵ですが、彼はジャンヌを見たことがありませんでした。",
    },
  },
  {
    id: "hy-joan-champion",
    file: "File:Jeanne d'Arc - Martin le Franc - le champion des dames.jpg",
    alt: { en: "A medieval painting of two women side by side, one in armor holding a lance and a shield with gold lilies", ja: "2人の女性が並ぶ中世の絵で、1人は鎧を着て、槍と金の百合の紋章の盾を持っている" },
    caption: {
      en: "Joan in armor beside the biblical heroine Judith, in a manuscript of Martin Le Franc's poem The Champion of Ladies. It was painted a decade or two after Joan died, so the face is imagined.",
      ja: "マルタン・ル・フランの詩『婦人の擁護者』の写本で、鎧を着たジャンヌが聖書の英雄ユディトと並んでいます。ジャンヌの死から10〜20年後に描かれたもので、顔は想像です。",
    },
  },
] as const satisfies readonly PhotoSpec[];

export const photos = [...charlemagne, ...capetians, ...hundredYears] as const satisfies readonly PhotoSpec[];
