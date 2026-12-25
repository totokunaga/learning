import type { PhotoSpec } from "../types";

export const photos = [
  {
    id: "ssd-board-nand",
    file: "File:Samsung SSD 860 Pro internal top.jpg",
    alt: {
      en: "The green circuit board of a Samsung 860 Pro SSD, with one large black chip on the left and a SATA connector along the bottom",
      ja: "Samsung 860 Pro SSDの緑色の基板。左に大きな黒いチップが1つあり、下の辺にSATAコネクタがある",
      fr: "Le circuit imprimé vert d’un SSD Samsung 860 Pro, avec une grosse puce noire à gauche et un connecteur SATA le long du bas",
    },
    caption: {
      en: "The board of a 512 GB Samsung 860 Pro SSD. The large black package on the left holds NAND flash dies. Every bit in it is a group of trapped electrons.",
      ja: "512 GB の Samsung 860 Pro SSDの基板です。左の大きな黒いパッケージの中に、NANDフラッシュのダイが入っています。その中のビットはどれも、閉じこめた電子のかたまりです。",
      fr: "La carte d’un SSD Samsung 860 Pro de 512 GB. Le gros boîtier noir à gauche contient des puces de flash NAND. Chaque bit qu’il contient est un groupe d’électrons piégés.",
    },
  },
  {
    id: "ssd-board-packages",
    file: "File:Intel SSD 330 Series NAND flash PCB.jpg",
    alt: {
      en: "The green circuit board of an Intel SSD 330, with eight black rectangular chips marked 29F64G08 in two groups and a SATA connector on the left",
      ja: "Intel SSD 330 の緑色の基板。29F64G08 と書かれた黒い長方形のチップが8個、2つのまとまりに並び、左にSATAコネクタがある",
      fr: "Le circuit imprimé vert d’un Intel SSD 330, avec huit puces noires rectangulaires marquées 29F64G08 en deux groupes et un connecteur SATA à gauche",
    },
    caption: {
      en: "The board of an Intel SSD 330. Each of the eight black rectangles marked 29F64G08 is one NAND flash package. The flash itself is sealed inside the black plastic.",
      ja: "Intel SSD 330 の基板です。29F64G08 と書かれた8個の黒い長方形の1つ1つが、NANDフラッシュのパッケージです。フラッシュそのものは、黒いプラスチックの中に封じこめられています。",
      fr: "La carte d’un Intel SSD 330. Chacun des huit rectangles noirs marqués 29F64G08 est un boîtier de flash NAND. La flash elle-même est scellée dans le plastique noir.",
    },
  },
  {
    id: "ssd-board-controller",
    file: "File:Samsung SSD 860 Pro internal bottom.jpg",
    alt: {
      en: "The other side of the Samsung 860 Pro board: a small black chip on the left, a square Samsung chip in the middle, and a large black chip on the right",
      ja: "Samsung 860 Pro の基板の裏側。左に小さな黒いチップ、真ん中に四角い Samsung のチップ、右に大きな黒いチップがある",
      fr: "L’autre face de la carte du Samsung 860 Pro : une petite puce noire à gauche, une puce Samsung carrée au milieu et une grosse puce noire à droite",
    },
    caption: {
      en: "The other side of the same board. The square chip marked SAMSUNG and ARM in the middle is the controller, which runs the flash translation layer. On its left is a DRAM chip, and on its right is a second NAND flash package.",
      ja: "同じ基板の裏側です。真ん中の SAMSUNG と ARM の文字がある四角いチップがコントローラで、フラッシュ変換層を動かしています。その左にあるのがDRAMのチップ、右にあるのが2つ目のNANDフラッシュのパッケージです。",
      fr: "L’autre face de la même carte. La puce carrée marquée SAMSUNG et ARM, au milieu, est le contrôleur, qui exécute la couche de traduction flash. À sa gauche se trouve une puce de DRAM, et à sa droite un second boîtier de flash NAND.",
    },
  },
] as const satisfies readonly PhotoSpec[];
