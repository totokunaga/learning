import type { PhotoSpec } from "../types";

export const photos = [
  {
    id: "imp-panel",
    file: "File:Interface Message Processor Front Panel.jpg",
    alt: {
      en: "Front panel of the Interface Message Processor, with rows of lamps and switches",
      ja: "IMP（インターフェース・メッセージ・プロセッサ）の前面パネル。ランプとスイッチが並んでいる",
    },
    caption: {
      en: "The front panel of the first Interface Message Processor, built by BBN. At UCLA in 1969 it sent the ARPANET's first packets.",
      ja: "BBN社がつくった最初のIMP（インターフェース・メッセージ・プロセッサ）の前面パネルです。このIMPは1969年にUCLAで、ARPANETの最初のパケットを送りました。",
    },
  },
  {
    id: "ap-board",
    file: "File:Circuito cAP Lite.jpg",
    alt: { en: "Circuit board of a small Wi-Fi access point", ja: "小さなWi-Fiアクセスポイントの回路基板" },
    caption: {
      en: "Inside a MikroTik cAP lite access point. The zigzag copper lines along the bottom edge, marked CH0 and CH1, are its two antennas.",
      ja: "MikroTik社のcAP liteというアクセスポイントの中身です。下のはしにあるジグザグの銅の線（CH0とCH1）が、2本のアンテナです。",
    },
  },
  {
    id: "home-router",
    file: "File:ELECOM WRC-300FEBK WPS WiFi router.jpg",
    alt: {
      en: "Back of a black home Wi-Fi router with four numbered ports and a blue WAN port",
      ja: "黒い家庭用Wi-Fiルーターの背面。番号つきの4つのポートと、青いWANポートがある",
    },
    caption: {
      en: "The back of a home Wi-Fi router. The blue WAN port connects to the internet provider. The four numbered ports take copper Ethernet cables.",
      ja: "家庭用Wi-Fiルーターの背面です。青いWANポートは、プロバイダにつながります。番号つきの4つのポートには、銅線のイーサネットケーブルをさします。",
    },
  },
  {
    id: "laser-fiber",
    file: "File:Optical patchcord.jpg",
    alt: { en: "Red laser light glowing along a looped optical fiber in the dark", ja: "暗い中で、輪になった光ファイバーにそって赤いレーザー光が光っている" },
    caption: {
      en: "Red laser light sent into an optical fiber follows the loop instead of going straight. A little light scatters out of this short cable, so you can see it glow. Long-distance links use infrared light.",
      ja: "光ファイバーに入れた赤いレーザー光は、まっすぐ進まずに輪にそって曲がります。この短いケーブルからは光が少し外にもれるので、ケーブルが赤く光って見えます。長距離の通信には赤外線を使います。",
    },
  },
  {
    id: "fiber-cable-section",
    file: "File:Optical fiber cable-06ASD.jpg",
    alt: {
      en: "An optical fiber cable cut open, with thin colored fibers coming out of red and green tubes",
      ja: "切り開いた光ファイバーケーブル。赤と緑の管から細い色つきのファイバーが出ている",
    },
    caption: {
      en: "A fiber cable made to be buried underground, cut open. The red and green tubes each hold 12 glass fibers, which are the thin colored threads. The white tubes are empty filler.",
      ja: "地中にうめるための光ケーブルを切り開いたものです。赤と緑の管には、それぞれ12本のガラスのファイバー（細い色つきの糸）が入っています。白い管は中身のないつめものです。",
    },
  },
  {
    id: "cat6-section",
    file: "File:Cross section of a Cat6 patch cable.jpg",
    alt: {
      en: "Cut end of an Ethernet cable showing eight copper wires around a plastic cross",
      ja: "イーサネットケーブルの切り口。プラスチックの十字のまわりに8本の銅線がある",
    },
    caption: {
      en: "The cut end of a Cat6 Ethernet cable, above a ruler in millimeters. Eight copper wires, twisted in four pairs, carry the bits as changes in voltage.",
      ja: "Cat6というイーサネットケーブルの切り口です。下の目盛りはミリメートルです。2本ずつより合わせて4組にした8本の銅線が、電圧の変化でビットを運びます。",
    },
  },
  {
    id: "cisco-ags",
    file: "File:Cisco Advanced Gateway Server (AGS) router (1986) - Computer History Museum.jpg",
    alt: {
      en: "An open 1986 Cisco router with circuit boards and ribbon cables, in a museum case",
      ja: "博物館に展示された1986年のCiscoのルーター。回路基板と平たいリボンケーブルが見える",
    },
    caption: {
      en: "The Advanced Gateway Server, a Cisco router from 1986, on display at the Computer History Museum.",
      ja: "コンピューター歴史博物館に展示されている、1986年のCiscoのルーター「AGS（アドバンスト・ゲートウェイ・サーバー）」です。",
    },
  },
  {
    id: "carrier-router",
    file: "File:ASR9006.jpg",
    alt: {
      en: "A large Cisco router in a rack, with many yellow fiber cables plugged into its cards",
      ja: "ラックに入った大きなCiscoのルーター。カードに黄色い光ファイバーケーブルがたくさんささっている",
    },
    caption: {
      en: "A Cisco ASR 9006, a router built for internet providers. The yellow cables plugged into it are optical fibers.",
      ja: "プロバイダ向けにつくられたルーター、Cisco ASR 9006です。ささっている黄色いケーブルは光ファイバーです。",
    },
    credit: "Redfox hq",
  },
] as const satisfies readonly PhotoSpec[];
