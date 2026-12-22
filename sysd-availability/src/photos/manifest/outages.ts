import type { PhotoSpec } from "../types";

export const photos = [
  {
    id: "outage-lga-bsod",
    file: "File:CrowdStrike BSOD at LGA.jpg",
    alt: {
      en: "Tall display screens in an airport baggage hall, each showing a Windows blue screen",
      ja: "空港の手荷物受取所に並ぶ縦長の画面。どの画面にもWindowsのブルースクリーンが映っている",
    },
    caption: {
      en: "Baggage claim at LaGuardia Airport, New York, on 19 July 2024. Every display shows the same blue screen.",
      ja: "2024年7月19日、ニューヨークのラガーディア空港の手荷物受取所。どの画面にも同じブルースクリーンが表示されています。",
    },
  },
  {
    id: "outage-bali-queue",
    file: "File:Ngurah Rai Microsoft Outage 2024.jpg",
    alt: {
      en: "A crowd of passengers with luggage queueing at AirAsia check-in counters",
      ja: "荷物を持った大勢の乗客が、エアアジアのチェックインカウンターに並んでいる",
    },
    caption: {
      en: "AirAsia passengers queue at Bali's airport on 19 July 2024. With the airline's systems down, staff checked people in by hand with pen and paper.",
      ja: "2024年7月19日、バリの空港で列を作るエアアジアの乗客。航空会社のシステムが止まったため、係員は紙とペンを使い、手作業で搭乗手続きをしました。",
    },
  },
  {
    id: "outage-bank-closed",
    file: "File:CrowdStrike outage at ASB in Palmerston North.jpg",
    alt: {
      en: "A handwritten note on a bank's glass door saying the branch is closed because of the outage",
      ja: "銀行のガラス戸にはられた手書きの紙。障害のため支店を閉めていると書いてある",
    },
    caption: {
      en: "An ASB bank branch in Palmerston North, New Zealand, closed until its systems were running again. The note says the bank's app, ATMs, and cards still worked.",
      ja: "ニュージーランドのパーマストンノースにあるASB銀行の支店。システムが復旧するまで店を閉めていました。はり紙には、アプリ・ATM・カードは使えると書かれています。",
    },
  },
  {
    id: "outage-checkout",
    file: "File:Self-serve checkout register affected by CrowdStrike incident - 20 July 2024.jpg",
    alt: {
      en: "A supermarket self-checkout with a blue screen, covered by a basket and a closed sign",
      ja: "ブルースクリーンのまま、かごと「休止中」の紙をかぶせられたスーパーのセルフレジ",
    },
    caption: {
      en: "A self-checkout at a Coles supermarket in Melbourne, Australia, on 20 July 2024. Staff closed it with a basket and a sign.",
      ja: "2024年7月20日、オーストラリアのメルボルンにあるスーパー「Coles」のセルフレジ。店員がかごとはり紙で使えないようにしていました。",
    },
  },
  {
    id: "fail-head-crash",
    file: "File:Hard disk head crash.jpg",
    alt: {
      en: "An opened hard disk. A ring-shaped scratch runs around the shiny platter under the arm",
      ja: "開けたハードディスク。アームの下の光る円盤に、輪の形の傷がついている",
    },
    caption: {
      en: "A hard disk after a head crash. The tip of the arm touched the spinning platter and scratched the ring you can see.",
      ja: "ヘッドクラッシュを起こしたハードディスク。アームの先端が回転中の円盤にふれて、写真に見える輪の形の傷をつけました。",
    },
  },
  {
    id: "fail-capacitors",
    file: "File:Vp6 blown capacitor.jpg",
    alt: {
      en: "A dusty computer motherboard with one capacitor burst open in the middle",
      ja: "ほこりをかぶったパソコンのマザーボード。中央のコンデンサが1つ破裂している",
    },
    caption: {
      en: "A computer motherboard with a burst capacitor in the middle. Several capacitors around it are bulging or leaking.",
      ja: "中央のコンデンサが破裂したパソコンのマザーボード。まわりのコンデンサもいくつか、ふくらんだり中身がもれたりしています。",
    },
  },
  {
    id: "spare-generators",
    file: "File:Una batteria di grossi generatori alimentati a gasolio in un Data Center in via di ultimazione.jpg",
    alt: {
      en: "A walled yard next to a data center, with a row of exhaust stacks on top",
      ja: "データセンターの横にある、壁に囲まれた設備。上に排気筒が並んでいる",
    },
    caption: {
      en: "A row of large diesel generators at a nearly finished data center. Each exhaust stack on top belongs to one generator.",
      ja: "完成間近のデータセンターに並ぶ、大きなディーゼル発電機。上に見える排気筒は、発電機1台に1本ずつついています。",
    },
  },
  {
    id: "spare-psu",
    file: "File:FSC Primergy TX200 0015.JPG",
    alt: {
      en: "Two identical power supply modules with handles, pulled partway out of the back of a server",
      ja: "取っ手のついた同じ形の電源モジュールが2つ、サーバーの背面から少し引き出されている",
    },
    caption: {
      en: "The back of a server with two power supplies, both pulled partway out. Each one has its own power socket. A server built like this keeps running when one power supply fails.",
      ja: "電源装置を2つ積んだサーバーの背面。どちらも少し引き出されています。電源コードの差しこみ口は、装置ごとに1つずつあります。このように作られたサーバーは、電源装置が1つ故障しても動き続けます。",
    },
  },
] as const satisfies readonly PhotoSpec[];
