import type { PhotoSpec } from "../types";

export const photos = [
  {
    id: "hdd-opened",
    file: "File:Hewlett-Packard MB2000FAMYV - case opened-0234.jpg",
    alt: {
      en: "A 3.5-inch hard disk drive with its lid removed, showing a shiny platter and the actuator arm",
      ja: "ふたを外した3.5インチのハードディスクドライブ。光るプラッタとアクチュエータアームが見える",
    },
    caption: {
      en: "A 2 TB hard disk drive with its lid off. The arm rests on the yellow ramp at the platter's edge. The voice coil and its magnets sit under the silver plate at the lower right.",
      ja: "ふたを外した 2 TB のハードディスクドライブです。アームは、プラッタのふちにある黄色い台の上で休んでいます。右下の銀色の板の下に、ボイスコイルと磁石があります。",
    },
  },
  {
    id: "ssd-m2-bare",
    file: "File:SSD Samsung 960 PRO 512GB - front and back - 2018-05-27.jpg",
    alt: {
      en: "The front and back of a Samsung 960 PRO M.2 SSD, with the front label peeled off to show its chips",
      ja: "Samsung 960 PRO というM.2 SSDの表と裏。表はラベルをはがしてチップが見えている",
    },
    caption: {
      en: "A Samsung 960 PRO M.2 SSD. The top photo shows the front with its label peeled off. The four matching chips in a row are NAND flash packages. The bottom photo shows the back, with its label still on.",
      ja: "Samsung 960 PRO というM.2 SSDです。上の写真はラベルをはがしたもので、横に並んだ同じ形の4つのチップがNANDフラッシュのパッケージです。下の写真は裏側で、ラベルがついたままです。",
    },
  },
  {
    id: "ssd-mx500-revisions",
    file: "File:Micron CT2000MX500SSD1 different revisions.jpg",
    alt: {
      en: "Two opened 2.5-inch SSDs side by side. The left board has eight flash chips, the right board has two",
      ja: "開けた2.5インチのSSDが2台並んでいる。左の基板にはフラッシュのチップが8個、右の基板には2個ある",
    },
    caption: {
      en: "Two Crucial MX500 SSDs, both 2 TB, with their cases open. The 2018 drive on the left needs eight flash packages on this side. The 2021 drive on the right needs only two, because each newer package holds four times as many bits.",
      ja: "どちらも 2 TB のCrucial MX500というSSDを、ケースを開けて並べました。左の2018年のドライブは、こちら側だけでフラッシュのパッケージを8個使っています。右の2021年のドライブは2個だけです。新しいパッケージは、1個で4倍のビットを持てるからです。",
    },
  },
  {
    id: "hdd-slider",
    file: "File:Seagate Cheetah 10K.7 Disk Read Write Head details 01.jpg",
    alt: {
      en: "Close-up of a hard disk slider, a small dark block at the tip of the arm, with gold wires around it",
      ja: "ハードディスクのスライダの接写。アームの先にある小さな黒っぽい部品で、まわりに金色の配線がある",
    },
    caption: {
      en: "The slider at the tip of a hard disk arm, seen from the side that faces the platter. The pattern etched into its face is the air bearing that lets it fly. The read and write heads are at one edge, too small to see here. The gold lines carry their signals.",
      ja: "ハードディスクのアームの先にあるスライダを、プラッタ側から見たところです。表面にほられた模様が、スライダを浮かせる空気軸受けです。読み出しヘッドと書き込みヘッドは片方のふちにありますが、小さすぎてこの写真では見えません。金色の線がその信号を運びます。",
    },
  },
  {
    id: "hdd-head-over-platter",
    file: "File:Cabezal Lector de Disco Duro.JPG",
    alt: {
      en: "The tip of a hard disk arm over a dark, mirror-like platter, next to the spindle",
      ja: "鏡のように光る黒いプラッタの上にある、ハードディスクのアームの先。横にスピンドルがある",
    },
    caption: {
      en: "The arm of an opened hard disk, resting over a platter next to the spindle. The platter is polished like a mirror, so it reflects the arm.",
      ja: "開けたハードディスクのアームが、スピンドルの横でプラッタの上にあります。プラッタは鏡のようにみがかれているので、アームが映りこんでいます。",
    },
  },
  {
    id: "hdd-actuator-arm",
    file: "File:Actuator arm assembly of a hard disk drive.jpg",
    alt: {
      en: "An actuator arm taken out of a hard disk drive, with the head at its thin tip and a copper coil at the other end",
      ja: "ハードディスクから取り出したアクチュエータアーム。細い先にヘッド、反対の端に銅のコイルがある",
    },
    caption: {
      en: "An actuator arm taken out of a drive. The head is at the thin tip. The copper coil at the far end is the voice coil, which swings the arm around the bearing in the middle. The orange ribbon carries signals to the drive's board.",
      ja: "ドライブから取り出したアクチュエータアームです。細い先にヘッドがあります。反対の端にある銅のコイルがボイスコイルで、まん中の軸受けを中心にアームを振ります。オレンジ色の帯は、ドライブの基板へ信号を運ぶ配線です。",
    },
  },
  {
    id: "hdd-side-view",
    file: "File:3.5 inch hard disk drive, side view.jpg",
    alt: {
      en: "Side view of an opened hard disk with two stacked platters and arms reaching between them",
      ja: "開けたハードディスクを横から見たところ。2枚のプラッタが重なり、その間にアームが入っている",
    },
    caption: {
      en: "An opened 8.4 GB hard disk seen from the side. It has two platters and four heads, one for each surface. All the arms swing together on one pivot.",
      ja: "開けた 8.4 GB のハードディスクを横から見たところです。プラッタは2枚、ヘッドは面ごとに1つずつで4つあります。すべてのアームが、1本の軸でいっしょに動きます。",
    },
  },
  {
    id: "hdd-head-crash",
    file: "File:Head crash.JPG",
    alt: {
      en: "A hard disk platter with ring-shaped scratches near the head",
      ja: "ヘッドの近くに輪のような傷がついたハードディスクのプラッタ",
    },
    caption: {
      en: "A platter after a head crash. The rings are scratches that the head cut into the magnetic film while the drive was running. The data in those rings is gone.",
      ja: "ヘッドクラッシュを起こしたプラッタです。輪のような線は、ドライブが動いている間にヘッドが磁性の膜を削った傷です。その輪にあったデータはもう読めません。",
    },
  },
] as const satisfies readonly PhotoSpec[];
