import type { PhotoSpec } from "../types";

export const photos = [
  {
    id: "old-faithful-sign",
    file: "File:2006-07-29 - 06 - Road Trip - Day 06 - United States - Wyoming - Yellowstone National Park - Sign - 4888668741.jpg",
    alt: { en: "A dark wooden sign titled Old Faithful Geyser, with a clock face above the words Expected Eruption", ja: "オールドフェイスフルの黒っぽい木の看板。時計の文字盤の下に、噴出の予想時刻を意味する「Expected Eruption」の文字がある" },
    caption: {
      en: "A sign at Old Faithful, photographed in 2006. The clock hands show the expected time of the next eruption. That time is a prediction from data, the same job as in the first demo below.",
      ja: "2006年に撮影された、オールドフェイスフルの看板です。時計の針は、次の噴出が予想される時刻を指しています。この時刻はデータをもとにした予測で、下の1つ目のデモと同じ仕事です。",
    },
  },
  {
    id: "iris-versicolor",
    file: "File:Blue Flag, Ottawa.jpg",
    alt: { en: "A deep purple iris with yellow marks on its drooping petals", ja: "垂れた花びらに黄色い模様がある、濃い紫色のアヤメ" },
    caption: {
      en: "Iris versicolor, photographed in Ottawa, Canada. In the data, its petals are 3 to 5.1 cm long.",
      ja: "カナダのオタワで撮影された Iris versicolor です。データでは、花びらの長さは3〜5.1cmです。",
    },
  },
  {
    id: "iris-virginica",
    file: "File:Iris virginica 2.jpg",
    alt: { en: "A pale blue-violet iris with yellow marks, against dark green leaves", ja: "濃い緑の葉を背景にした、黄色い模様のある淡い青紫色のアヤメ" },
    caption: {
      en: "Iris virginica. In the data, its petals are 4.5 to 6.9 cm long, so the two species overlap and no line can separate them perfectly.",
      ja: "Iris virginica です。データでは、花びらの長さは4.5〜6.9cmです。2つの種は重なっているため、どんな直線を引いても完全には分けられません。",
    },
  },
  {
    id: "snow-cholera-map",
    file: "File:Snow-cholera-map-1.jpg",
    alt: { en: "A black-and-white street map of Soho in London, with stacks of black bars along the houses, densest around a pump on Broad Street", ja: "ロンドンのソーホー地区を描いた白黒の地図。家々に沿って黒い棒が積まれ、ブロード・ストリートのポンプのまわりに集中している" },
    caption: {
      en: "John Snow's map of the 1854 cholera outbreak in London. Each short black bar is one death. Find the pump on Broad Street, just right of the center, and see how the bars gather around it.",
      ja: "1854年にロンドンで起きたコレラの流行を、ジョン・スノウが記した地図です。短い黒い棒の1本が、1人の死を表します。中央のすぐ右、ブロード・ストリートにあるポンプを探すと、そのまわりに棒が集まっていることがわかります。",
    },
  },
  {
    id: "book-scanner",
    file: "File:Internet Archive book scanner 1.jpg",
    alt: { en: "An open book lying in a V-shaped cradle under glass, inside a metal scanning frame", ja: "金属製のスキャン装置の中で、V字形の台に開いて置かれ、ガラスで押さえられた本" },
    caption: {
      en: "A book scanner at the Internet Archive in San Francisco. Every page it turns into text brings its own answers, because each word is the label for the words before it.",
      ja: "サンフランシスコのインターネット・アーカイブにある、本のスキャン装置です。この装置で文字に起こしたページは、どれも自分の中に答えを持っています。どの単語も、その前にある単語の並びに対するラベルになるからです。",
    },
  },
  {
    id: "slot-machines",
    file: "File:One-Armed Bandits at Stockmen's Hotel, Elko, Nevada (83581).jpg",
    alt: { en: "A colored postcard of people pulling the levers of slot machines built as masked cowboys, titled One-Armed Bandits", ja: "覆面をしたカウボーイの形のスロットマシンを、人々が引いているカラーの絵はがき" },
    caption: {
      en: "An old postcard from a hotel in Elko, Nevada, with slot machines built as masked bandits. The lever is the bandit's one arm. The nickname gave the multi-armed bandit problem its name.",
      ja: "アメリカのネバダ州エルコにあるホテルの、古い絵はがきです。スロットマシンが覆面の盗賊の形をしていて、レバーがその「1本の腕」にあたります。このあだ名が、多腕バンディット問題という名前のもとになりました。",
    },
  },
  {
    id: "rich-sutton",
    file: "File:Rich Sutton on Reinforcement Learning- Alpha Go Zero to 60.jpg",
    alt: { en: "A bearded man with a microphone sits on a stage next to an interviewer, in front of a row of Canadian flags", ja: "カナダの国旗が並ぶ舞台で、司会者の隣に座り、マイクを持って話すひげの男性" },
    caption: {
      en: "Richard Sutton, on the left with the microphone, speaking about reinforcement learning. He and Andrew Barto received the 2024 Turing Award for laying the foundations of the field.",
      ja: "強化学習について話すリチャード・サットン（左でマイクを持つ人物）です。Andrew Bartoとともに、この分野の基礎を築いた功績で、2024年のチューリング賞を受賞しました。",
    },
  },
  {
    id: "leslie-valiant",
    file: "File:Leslie Valiant (34913684313).jpg",
    alt: { en: "A man in glasses and a dark suit speaking at a wooden lectern", ja: "木の演台で話す、眼鏡をかけたダークスーツの男性" },
    caption: {
      en: "Leslie Valiant, who received the 2010 Turing Award. In 1984 he defined learning as being probably approximately correct (PAC). In the formula above, δ is the 'probably' and ε is the 'approximately'.",
      ja: "2010年のチューリング賞を受賞したレスリー・ヴァリアントです。1984年に、学習とは「おそらく、だいたい正しい」（PAC）状態になることだと定義しました。上の式では、δが「おそらく」、εが「だいたい」にあたります。",
    },
  },
  {
    id: "exam-hall",
    file: "File:Exam Hall.jpeg",
    alt: { en: "Rows of separate desks and chairs in a school gym, all empty, with a clock on the wall", ja: "学校の体育館に、間隔をあけて並べられた無人の机と椅子。壁には時計がある" },
    caption: {
      en: "A high school gym set up for an exam, photographed in 2014. An exam works only while nobody has seen the questions, and the same is true for a test set.",
      ja: "2014年に撮影された、試験会場になった高校の体育館です。試験が意味を持つのは、まだだれも問題を見ていないときだけです。これは、テストデータでも同じです。",
    },
  },
] as const satisfies readonly PhotoSpec[];
