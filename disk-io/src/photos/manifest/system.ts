import type { PhotoSpec } from "../types";

export const photos = [
  {
    id: "sata-connectors",
    file: "File:SATA data and power connectors.jpg",
    alt: {
      en: "The back edge of a hard drive with two black connectors full of gold pins",
      ja: "金色のピンが並ぶ黒いコネクタが2つある、ハードディスクの後ろの端",
    },
    caption: {
      en: "The back of a hard drive. The short connector on the left carries data over SATA, and the long one on the right brings power.",
      ja: "ハードディスクの後ろ側です。左の短いコネクタがSATAでデータを運び、右の長いコネクタが電気を送ります。",
    },
  },
  {
    id: "sata-cables",
    file: "File:SATA cables (2026).jpg",
    alt: {
      en: "Three SATA data cables, two black and one red, each held with a rubber band",
      ja: "輪ゴムでまとめた3本のSATAデータケーブル。2本は黒、1本は赤",
    },
    caption: {
      en: "SATA data cables. One end plugs into the motherboard and the other into the drive. Each cable connects one drive.",
      ja: "SATAのデータケーブルです。片方の端をマザーボードに、もう片方をドライブに差します。1本のケーブルでつなぐドライブは1台です。",
    },
  },
  {
    id: "nvme-m2-slot",
    file: "File:MSI X470 Gaming Plus Max 18509.jpg",
    alt: {
      en: "A desktop motherboard with a Samsung 960 PRO NVMe SSD in its M.2 slot, between the processor and the long PCIe slots",
      ja: "プロセッサと長いPCIeスロットの間のM.2スロットに、Samsung製の960 PROというNVMe SSDを差したデスクトップ用マザーボード",
    },
    caption: {
      en: "An NVMe SSD, the black stick labeled 960 PRO, in the M.2 slot of a desktop motherboard. It sits between the processor and the long PCIe slots for graphics cards, and it needs no cable.",
      ja: "960 PROと書かれた黒い板が、デスクトップ用マザーボードのM.2スロットに差したNVMe SSDです。プロセッサと、グラフィックスカード用の長いPCIeスロットの間にあり、ケーブルはいりません。",
    },
  },
  {
    id: "hdd-and-ssds",
    file: "File:SEAGATE 7200.9 160GB HDD+2230 256GB NVME SSD+SANDISK X400 256GB SSD.jpg",
    alt: {
      en: "A 3.5-inch Seagate hard drive next to two small M.2 SSDs",
      ja: "3.5インチのSeagate製ハードディスクと、その横の小さな2枚のM.2 SSD",
    },
    caption: {
      en: "A 160 GB desktop hard drive next to two 256 GB M.2 SSDs. The long SSD connects over SATA and the short one over NVMe. Neither has a moving part.",
      ja: "160 GBのデスクトップ用ハードディスクと、256 GBのM.2 SSD 2枚です。長いほうのSSDはSATA、短いほうはNVMeでつながります。どちらにも動く部品はありません。",
    },
  },
  {
    id: "storage-racks",
    file: "File:1.2 Petabytes of Islilon Clustered Storage.jpg",
    alt: {
      en: "Tall black server racks with rows of storage servers lit in blue",
      ja: "青く光るストレージサーバーが並ぶ、背の高い黒いサーバーラック",
    },
    caption: {
      en: "Racks of storage servers in a data center. The whole cluster holds 1.2 petabytes, about 1.2 million gigabytes, and the photo shows half of it.",
      ja: "データセンターに並ぶストレージサーバーのラックです。このシステム全体で1.2ペタバイト、約120万ギガバイトを記録でき、写真に写っているのはその半分です。",
    },
  },
] as const satisfies readonly PhotoSpec[];
