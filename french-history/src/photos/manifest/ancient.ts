import type { PhotoSpec } from "../types";

export const photos = [
  // Lesson 1, Gaul
  {
    id: "vercingetorix-statue",
    file: "File:Alise-Sainte-Reine statue Vercingetorix par Millet 2.jpg",
    alt: {
      en: "A giant metal statue of a long-haired warrior with a drooping moustache, leaning on a long sword, on a tall stone base",
      ja: "長い髪と垂れた口ひげの戦士の巨大な金属像。長い剣に手をついて、高い石の台座の上に立っている",
    },
    caption: {
      en: "Aimé Millet's statue of Vercingetorix on Mont Auxois at Alise-Sainte-Reine, the site of Alesia. Napoleon III paid for it, and it went up in 1865, about 1,900 years after Vercingetorix died, so the face is imagined.",
      ja: "アレシアがあったアリーズ・サント・レーヌのオーソワ山に立つ、エメ・ミエ作のウェルキンゲトリクス像です。ナポレオン3世の命で作られ、1865年に完成しました。本人の死から約1900年後の作品なので、顔は想像です。",
    },
  },
  {
    id: "gaulish-stater",
    file: "File:Monnaie - Statère, or, fonds celtique, Arvernes, Type VERCINGETORIX - btv1b112857651 (1 of 2).jpg",
    credit: "Bibliothèque nationale de France",
    alt: {
      en: "A worn gold coin with a curly-haired man's head in profile and a few letters below his chin",
      ja: "すり減った金貨。巻き毛の男性の横顔があり、あごの下にいくつかの文字が見える",
    },
    caption: {
      en: "A gold stater, a coin of the Arverni people, from the series that carries the name VERCINGETORIXS, though only a few letters show on this worn coin. The head is probably not a true portrait, so no real likeness of Vercingetorix survives. Bibliothèque nationale de France, Paris.",
      ja: "アルウェルニ族の金貨（スタテル金貨）です。VERCINGETORIXSという名前が刻まれた種類ですが、この金貨はすり減っていて、見える文字は一部だけです。この頭は本人の似顔絵ではないと考えられていて、ウェルキンゲトリクスの本当の顔を伝えるものは残っていません。パリのフランス国立図書館の所蔵です。",
    },
  },
  {
    id: "caesar-tusculum",
    file: "File:Head of Julius Caesar from Tusculum MAntTorino 2089 n01.jpg",
    alt: {
      en: "A marble head of a thin, older man with a lined face and short hair",
      ja: "やせた年配の男性の大理石の頭部。顔にしわがあり、髪は短い",
    },
    caption: {
      en: "The Tusculum portrait of Julius Caesar, in the Museum of Antiquities in Turin. Many scholars think it was carved while Caesar was alive, but this is debated.",
      ja: "トリノの古代博物館にある、トゥスクルムのユリウス・カエサル像です。多くの研究者はカエサルの生前に彫られたと考えていますが、異論もあります。",
    },
  },
  {
    id: "caesar-arles",
    file: "File:Marble bust found in the Rhone River near Arles, debated as a possible portrait of Julius Caesar, Musée de l'Arles antique (14537973818).jpg",
    alt: {
      en: "A marble bust of a balding man with a furrowed brow, against a red wall",
      ja: "赤い壁の前にある、額にしわを寄せた、髪の薄い男性の大理石の胸像",
    },
    caption: {
      en: "A marble bust found in the Rhône at Arles in 2007, now in the Musée départemental Arles antique. Some archaeologists say it shows Caesar, and others disagree.",
      ja: "2007年にアルルのローヌ川の底から見つかった大理石の胸像で、アルル古代博物館にあります。カエサルの像だという考古学者もいますが、反対する人もいます。",
    },
  },
  {
    id: "vix-krater",
    file: "File:Chatillon-sur-Seine - Musée du Pays chatillonnais - Cratère de Vix - 01.jpg",
    credit: "Christophe.Finot",
    alt: {
      en: "A huge bronze vase in a glass case, with two curled handles and a band of warriors and chariots around its neck",
      ja: "ガラスケースの中の巨大な青銅の壺。うず巻き形の取っ手が2つあり、首のまわりに戦士と戦車の帯がある",
    },
    caption: {
      en: "The Vix krater, a Greek bronze vessel for mixing wine and water, about 1.64 m tall. It was found in 1953 in the grave of a high-status woman at Vix in Burgundy, buried around 500 BC. Musée du Pays Châtillonnais.",
      ja: "ヴィクスのクラテルです。ぶどう酒と水を混ぜるためのギリシアの青銅の器で、高さは約1.64mあります。1953年、ブルゴーニュ地方ヴィクスにある、紀元前500年ごろに葬られた身分の高い女性の墓から見つかりました。シャティヨン地方博物館の所蔵です。",
    },
  },
  {
    id: "gaulish-torc",
    file: "File:Châtillon-sur-Seine (21) Musée du Pays châtillonnais - Torque du trésor de Vix.jpg",
    alt: {
      en: "A thick gold neck ring whose two ends are gold balls topped by tiny winged horses, on a dark background",
      ja: "太い金の首輪。両端は金の玉で、その上に羽のある小さな馬の飾りがついている",
    },
    caption: {
      en: "The gold torc from the same grave at Vix. A torc is a neck ring that high-status Gauls wore. Musée du Pays Châtillonnais, Châtillon-sur-Seine.",
      ja: "同じヴィクスの墓から出た金のトルクです。トルクは、身分の高いガリア人が身につけた首輪です。シャティヨン＝シュル＝セーヌのシャティヨン地方博物館の所蔵です。",
    },
  },
  {
    id: "vercingetorix-royer",
    file: "File:Lionel Royer - Vercingetorix Throwing down His Weapons at the feet of Julius Caesar.jpg",
    alt: {
      en: "Painting of a Gaulish chief on a white horse riding up to Caesar, who sits on a raised seat surrounded by Roman soldiers, with weapons lying on the ground",
      ja: "白馬に乗ったガリアの指導者が、ローマ兵に囲まれて高い席に座るカエサルの前に進み出る絵。地面には武器が落ちている",
    },
    caption: {
      en: "Lionel Royer painted Vercingetorix throwing down his arms at Caesar's feet in 1899, more than 1,900 years after Alesia, so the scene is imagined. Musée Crozatier, Le Puy-en-Velay.",
      ja: "ウェルキンゲトリクスがカエサルの足もとに武器を投げ出す場面を、リオネル・ロワイエが1899年に描きました。アレシアの戦いから1900年以上あとの想像の場面です。ル・ピュイ＝アン＝ヴレのクロザティエ美術館の所蔵です。",
    },
  },
  {
    id: "alesia-works",
    file: "File:Alise-Sainte-Reine - Contrevallation.jpg",
    alt: {
      en: "A reconstructed Roman earth rampart topped by a woven wooden fence, with two wooden watchtowers",
      ja: "土を盛った城壁の上に編んだ木の柵をのせ、木の見張り塔を2つ建てた復元",
    },
    caption: {
      en: "A modern reconstruction of the Roman siege lines at the MuséoParc Alésia, an earth rampart with a fence and watchtowers. It follows the lines Caesar describes in his Gallic War.",
      ja: "アレシア博物館公園（ミュゼオパルク・アレシア）にある、ローマ軍の包囲線の現代の復元です。土の城壁に柵と見張り塔があります。カエサルが『ガリア戦記』に書いた包囲線をもとにしています。",
    },
  },
  {
    id: "druids",
    file: "File:Motte Druide coupant le gui au 6e jour de la lune.jpg",
    alt: {
      en: "Painting of a white-robed druid on a red wooden platform high in an oak, cutting mistletoe, with women in white beside him and a crowd below",
      ja: "カシの木の高いところにある赤い木の台の上で、白い衣のドルイドがヤドリギを切っている絵。そばに白い服の女性たちがいて、下に人々が集まっている",
    },
    caption: {
      en: "A druid cutting mistletoe on the sixth day of the moon, painted by Henri-Paul Motte in 1900. Motte imagined the scene from the description by the Roman writer Pliny the Elder.",
      ja: "月の6日目にヤドリギを切るドルイドを、アンリ＝ポール・モットが1900年に描いた絵です。ローマの著述家プリニウスの記述をもとにした想像の場面です。",
    },
  },

  // Lesson 2, Roman Gaul
  {
    id: "lyon-theater",
    file: "File:Lyon 5 - Théâtre antique de Fourvière 01.jpg",
    alt: {
      en: "A half-circle of stone seats on a hillside facing the ruins of a stage, with trees and houses above",
      ja: "丘の斜面に半円形に並ぶ石の座席と、舞台の遺跡。上の方に木々と家がある",
    },
    caption: {
      en: "The Roman theater on Fourvière hill in Lyon, ancient Lugdunum. It was built about 15 BC.",
      ja: "リヨン（古代のルグドゥヌム）のフルヴィエールの丘にあるローマ劇場です。紀元前15年ごろに建てられました。",
    },
  },
  {
    id: "maison-carree",
    file: "File:Maison Carree in Nimes (16).jpg",
    alt: {
      en: "A rectangular Roman temple lit up at dusk, with tall columns across its front and along its sides, on a high base",
      ja: "夕暮れにライトアップされた長方形のローマ神殿。高い基壇の上に立ち、正面と側面に背の高い柱が並んでいる",
    },
    caption: {
      en: "The Maison Carrée in Nîmes, a Roman temple built under Emperor Augustus. It still has its roof and its columns.",
      ja: "ニームのメゾン・カレです。アウグストゥス帝の時代に建てられたローマ神殿で、屋根も柱も今も残っています。",
    },
  },
  {
    id: "pont-du-gard",
    file: "File:Pont du Gard BLS.jpg",
    alt: {
      en: "A stone bridge of three rows of arches, the top row small and many, crossing a green river valley",
      ja: "緑の川の谷にかかる、3段のアーチでできた石の橋。いちばん上の段には小さなアーチがたくさん並ぶ",
    },
    caption: {
      en: "The Pont du Gard carried the aqueduct to Nemausus (Nîmes) across the Gardon river. Built in the 1st century AD, it is about 49 m high in three tiers of arches.",
      ja: "ポン・デュ・ガールは、ネマウスス（ニーム）へ水を運ぶ水道橋の一部で、ガルドン川をまたいでいます。1世紀に建てられ、3段のアーチで高さは約49mあります。",
    },
  },
  {
    id: "arles-arena",
    file: "File:FranceArlesArenes 07-2010.jpg",
    alt: {
      en: "An oval Roman amphitheater with two stories of stone arches and a later square tower on top, seen from the outside",
      ja: "2階建ての石のアーチが並ぶ、だ円形のローマの円形闘技場を外から見たところ。上にのちの時代の四角い塔がある",
    },
    caption: {
      en: "The amphitheater of Arles, built about AD 90. It seated about 20,000 people.",
      ja: "アルルの円形闘技場です。90年ごろに建てられ、約2万人が座れました。",
    },
  },
  {
    id: "orange-theater",
    file: "File:Le Théâtre Antique d'Orange, 2007.jpg",
    alt: {
      en: "Rows of stone seats facing a huge stone stage wall with a statue in a niche at its center, under a modern roof",
      ja: "巨大な石の舞台壁に向かって並ぶ石の座席。壁の中央のくぼみに像が立ち、舞台の上に現代の屋根がある",
    },
    caption: {
      en: "The Roman theater of Orange, built early in the 1st century AD. It is one of the best-preserved Roman theaters, and its stage wall still stands.",
      ja: "オランジュのローマ劇場です。1世紀の初めに建てられ、もっともよく残っているローマ劇場の1つで、舞台の壁も今も立っています。",
    },
  },
  {
    id: "reims-porte-mars",
    file: "File:Reims Portede Mars 016 7344.jpg",
    alt: {
      en: "A long Roman stone arch with three openings and columns between them, on a lawn",
      ja: "芝生の上に立つ、3つの通路と柱がある横長のローマの石の門",
    },
    caption: {
      en: "The Porte de Mars in Reims, a Roman arch built in the 3rd century AD.",
      ja: "ランスのマルス門です。3世紀に建てられたローマの凱旋門です。",
    },
  },
  {
    id: "saintes-arch",
    file: "File:Saintes - Arc de Germanicus (4).jpg",
    alt: {
      en: "A Roman stone arch with two openings, seen from below against a blue sky",
      ja: "下から見上げた、2つの通路がある石のローマの門。背景は青空",
    },
    caption: {
      en: "The Arch of Germanicus at Saintes, built in AD 18 to 19 and dedicated to Emperor Tiberius and his family. It was moved to the riverbank in 1843.",
      ja: "サントのゲルマニクス門です。18年から19年に建てられ、ティベリウス帝とその一族にささげられました。1843年に今の川岸へ移されました。",
    },
  },
  {
    id: "lutetia-arena",
    file: "File:P1090451 Paris V arenes de Lutèce rwk.JPG",
    alt: {
      en: "The sandy floor and low stone walls of a Roman arena in a Paris park, with a modern tower block behind",
      ja: "パリの公園にあるローマの闘技場の砂の地面と低い石の壁。後ろに現代の高い建物がある",
    },
    caption: {
      en: "The Arènes de Lutèce in Paris, an arena of Roman Lutetia from the 1st century AD. The tower behind it belongs to a modern university campus.",
      ja: "パリのリュテス闘技場です。ローマ時代のルテティアにあった1世紀の闘技場です。後ろの高い建物は現代の大学のものです。",
    },
  },
  {
    id: "lyon-tablet",
    file: "File:Lyon-TableClaudienne.jpg",
    alt: {
      en: "A large bronze tablet, cracked down the middle, covered in two columns of Latin capital letters",
      ja: "中央にひびが入った大きな青銅の板。ラテン語の大文字が2段にびっしり刻まれている",
    },
    caption: {
      en: "The Claudian Tablet records Emperor Claudius's speech of AD 48 asking the Senate to admit leading Gauls. It was found in Lyon in 1528 and is now in the Lugdunum museum.",
      ja: "クラウディウス帝の青銅板です。48年、皇帝がガリアの有力者を元老院に入れるよう求めた演説が刻まれています。1528年にリヨンで見つかり、今はリヨンのルグドゥヌム博物館にあります。",
    },
  },
  {
    id: "circus-mosaic",
    file: "File:Mosaico del circo MCGR 2285.jpg",
    alt: {
      en: "A long Roman floor mosaic of chariots pulled by horses racing around a central barrier in a circus",
      ja: "競技場の中央の仕切りのまわりを、馬に引かれた戦車が走る様子を描いた横長のローマの床モザイク",
    },
    caption: {
      en: "Chariots race around the central barrier of a circus on this 2nd-century AD floor mosaic, found in Lyon in 1806. Lugdunum museum, Lyon.",
      ja: "競技場の中央の仕切りのまわりを戦車が走る、2世紀の床モザイクです。1806年にリヨンで見つかり、リヨンのルグドゥヌム博物館にあります。",
    },
  },
  {
    id: "pillar-boatmen",
    file: "File:Pilier des Nautes Cernunos.jpg",
    alt: {
      en: "A worn stone relief of a bearded god's head with deer antlers, each antler hung with a ring, and letters carved above",
      ja: "すり減った石の浮き彫り。ひげのある神の頭にシカの角が生え、角に輪がかかっている。上に文字が刻まれている",
    },
    caption: {
      en: "Cernunnos, a Gaulish god with deer antlers, on the Pillar of the Boatmen. The rings on his antlers are torcs, and his name is carved above his head. The pillar was made under Emperor Tiberius (AD 14 to 37) and found under Notre-Dame in 1711. Its other blocks show Roman gods. Musée de Cluny, Paris.",
      ja: "「船乗りの柱」に彫られた、シカの角をもつガリアの神ケルヌンノスです。角にかかった輪はトルクで、頭の上にはその名前が刻まれています。この柱はティベリウス帝の時代（14〜37年）に作られ、1711年にノートルダム大聖堂の下から見つかりました。ほかの石にはローマの神々が彫られています。パリのクリュニー美術館の所蔵です。",
    },
  },
  {
    id: "saint-martin",
    file: "File:El Greco - San Martín y el mendigo.jpg",
    alt: {
      en: "Painting of a young man in armor on a white horse, cutting his green cloak with a sword to share it with a nearly naked beggar",
      ja: "白馬に乗った鎧姿の若者が、剣で緑のマントを切り、ほとんど裸の物乞いに分けようとしている絵",
    },
    caption: {
      en: "Saint Martin, bishop of Tours from 371, cuts his cloak to share with a beggar. El Greco imagined the scene in 1597 to 1599, about 1,200 years later. National Gallery of Art, Washington.",
      ja: "371年からトゥールの司教となった聖マルティヌスが、マントを切って物乞いに分けています。エル・グレコが約1200年後の1597〜1599年に想像して描きました。ワシントンのナショナル・ギャラリーの所蔵です。",
    },
  },

  // Lesson 3, Clovis and the Franks
  {
    id: "clovis-baptism-master",
    file: "File:Chlodwigs taufe.jpg",
    alt: {
      en: "Painting of a bare-chested king standing in a stone font inside a Gothic church while a bishop baptizes him and a crowd watches",
      ja: "ゴシック様式の教会の中で、上半身裸の王が石の洗礼盤に立ち、司教が洗礼をさずけ、人々が見守っている絵",
    },
    caption: {
      en: "The Baptism of Clovis, painted by the Master of Saint Giles about 1500, roughly 1,000 years after the event, so the scene is imagined. National Gallery of Art, Washington.",
      ja: "サン・ジルの画家が1500年ごろに描いた『クローヴィスの洗礼』です。出来事から約1000年後の想像の場面です。ワシントンのナショナル・ギャラリーの所蔵です。",
    },
  },
  {
    id: "clovis-baptism-chroniques",
    file: "File:Baptême de Clovis.jpg",
    alt: {
      en: "Medieval miniature of a bishop baptizing a crowned king in a font while a white dove flies down with a small flask",
      ja: "司教が洗礼盤の中の王冠をかぶった王に洗礼をさずけ、白いハトが小さなびんをくわえて降りてくる中世の挿絵",
    },
    caption: {
      en: "Bishop Remigius baptizes Clovis while a dove brings holy oil from heaven, a legend first told by Archbishop Hincmar of Reims in the 9th century. Grandes Chroniques de France, about 1375 to 1380, Bibliothèque nationale de France.",
      ja: "司教レミギウスがクローヴィスに洗礼をさずけ、ハトが天から聖油を運んでいます。このハトの話は、9世紀にランス大司教ヒンクマールが初めて書いた伝説です。1375〜1380年ごろの『フランス大年代記』の挿絵で、フランス国立図書館の所蔵です。",
    },
  },
  {
    id: "clotilde",
    file: "File:Thomas Cooper Gotch - La reine Clotilde.jpg",
    alt: {
      en: "Painting of a young woman with long dark hair and a gold crown, her hands clasped in prayer",
      ja: "金の冠をかぶった長い黒髪の若い女性が、胸の前で手を組んで祈っている絵",
    },
    caption: {
      en: "Queen Clotilde, Clovis's Catholic wife, as the English painter Thomas Cooper Gotch imagined her in 1905.",
      ja: "クローヴィスのカトリックの妻、王妃クロティルドです。イギリスの画家トマス・クーパー・ゴッチが1905年に想像して描きました。",
    },
  },
  {
    id: "childeric-bees",
    file: "File:Abeilles de Childéric Ier.jpg",
    alt: {
      en: "Two small gold insects with wings inlaid with red garnets",
      ja: "赤いざくろ石をはめこんだ羽をもつ、小さな金の虫の飾り2つ",
    },
    caption: {
      en: "Gold and garnet 'bees', probably cicadas, from the grave of King Childeric, Clovis's father, found at Tournai in 1653. Thieves stole most of them from the royal library in Paris in 1831.",
      ja: "クローヴィスの父、キルデリク王の墓から出た金とざくろ石の「ミツバチ」で、本当はセミだと考えられています。墓は1653年にトゥルネーで見つかりました。1831年、パリの王立図書館から大半が盗まれました。",
    },
  },
  {
    id: "childeric-ring",
    file: "File:Seal of Childeric I Tournai tomb.jpg",
    alt: {
      en: "A dark metal cast of a signet ring whose flat face shows a long-haired man holding a spear, with Latin letters around him",
      ja: "黒っぽい金属で作った印章指輪の複製。平らな面に、槍を持つ長い髪の男性と、まわりのラテン文字がある",
    },
    caption: {
      en: "A copy of King Childeric's signet ring, which reads CHILDIRICI REGIS, 'of King Childeric'. The original from his grave was lost in the 1831 theft.",
      ja: "キルデリク王の印章指輪の複製です。CHILDIRICI REGIS（キルデリク王の）と刻まれています。墓から出た本物は1831年の盗難で失われました。",
    },
  },
  {
    id: "merovingian-jewelry",
    file: "File:Fibulae Aregund MAN87424.jpg",
    alt: {
      en: "A pair of round gold brooches set with red garnets",
      ja: "赤いざくろ石をはめこんだ、丸い金のブローチ1組",
    },
    caption: {
      en: "Gold and garnet brooches from the grave of Queen Arnegundis, wife of Clovis's son Chlothar I, found at Saint-Denis in 1959. Musée d'Archéologie nationale, Saint-Germain-en-Laye.",
      ja: "クローヴィスの息子クロタール1世の妃、アルネグンディスの墓から出た金とざくろ石のブローチです。1959年にサン＝ドニで見つかりました。サン＝ジェルマン＝アン＝レーの国立考古学博物館の所蔵です。",
    },
  },
  {
    id: "charles-martel",
    file: "File:Steuben - Bataille de Poitiers.png",
    alt: {
      en: "Painting of a battle with Charles Martel on a white horse raising an axe among fighting soldiers",
      ja: "戦う兵士たちの中で、白馬に乗ったカール・マルテルが斧を振り上げている絵",
    },
    caption: {
      en: "Charles Martel at the Battle of Poitiers in 732, painted by Charles de Steuben in 1837 for Versailles, about 1,100 years later, so the scene is imagined.",
      ja: "732年のトゥール・ポワティエ間の戦いのカール・マルテルです。シャルル・ド・ステュベンが約1100年後の1837年にヴェルサイユ宮殿のために描いた、想像の場面です。",
    },
  },
  {
    id: "pepin-anointing",
    file: "File:Etienne II couronne Pépin-Childéric III déposé.jpg",
    alt: {
      en: "Medieval miniature in two rows, a seated pope placing a crown on a kneeling king above, and a man having his hair cut beside a group of monks below",
      ja: "上下2段の中世の挿絵。上の段では座った教皇がひざまずく王に冠をかぶせ、下の段では修道士たちのそばで男性が髪を切られている",
    },
    caption: {
      en: "Pope Stephen II crowns Pepin the Short, and Childeric III, the last Merovingian king, is deposed. The miniature is in a 13th-century Grandes Chroniques de France at the Bibliothèque Sainte-Geneviève, Paris, so the artist imagined the scene about 500 years later.",
      ja: "教皇ステファヌス2世がピピン（小ピピン）に冠をさずけ、メロヴィング朝最後の王キルデリク3世が退けられています。パリのサント＝ジュヌヴィエーヴ図書館にある13世紀の『フランス大年代記』の挿絵で、約500年後に想像して描かれました。",
    },
  },
  {
    id: "gregory-manuscript",
    file: "File:Paris 1er Louvre Le trésor de Notre-Dame Histoire des Francs 995.jpg",
    alt: {
      en: "An open early medieval manuscript on a display stand, its pages written in dense brown script, with museum labels on both sides",
      ja: "展示台の上で開かれた中世初期の写本。ページに茶色の文字がびっしり書かれ、両側に説明板がある",
    },
    caption: {
      en: "A copy of Gregory of Tours's History of the Franks, made at Corbie about 650 to 700, within about a century of his death in 594. Bibliothèque nationale de France (Latin 17655), shown at the Louvre in 2023.",
      ja: "トゥールのグレゴリウスの『歴史十書（フランク史）』の写本です。594年に彼が亡くなってから100年ほどのうちに、650〜700年ごろコルビーで作られました。フランス国立図書館の所蔵（ラテン語17655番）で、2023年にルーヴル美術館で展示されました。",
    },
  },
] as const satisfies readonly PhotoSpec[];
