import type { PhotoSpec } from "../types";

export const photos = [
  {
    id: "lcd-subpixels",
    file: "File:LCD subpixels.jpg",
    alt: { en: "Close-up of a laptop screen, showing a grid of small red, green, and blue bars", ja: "赤、緑、青の小さな棒が格子状に並ぶ、ノートパソコンの画面の拡大写真" },
    caption: {
      en: "A laptop screen up close. Each red, green, or blue bar has its own brightness number, so a picture is three matrices, one per color.",
      ja: "ノートパソコンの画面を拡大した写真です。赤、緑、青の棒は、それぞれ明るさを表す数を1つ持っています。そのため、1枚の画像は、色ごとに1つずつ、合わせて3つの行列で表せます。",
    },
  },
  {
    id: "clock-gears",
    file: "File:Clock gears.jpg",
    alt: { en: "Brass gears of different sizes behind the pendulum of a clock", ja: "時計の振り子の後ろに見える、大きさの違う真ちゅうの歯車" },
    caption: {
      en: "Gears inside a street clock. Each pair that meshes changes the turning speed by a fixed factor. From the first gear to the last, the factors multiply, just as rates do in the chain rule.",
      ja: "街頭の時計の中にある歯車です。歯車が1組かみ合うごとに、回る速さは決まった倍率で変わります。最初の歯車から最後の歯車までの倍率は、それぞれの倍率の掛け算になります。連鎖律で変化の割合を掛けていくのと、同じ仕組みです。",
    },
  },
  {
    id: "galton-board",
    file: "File:Galton box.jpg",
    alt: { en: "A wooden box with rows of pins above narrow slots, where small balls have piled up in the shape of a bell", ja: "何段も並んだ釘の下に細い溝があり、小さな玉が釣り鐘の形に積もった木の箱" },
    caption: {
      en: "A Galton board. Each ball bounces left or right at every row of pins. Many small random bounces add up, and the pile takes the shape of the bell curve.",
      ja: "ゴルトンボードという装置です。玉は、釘の段ごとに左か右へランダムにはね返りながら落ちていきます。小さな偶然がたくさん足し合わされた結果、玉の山は釣り鐘型の曲線の形になります。",
    },
  },
  {
    id: "claude-shannon",
    file: "File:C.E. Shannon. Tekniska museet 43069.jpg",
    alt: { en: "Black and white portrait of Claude Shannon in a tweed jacket and tie", ja: "ツイードの上着にネクタイを締めたクロード・シャノンの白黒の肖像写真" },
    caption: {
      en: "Claude Shannon. In 1948, at Bell Telephone Laboratories, he published the paper that defined entropy as a measure of information. It credits J. W. Tukey with the word bit.",
      ja: "クロード・シャノンです。1948年、ベル電話研究所にいたときに発表した論文で、情報を測る量としてエントロピーを定義しました。論文には、「ビット」という言葉はJ. W. Tukeyの提案によるものだと書かれています。",
    },
  },
  {
    id: "morse-key",
    file: "File:Old telegraph instruments morse key and morse sounder.JPG",
    alt: { en: "A small telegraph key with a round knob next to a larger metal sounder on a wooden base", ja: "丸いつまみのついた小さな電鍵と、木の台にのった金属製の大きな音響器" },
    caption: {
      en: "A telegraph key, left, and the sounder that clicks out the message. Morse code gives E, a very common letter in English, the shortest code, a single dot. Q gets four marks.",
      ja: "左が電信を打つための電鍵、右がメッセージを音で知らせる音響器です。モールス符号では、英語でとてもよく使う文字Eに、いちばん短い符号「点1つ」を割り当てています。一方、Qには、点と線を合わせて4つ使います。",
    },
  },
  {
    id: "homer-saddle",
    file: "File:West Homer Saddle Above Homer Tunnel.jpg",
    alt: { en: "A snowy mountain ridge that dips in the middle between two higher peaks, seen from the valley", ja: "2つの高い峰の間で中央がくぼんだ雪の尾根を、谷から見上げた写真" },
    caption: {
      en: "Homer Saddle in New Zealand. Follow the ridge from left to right and the dip is the lowest point. Climb over it from the valley and it is the highest point. A saddle point has this shape.",
      ja: "ニュージーランドのホーマー・サドルです。尾根に沿って左右に進むと、くぼみはいちばん低い場所です。ところが、谷から尾根を越えていくと、同じ場所がいちばん高い場所になります。鞍点は、このような形をしています。",
    },
  },
] as const satisfies readonly PhotoSpec[];
