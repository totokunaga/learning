import type { PhotoSpec } from "../types";

export const photos = [
  {
    id: "motherboard-cpu-and-dimm-slots",
    file: "File:Asus-ROG-Strix-Z390-F-Gaming-Motherboard 20201120 DSC6025.jpg",
    alt: {
      en: "A black motherboard seen from above, with a square CPU socket and four long, thin slots just above it",
      ja: "真上から見た黒いマザーボード。四角いCPUソケットと、そのすぐ上に細長いスロットが4本ある",
    },
    caption: {
      en: "A whole motherboard. The four long slots above the square CPU socket hold the RAM sticks. The memory bus runs between the socket and the slots through copper traces hidden inside the board.",
      ja: "マザーボード全体です。四角いCPUソケットの上にある4本の細長いスロットに、RAMスティックをさします。メモリバスは、基板の中に隠れた銅の配線パターンを通って、ソケットとスロットの間を結んでいます。",
    },
  },
  {
    id: "dimm-modules-installed",
    file: "File:Memoria RAM.JPG",
    alt: {
      en: "Two RAM sticks with blue metal covers pressed into slots on a green motherboard, with two empty black slots below them",
      ja: "緑色のマザーボードのスロットに、青い金属のカバーがついたRAMスティックが2枚さしてあり、その下に空の黒いスロットが2本ある",
    },
    caption: {
      en: "Two RAM sticks in their slots, with two empty slots below. The blue metal covers spread the heat from the chips. White clips at the ends of each slot hold the stick in place.",
      ja: "スロットにさした2枚のRAMスティックと、その下の空のスロット2本です。青い金属のカバーは、チップの熱を広げて逃がします。スロットの両端にある白いつめが、スティックを固定します。",
    },
  },
  {
    id: "dimm-slots-empty",
    file: "File:Four SDRAM DIMM slots on a computer motherboard.jpg",
    alt: {
      en: "Four empty slots on a green motherboard, two white and two black, with the labels DIMM1 to DIMM4 printed beside them",
      ja: "緑色のマザーボードにある空のスロット4本。白が2本、黒が2本で、そばにDIMM1からDIMM4の文字が印刷されている",
    },
    caption: {
      en: "Four empty slots, labeled DIMM1 to DIMM4. Inside each slot is a long row of metal contacts, one for each gold contact on the edge of a stick.",
      ja: "DIMM1からDIMM4までの、空のスロット4本です。どのスロットの中にも金属の接点が長く並んでいて、スティックのふちにある金の端子1つ1つに触れます。",
    },
  },
] as const satisfies readonly PhotoSpec[];
