import type { PhotoSpec } from "../types";

export const photos = [
  {
    id: "motherboard-cpu-and-dimm-slots",
    file: "File:Asus-ROG-Strix-Z390-F-Gaming-Motherboard 20201120 DSC6025.jpg",
    alt: {
      en: "A black motherboard seen from above, with a square CPU socket and four long, thin slots just above it",
      ja: "真上から見た黒いマザーボード。四角いCPUソケットと、そのすぐ上に細長いスロットが4本ある",
      fr: "Une carte mère noire vue du dessus, avec un support de processeur carré et quatre emplacements longs et fins juste au-dessus",
    },
    caption: {
      en: "A whole motherboard. The four long slots above the square CPU socket hold the RAM sticks. The memory bus is the copper traces inside the board that connect the socket to the slots.",
      ja: "マザーボード全体です。四角いCPUソケットの上にある4本の細長いスロットに、RAMスティックをさします。メモリバスは、基板の中にある銅の配線パターンで、ソケットとスロットをつないでいます。",
      fr: "Une carte mère entière. Les quatre longs emplacements au-dessus du support carré du processeur accueillent les barrettes de RAM. Le bus mémoire, ce sont les pistes de cuivre à l’intérieur de la carte qui relient le support aux emplacements.",
    },
  },
  {
    id: "dimm-modules-installed",
    file: "File:Memoria RAM.JPG",
    alt: {
      en: "Two RAM sticks with blue metal covers pressed into slots on a green motherboard, with two empty black slots below them",
      ja: "緑色のマザーボードのスロットに、青い金属のカバーがついたRAMスティックが2枚さしてあり、その下に空の黒いスロットが2本ある",
      fr: "Deux barrettes de RAM avec des capots métalliques bleus, enfoncées dans des emplacements d’une carte mère verte, avec deux emplacements noirs vides en dessous",
    },
    caption: {
      en: "Two RAM sticks in their slots, with two empty slots below. The blue metal covers spread the heat from the chips. White clips at the ends of each slot hold the stick in place.",
      ja: "スロットにさした2枚のRAMスティックと、その下の空のスロット2本です。青い金属のカバーは、チップの熱を広げて逃がします。スロットの両端にある白いつめが、スティックを固定します。",
      fr: "Deux barrettes de RAM dans leurs emplacements, avec deux emplacements vides en dessous. Les capots métalliques bleus répartissent la chaleur des puces. Des clips blancs aux extrémités de chaque emplacement maintiennent la barrette en place.",
    },
  },
  {
    id: "dimm-slots-empty",
    file: "File:Four SDRAM DIMM slots on a computer motherboard.jpg",
    alt: {
      en: "Four empty slots on a green motherboard, two white and two black, with the labels DIMM1 to DIMM4 printed beside them",
      ja: "緑色のマザーボードにある空のスロット4本。白が2本、黒が2本で、そばにDIMM1からDIMM4の文字が印刷されている",
      fr: "Quatre emplacements vides sur une carte mère verte, deux blancs et deux noirs, avec les inscriptions DIMM1 à DIMM4 imprimées à côté",
    },
    caption: {
      en: "Four empty slots, labeled DIMM1 to DIMM4. Inside each slot is a long row of metal contacts, one for each gold contact on the edge of a stick.",
      ja: "DIMM1からDIMM4までの、空のスロット4本です。どのスロットの中にも金属の接点が長く並んでいて、スティックのふちにある金の端子1つ1つに触れます。",
      fr: "Quatre emplacements vides, marqués DIMM1 à DIMM4. Dans chaque emplacement se trouve une longue rangée de contacts métalliques, un pour chaque contact doré au bord d’une barrette.",
    },
  },
] as const satisfies readonly PhotoSpec[];
