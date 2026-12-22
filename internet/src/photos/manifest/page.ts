import type { PhotoSpec } from "../types";

export const photos = [
  {
    id: "tcp-inventors",
    file: "File:Dr Vint Cerf ForMemRS.jpg",
    credit: "Duncan Hull",
    alt: {
      en: "A man with a white beard in a dark three-piece suit and a red patterned tie, standing in front of a gray background",
      ja: "白いあごひげの男性。濃い色のスリーピーススーツに赤い柄のネクタイをしめ、灰色の背景の前に立っている",
    },
    caption: {
      en: "Vint Cerf, a computer scientist. In 1974 he and Bob Kahn published the paper that first described TCP.",
      ja: "コンピューター科学者のヴィントン・サーフです。1974年、サーフとボブ・カーンは、TCPのしくみを初めて示した論文を発表しました。",
    },
  },
  {
    id: "data-center",
    file: "File:BalticServers data center.jpg",
    alt: {
      en: "Rows of black server computers on metal shelves, each shelf edged with a strip of blue light",
      ja: "金属の棚に黒いサーバーがずらりと並び、棚のふちに青い光の帯が走っている",
    },
    caption: {
      en: "A server room at BalticServers, with server computers stacked on metal shelves. Web server programs run on computers like these. They wait for requests and send back files.",
      ja: "BalticServersのサーバールームです。金属の棚にサーバーのコンピューターが積み重なっています。ウェブサーバーは、こうしたコンピューターで動くプログラムで、リクエストを待ってファイルを送り返します。",
    },
  },
  {
    id: "first-web-server",
    file: "File:NeXTcube first webserver.JPG",
    alt: {
      en: "A black cube-shaped computer with a handwritten label, next to a black monitor, keyboard, mouse, and an old green book in a museum case",
      ja: "手書きのラベルが貼られた黒い立方体のコンピューター。横に黒いモニター、キーボード、マウス、古い緑色の本が展示されている",
    },
    caption: {
      en: "The NeXT computer that Tim Berners-Lee used at CERN as the first web server, on show at the Science Museum in London. The label on the cube says \"This machine is a server. DO NOT POWER IT DOWN!!\"",
      ja: "ティム・バーナーズ＝リーがCERNで最初のウェブサーバーとして使ったNeXT社のコンピューターです。ロンドンの科学博物館に展示されています。本体のラベルには、英語で「これはサーバーです。電源を切らないで！！」と書かれています。",
    },
  },
  {
    id: "berners-lee",
    file: "File:Tim Berners-Lee April 2009.jpg",
    credit: "Enrique Dans",
    alt: {
      en: "A man in a dark jacket, light blue shirt, and gray tie, standing in front of a white wall",
      ja: "濃い色の上着に水色のシャツと灰色のネクタイの男性が、白い壁の前に立っている",
    },
    caption: {
      en: "Tim Berners-Lee in 2009. At CERN in 1990 he wrote the first web server and the first web browser.",
      ja: "2009年のティム・バーナーズ＝リーです。1990年、CERNで最初のウェブサーバーと最初のウェブブラウザのプログラムを書きました。",
    },
  },
  {
    id: "oled-subpixels",
    file: "File:Матрица смартфона ( Super amoled).jpg",
    credit: "Mikhail Gribkov",
    alt: {
      en: "Diagonal rows of small red squares, green bars, and larger blue rectangles on a black background",
      ja: "黒い背景に、小さな赤い四角、緑の棒、大きめの青い長方形がななめの列に並んでいる",
    },
    caption: {
      en: "A Super AMOLED phone screen under a microscope. The colors and edges in this photo have been strongly enhanced. The subpixels are not three equal stripes. Each one makes its own light, and the blue ones are the largest.",
      ja: "顕微鏡で見たスマホの有機EL（Super AMOLED）画面です。この写真は色とふちを強調しています。サブピクセルは同じ大きさの3本のすじではありません。1つ1つが自分で光り、青がいちばん大きくなっています。",
    },
  },
  {
    id: "lcd-subpixels",
    file: "File:Screen of iPod touch at 400X.jpg",
    alt: {
      en: "A tight grid of thin vertical stripes in red, green, and blue, separated by black lines",
      ja: "赤・緑・青の細い縦のすじが、黒い線で区切られてぎっしり並んでいる",
    },
    caption: {
      en: "The LCD screen of an iPod touch under a microscope at 400 times magnification. Each pixel is a red, a green, and a blue stripe, and a backlight shines through them from behind. All three are lit here, so from a normal distance this patch looks white.",
      ja: "iPod touchの液晶（LCD）画面を、顕微鏡で400倍にして見たものです。1つの画素は赤・緑・青の細いすじでできていて、うしろからバックライトの光が通ります。ここでは3色とも光っているので、ふつうの距離から見ると白に見えます。",
    },
  },
] as const satisfies readonly PhotoSpec[];
