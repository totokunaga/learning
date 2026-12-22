import type { PhotoSpec } from "../types";

export const photos = [
  {
    id: "ssd-board-nand",
    file: "File:Samsung SSD 860 Pro internal top.jpg",
    alt: {
      en: "The green circuit board of a Samsung 860 Pro SSD, with one large black chip on the left and a SATA connector along the bottom",
      ja: "Samsung 860 Pro SSDの緑色の基板。左に大きな黒いチップが1つあり、下の辺にSATAコネクタがある",
    },
    caption: {
      en: "The board of a 512 GB Samsung 860 Pro SSD. The large black package on the left holds NAND flash dies. Every bit in it is a group of trapped electrons.",
      ja: "512 GB の Samsung 860 Pro SSDの基板です。左の大きな黒いパッケージの中に、NANDフラッシュのダイが入っています。その中のビットはどれも、閉じこめた電子のかたまりです。",
    },
  },
  {
    id: "ssd-board-packages",
    file: "File:Intel SSD 330 Series NAND flash PCB.jpg",
    alt: {
      en: "The green circuit board of an Intel SSD 330, with eight black rectangular chips marked 29F64G08 in two groups and a SATA connector on the left",
      ja: "Intel SSD 330 の緑色の基板。29F64G08 と書かれた黒い長方形のチップが8個、2つのまとまりに並び、左にSATAコネクタがある",
    },
    caption: {
      en: "The board of an Intel SSD 330. Each of the eight black rectangles marked 29F64G08 is one NAND flash package. The flash itself is sealed inside the black plastic.",
      ja: "Intel SSD 330 の基板です。29F64G08 と書かれた8個の黒い長方形の1つ1つが、NANDフラッシュのパッケージです。フラッシュそのものは、黒いプラスチックの中に封じこめられています。",
    },
  },
  {
    id: "ssd-board-controller",
    file: "File:Samsung SSD 860 Pro internal bottom.jpg",
    alt: {
      en: "The other side of the Samsung 860 Pro board: a small black chip on the left, a square Samsung chip in the middle, and a large black chip on the right",
      ja: "Samsung 860 Pro の基板の裏側。左に小さな黒いチップ、真ん中に四角い Samsung のチップ、右に大きな黒いチップがある",
    },
    caption: {
      en: "The other side of the same board. The square chip marked SAMSUNG and ARM in the middle is the controller, which runs the flash translation layer. On its left is a DRAM chip, and on its right is a second NAND flash package.",
      ja: "同じ基板の裏側です。真ん中の SAMSUNG と ARM の文字がある四角いチップがコントローラで、フラッシュ変換層を動かしています。その左にあるのがDRAMのチップ、右にあるのが2つ目のNANDフラッシュのパッケージです。",
    },
  },
] as const satisfies readonly PhotoSpec[];
