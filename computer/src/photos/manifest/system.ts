import type { PhotoSpec } from "../types";

export const photos = [
  {
    id: "sata-connectors",
    file: "File:SATA data and power connectors.jpg",
    alt: {
      en: "The back edge of an HDD with two black connectors full of gold pins",
      ja: "金色のピンが並ぶ黒いコネクタが2つある、HDDの後ろの端",
      fr: "Le bord arrière d’un HDD avec deux connecteurs noirs remplis de broches dorées",
    },
    caption: {
      en: "The back of an HDD. The short connector on the left carries data over SATA, and the long one on the right brings power.",
      ja: "HDDの後ろ側です。左の短いコネクタがSATAでデータを運び、右の長いコネクタが電気を送ります。",
      fr: "L’arrière d’un HDD. Le connecteur court, à gauche, transporte les données en SATA, et le long, à droite, apporte l’alimentation.",
    },
  },
  {
    id: "sata-cables",
    file: "File:SATA cables (2026).jpg",
    alt: {
      en: "Three SATA data cables, two black and one red, each held with a rubber band",
      ja: "輪ゴムでまとめた3本のSATAデータケーブル。2本は黒、1本は赤",
      fr: "Trois câbles de données SATA, deux noirs et un rouge, chacun tenu par un élastique",
    },
    caption: {
      en: "SATA data cables. One end plugs into the motherboard and the other into the drive. Each cable connects one drive.",
      ja: "SATAのデータケーブルです。片方の端をマザーボードに、もう片方をドライブに差します。1本のケーブルでつなぐドライブは1台です。",
      fr: "Des câbles de données SATA. Un bout se branche sur la carte mère et l’autre sur le disque. Chaque câble relie un seul disque.",
    },
  },
  {
    id: "nvme-m2-slot",
    file: "File:MSI X470 Gaming Plus Max 18509.jpg",
    alt: {
      en: "A desktop motherboard with a Samsung 960 PRO NVMe SSD in its M.2 slot, between the processor and the long PCIe slots",
      ja: "プロセッサと長いPCIeスロットの間のM.2スロットに、Samsung製の960 PROというNVMe SSDを差したデスクトップ用マザーボード",
      fr: "Une carte mère d’ordinateur de bureau avec un SSD NVMe Samsung 960 PRO dans son emplacement M.2, entre le processeur et les longs emplacements PCIe",
    },
    caption: {
      en: "An NVMe SSD, the black stick labeled 960 PRO, in the M.2 slot of a desktop motherboard. It sits between the processor and the long PCIe slots for graphics cards, and it needs no cable.",
      ja: "960 PROと書かれた黒い板が、デスクトップ用マザーボードのM.2スロットに差したNVMe SSDです。プロセッサと、グラフィックスカード用の長いPCIeスロットの間にあり、ケーブルはいりません。",
      fr: "Un SSD NVMe, la barrette noire marquée 960 PRO, dans l’emplacement M.2 d’une carte mère d’ordinateur de bureau. Il se trouve entre le processeur et les longs emplacements PCIe des cartes graphiques, et il n’a besoin d’aucun câble.",
    },
  },
  {
    id: "hdd-and-ssds",
    file: "File:SEAGATE 7200.9 160GB HDD+2230 256GB NVME SSD+SANDISK X400 256GB SSD.jpg",
    alt: {
      en: "A 3.5-inch Seagate HDD next to two small M.2 SSDs",
      ja: "3.5インチのSeagate製HDDと、その横の小さな2枚のM.2 SSD",
      fr: "Un HDD Seagate de 3,5 pouces à côté de deux petits SSD M.2",
    },
    caption: {
      en: "A 160 GB desktop HDD next to two 256 GB M.2 SSDs. The long SSD connects over SATA and the short one over NVMe. Neither has a moving part.",
      ja: "160 GBのデスクトップ用HDDと、256 GBのM.2 SSD 2枚です。長いほうのSSDはSATA、短いほうはNVMeでつながります。どちらにも動く部品はありません。",
      fr: "Un HDD d’ordinateur de bureau de 160 GB à côté de deux SSD M.2 de 256 GB. Le SSD long se connecte en SATA et le court en NVMe. Aucun des deux n’a de pièce mobile.",
    },
  },
  {
    id: "storage-racks",
    file: "File:1.2 Petabytes of Islilon Clustered Storage.jpg",
    alt: {
      en: "Tall black server racks with rows of storage servers lit in blue",
      ja: "青く光るストレージサーバーが並ぶ、背の高い黒いサーバーラック",
      fr: "De hautes baies de serveurs noires, avec des rangées de serveurs de stockage éclairés en bleu",
    },
    caption: {
      en: "Racks of storage servers in a data center. The whole cluster holds 1.2 petabytes, about 1.2 million gigabytes. The photo shows half of it.",
      ja: "データセンターに並ぶストレージサーバーのラックです。このシステム全体で1.2ペタバイト、約120万ギガバイトを記録できます。写真に写っているのはその半分です。",
      fr: "Des baies de serveurs de stockage dans un centre de données. L’ensemble du cluster contient 1,2 pétaoctet, soit environ 1,2 million de gigaoctets. La photo en montre la moitié.",
    },
  },
] as const satisfies readonly PhotoSpec[];
