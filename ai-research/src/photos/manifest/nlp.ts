import type { PhotoSpec } from "../types";

export const photos = [
  {
    id: "ibm-701",
    file: "File:IBM 701console.jpg",
    alt: { en: "A gray metal console with rows of small lamps, white switches, and the words Electronic Data Processing Machines Type 701", ja: "小さなランプの列と白いスイッチが並び、「TYPE 701」と書かれた灰色の操作盤" },
    caption: {
      en: "The operator's console of an IBM 701. A machine of this type ran the 1954 translation demonstration, with six grammar rules and a vocabulary of 250 entries.",
      ja: "IBM 701の操作盤です。1954年の機械翻訳の公開実験は、この型のコンピュータで行われました。使われたのは、6つの文法規則と250項目の語彙だけでした。",
    },
  },
  {
    id: "type-case",
    file: "File:Winthrop, WA - Shafer Museum 037 - printer's job case, etc..jpg",
    alt: { en: "Wooden drawers divided into many small boxes that hold metal type, below a rack of wooden blocks", ja: "細かく仕切られた木の引き出しに金属の活字が入り、その上に木のブロックの棚が置かれている" },
    caption: {
      en: "Drawers of printing type in a museum in Winthrop, Washington. A printer built every page from a fixed stock of small pieces. A tokenizer does the same with text.",
      ja: "アメリカのワシントン州ウィンスロップの博物館にある、活字の引き出しです。印刷工は、決まった種類の小さな活字を組み合わせて、どんなページも作りました。トークナイザーも、決まった種類のかけらを組み合わせて、どんな文章も表します。",
    },
  },
  {
    id: "library-shelf",
    file: "File:Shelves of Language Books in Library.JPG",
    alt: { en: "Library shelves where books on gesture, language, and child language stand next to each other, each with a call number", ja: "身ぶり、言語、子どもの言語についての本が隣り合って並び、背に請求記号が貼られた図書館の棚" },
    caption: {
      en: "Books about language on a library shelf. Each call number is a place, and books on similar subjects get nearby places. An embedding does this for words, with many more directions than one shelf has.",
      ja: "図書館の棚に並ぶ、言語についての本です。請求記号は本の置き場所を表し、似たテーマの本は近くに置かれます。埋め込みは、これと同じことを単語で行います。ただし、棚は1列ですが、埋め込みにはもっと多くの方向があります。",
    },
  },
  {
    id: "andrey-markov",
    file: "File:Andrei Markov.jpg",
    alt: { en: "Portrait of Andrey Markov with a beard and a bow tie, dated 1886", ja: "ひげを生やし、蝶ネクタイを締めたアンドレイ・マルコフの肖像写真（1886年）" },
    caption: {
      en: "Andrey Markov. In 1913 he counted how vowels and consonants follow each other in 20,000 letters of Pushkin's Eugene Onegin. An n-gram model does the same kind of counting with words.",
      ja: "アンドレイ・マルコフです。1913年、プーシキンの『エフゲニー・オネーギン』の2万文字について、母音と子音がどのように続くかを数えました。n-gramモデルは、これと同じ数え方を単語で行います。",
    },
  },
  {
    id: "card-catalog",
    file: "File:2011 Library of Congress USA 5466788868 card catalog.jpg",
    alt: { en: "An open drawer of a wooden card catalog with a label that reads Afforestation to Afghanistan, full of cards", ja: "「Afforestation」から「Afghanistan」までというラベルの付いた木の引き出しが開き、中にカードが詰まっている" },
    caption: {
      en: "A card catalog at the Library of Congress. You bring a question, compare it with the labels on the drawers, and read the cards inside. In attention these are the query, the keys, and the values. Attention opens every drawer a little, and opens the best match the most.",
      ja: "アメリカ議会図書館のカード目録です。知りたいことを決め、引き出しのラベルと見比べ、中のカードを読みます。アテンションでは、これがクエリ、キー、バリューに当たります。ただし、アテンションはすべての引き出しを少しずつ開け、いちばん合うものを大きく開けます。",
    },
  },
  {
    id: "tesla-p100",
    file: "File:Nvidia@16nm@Pascal@GP100@Tesla P100@T Taiwan 1912A1 PN9G70.S6W GP100-897-A1 DSC06336-DSC06336.jpg",
    alt: { en: "A black NVIDIA chip marked GP100, with one large die in the middle and four smaller ones beside it", ja: "中央に大きなダイ、その両側に4つの小さなダイがある、GP100と書かれたNVIDIAの黒いチップ" },
    caption: {
      en: "The GP100 chip of an NVIDIA P100 GPU. The first Transformer was trained on one machine with eight P100 GPUs. The large version took 3.5 days.",
      ja: "NVIDIAのP100というGPUに載っている、GP100チップです。最初のTransformerは、P100を8基積んだ1台のマシンで学習されました。大きいほうのモデルでも、かかった時間は3.5日です。",
    },
  },
  {
    id: "mechanical-counter",
    file: "File:Teller (0).jpg",
    alt: { en: "The inside of a hand counter, with four number wheels on one axle", ja: "1本の軸に4つの数字の輪が並んだ、手動カウンターの内部" },
    caption: {
      en: "The wheels of a hand counter. The first wheel turns with every click, and each next one turns ten times slower. Read together, they name every number. The encodings on this page also use fast and slow wheels.",
      ja: "手動カウンターの内部です。最初の輪は1回押すごとに回り、隣の輪は10分の1の速さで回ります。すべての輪を合わせて読むと、どの数も表せます。このページの位置の表し方も、速い輪と遅い輪を組み合わせています。",
    },
  },
  {
    id: "tide-machine",
    file: "File:Tide-predicting machine.JPG",
    alt: { en: "A long glass case with four rows of round metal wheels, in the Deutsches Museum", ja: "丸い金属の輪が4段に並ぶ、ドイツ博物館の細長いガラスケース" },
    caption: {
      en: "A tide-predicting machine in the Deutsches Museum. Each wheel turns at its own speed, and the machine adds their motions. Here, sines and cosines of many speeds describe a time. In a Transformer, they describe a position in a sentence.",
      ja: "ドイツ博物館にある、潮の満ち引きを予測する機械です。輪はそれぞれ違う速さで回り、機械はその動きを足し合わせます。いろいろな速さのサインとコサインで、この機械は時刻を表し、Transformerは文の中の位置を表します。",
    },
  },
  {
    id: "telephone-switchboard",
    file: "File:Bell telephone magazine (1922) (14569672417).jpg",
    alt: { en: "A row of telephone operators at a long switchboard, with supervisors standing and sitting behind them", ja: "長い電話交換台に並んで座る交換手たちと、その後ろで立ったり座ったりしている監督役の人たち" },
    caption: {
      en: "Telephone operators at a switchboard, from Bell Telephone Magazine. Each call goes to one operator, not to all of them, so the calls have to be spread evenly. A router has the same job with tokens and experts.",
      ja: "アメリカの電話会社の雑誌に載った、交換台の電話交換手たちです。1本の電話に応じるのは全員ではなく1人なので、電話が一部の人に偏らないように振り分ける必要があります。ルーターも、トークンとエキスパートについて同じ仕事をします。",
    },
  },
] as const satisfies readonly PhotoSpec[];
