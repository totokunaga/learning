import type { PhotoSpec } from "../types";

export const photos = [
  {
    id: "touch-panel",
    file: "File:Capacitive touchscreen.jpg",
    alt: { en: "The touch layer of a phone screen, with its fine wires visible", ja: "細い電線が見える、スマホ画面のタッチ層" },
    caption: {
      en: "The capacitive touch layer of a mobile phone screen. At this angle, light reflects off its transparent wires, which form a grid of diamonds.",
      ja: "携帯電話の画面の、静電容量式のタッチ層です。この角度だと光が反射して、ひし形の格子になった透明な電線が見えます。",
    },
  },
  {
    id: "cern-touchscreens",
    file: "File:CERN-Stumpe Capacitance Touchscreen.jpg",
    alt: { en: "Two early capacitive touchscreens built at CERN", ja: "CERNでつくられた初期の静電容量式タッチスクリーン2台" },
    caption: {
      en: "Two early capacitive touchscreens built at CERN, the European physics laboratory. Left, an x-y prototype from 1977. Right, a screen from 1972.",
      ja: "ヨーロッパの物理学研究所CERNでつくられた、初期の静電容量式タッチスクリーンです。左は1977年の x-y 方式の試作品、右は1972年の画面です。",
    },
  },
  {
    id: "phone-board-flash",
    file: "File:IPhone 4, model A1332 - mainboard-7794.jpg",
    alt: {
      en: "The main board of an iPhone 4, with a large black chip marked TOSHIBA",
      ja: "TOSHIBA と書かれた大きな黒いチップがある、iPhone 4 のメイン基板",
    },
    caption: {
      en: "One side of an iPhone 4's main board. The large chip marked TOSHIBA is the phone's flash storage, where the disk cache is kept.",
      ja: "iPhone 4 のメイン基板の片面です。TOSHIBA と書かれた大きなチップがフラッシュメモリで、ディスクキャッシュはここに置かれます。",
    },
  },
  {
    id: "phone-board-a4",
    file: "File:IPhone 4, model A1332 - mainboard-7795.jpg",
    alt: { en: "The other side of the iPhone 4 board, with a chip marked A4", ja: "A4 と書かれたチップがある、iPhone 4 の基板の反対の面" },
    caption: {
      en: "The other side of the same board. The chip marked A4 is the processor, and the phone's RAM is stacked inside the same package. The memory cache is kept in that RAM.",
      ja: "同じ基板の反対の面です。A4 と書かれたチップがプロセッサで、スマホのRAMはこのパッケージの中に重ねて入っています。メモリキャッシュは、このRAMに置かれます。",
    },
  },
  {
    id: "root-server",
    file: "File:Ams-ix.k.root-servers.net.jpg",
    alt: {
      en: "A router with labels reading K.ROOT-SERVERS.NET and ROUTER.AMS-IX.K.RIPE.NET",
      ja: "K.ROOT-SERVERS.NET と ROUTER.AMS-IX.K.RIPE.NET のラベルがついたルーター",
    },
    caption: {
      en: "Equipment for one copy of the K root server, at AMS-IX, an internet exchange in Amsterdam. The labels read K.ROOT-SERVERS.NET and ROUTER.AMS-IX.K.RIPE.NET.",
      ja: "アムステルダムのインターネット相互接続点 AMS-IX にある、K ルートサーバーのコピーの1つで使われている機器です。ラベルには K.ROOT-SERVERS.NET と ROUTER.AMS-IX.K.RIPE.NET と書かれています。",
    },
    credit: "Bas van Schaik",
  },
  {
    id: "mockapetris",
    file: "File:Paul Mockapetris.JPG",
    alt: {
      en: "Paul Mockapetris, seated, wearing glasses and a dark suit",
      ja: "めがねをかけ、濃い色のスーツを着てすわるポール・モカペトリス",
    },
    caption: {
      en: "Paul Mockapetris in Barcelona in 2013. He designed DNS and described it in RFC 882 and RFC 883 in 1983.",
      ja: "2013年、バルセロナで撮影されたポール・モカペトリスです。DNSを設計し、1983年に RFC 882 と RFC 883 で発表しました。",
    },
  },
] as const satisfies readonly PhotoSpec[];
