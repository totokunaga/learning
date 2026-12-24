import type { PhotoSpec } from "../types";

export const photos = [
  // Lesson 4: logic gates
  {
    id: "zuse-z3-relays",
    file: "File:Nachbau Zuse-3.jpg",
    alt: {
      en: "A tall metal rack packed with rows of small blue relays and wires, part of a rebuilt Zuse Z3 computer",
      ja: "小さな青いリレーと配線がぎっしり並んだ、背の高い金属のラック。復元されたコンピュータZuse Z3の一部",
      fr: "Un grand bâti métallique rempli de rangées de petits relais bleus et de fils, une partie d’un ordinateur Zuse Z3 reconstruit",
    },
    caption: {
      en: "Part of a rebuilt Zuse Z3, a computer from 1941, before transistors existed. The blue boxes are relays, switches that an electromagnet flips. They do the same job as the transistor switches above.",
      ja: "復元されたZuse Z3の一部です。Z3は、トランジスタがまだなかった1941年のコンピュータです。青い箱はリレーと呼ばれる、電磁石で切り替えるスイッチです。上の回路でスイッチになっているトランジスタと同じ役目をしています。",
      fr: "Une partie d’un Zuse Z3 reconstruit, un ordinateur de 1941, d’avant l’invention du transistor. Les boîtiers bleus sont des relais, des interrupteurs actionnés par un électroaimant. Ils font le même travail que les interrupteurs à transistors ci-dessus.",
    },
  },
  {
    id: "sn7400-nand-chip",
    file: "File:SN7400N.jpg",
    alt: {
      en: "A black SN7400N chip with 14 silver pins in two rows, printed with the Texas Instruments logo",
      ja: "銀色のピンが2列に14本並んだ黒いSN7400Nチップ。テキサス・インスツルメンツのロゴが印刷されている",
      fr: "Une puce noire SN7400N avec 14 broches argentées sur deux rangées, marquée du logo de Texas Instruments",
    },
    caption: {
      en: "A 7400 chip made by Texas Instruments in 1973. It holds four NAND gates like the one in the gate playground above. Its 14 pins connect to those gates and to power and ground.",
      ja: "テキサス・インスツルメンツが1973年に作った7400チップです。上で試したのと同じNANDゲートが4個入っています。14本のピンは、それらのゲートと電源、グラウンドにつながっています。",
      fr: "Une puce 7400 fabriquée par Texas Instruments en 1973. Elle contient quatre portes NAND, comme celle que vous avez essayée ci-dessus. Ses 14 broches mènent à ces portes, à l’alimentation et à la masse.",
    },
  },
  {
    id: "ls00-nand-die",
    file: "File:Ti-54LS00-HD.jpg",
    alt: {
      en: "Microscope photo of a small silicon die with blue and gold circuit traces and dark bond wires at its edges",
      ja: "小さなシリコンダイの顕微鏡写真。青と金色の回路パターンがあり、縁には黒っぽいボンディングワイヤが見える",
      fr: "Photo au microscope d’une petite puce de silicium avec des pistes bleues et dorées, et des fils de connexion sombres sur ses bords",
    },
    caption: {
      en: "A microscope view of the silicon inside a 54LS00, a close relative of the 7400 that also holds four NAND gates. The die is less than 1 mm wide. The dark wires at its edges lead to the pins.",
      ja: "54LS00の中にあるシリコンを顕微鏡で見たところです。54LS00は7400の仲間で、同じくNANDゲートを4個持っています。ダイの幅は1 mm足らずです。縁にある黒っぽい線は、ピンへつながる配線です。",
      fr: "Vue au microscope du silicium d’un 54LS00, un proche parent du 7400 qui contient lui aussi quatre portes NAND. La puce mesure moins de 1 mm de large. Les fils sombres sur ses bords mènent aux broches.",
    },
  },

  // Lesson 5: binary and adding
  {
    id: "odometer-rollover",
    file: "File:Odometer rollover.jpg",
    alt: {
      en: "Three close-ups of a car odometer, showing all nines, then the number wheels mid-turn, then all zeros",
      ja: "車の走行距離計のアップ写真3枚。数字がすべて9のもの、数字の輪が回っている途中のもの、すべて0のもの",
      fr: "Trois gros plans du compteur de distance d’une voiture : d’abord rien que des 9, puis les roues chiffrées en train de tourner, puis rien que des 0",
    },
    caption: {
      en: "A car odometer rolling over after 99,999.9 miles. Every wheel turns from 9 back to 0, the same way the counter above goes from 1111 back to 0000.",
      ja: "99,999.9マイルを超えて0に戻る、車の走行距離計です。すべての輪が9から0に戻ります。上のカウンタが1111から0000に戻るのと同じしくみです。",
      fr: "Le compteur d’une voiture qui repasse à zéro après 99 999,9 miles. Chaque roue revient de 9 à 0, de la même façon que le compteur ci-dessus revient de 1111 à 0000.",
    },
  },
  {
    id: "adder-chip-7483",
    file: "File:FLH241.jpg",
    alt: {
      en: "A black chip marked FLH 241 and 7483, soldered onto a yellow circuit board",
      ja: "FLH 241と7483の文字がある黒いチップ。黄色い回路基板にはんだ付けされている",
      fr: "Une puce noire marquée FLH 241 et 7483, soudée sur une carte électronique jaune",
    },
    caption: {
      en: "A 7483 chip from 1973 adds two 4-bit numbers, the same job as the adder above. Two of them, connected through their carry pins, add 8-bit numbers.",
      ja: "1973年の7483チップです。上の加算器と同じように、4ビットの数を2つ足します。2個を繰り上がりのピンでつなげば、8ビットの数を足せます。",
      fr: "Une puce 7483 de 1973 additionne deux nombres de 4 bits, le même travail que l’additionneur ci-dessus. Deux de ces puces, reliées par leurs broches de retenue, additionnent des nombres de 8 bits.",
    },
  },

  // Lesson 6: memory
  {
    id: "core-memory-plane",
    file: "File:KL CoreMemory.jpg",
    alt: {
      en: "A square circuit board covered in a fine grid of wires, with tiny rings threaded where the wires cross",
      ja: "細い配線が細かい格子状に張られた正方形の基板。配線が交わるところに小さなリングが通されている",
      fr: "Une carte carrée couverte d’une fine grille de fils, avec de minuscules anneaux enfilés à chaque croisement",
    },
    caption: {
      en: "A core memory plane that stores 1,024 bits, one in each tiny magnetic ring. Unlike the latch, a ring keeps its bit when the power goes off.",
      ja: "1,024ビットを記憶するコアメモリの板です。小さな磁石のリング1つに1ビットずつ記憶します。ラッチと違って、リングは電源が切れてもビットを保ちます。",
      fr: "Un plan de mémoire à tores qui stocke 1 024 bits, un dans chaque minuscule anneau magnétique. Contrairement au verrou, un anneau garde son bit quand le courant est coupé.",
    },
  },
  {
    id: "ls273-register-chip",
    file: "File:Animation Technologies LifeView LR25 - Hitachi LS273-2523.jpg",
    alt: {
      en: "A black LS273 chip with ten legs on each side, soldered onto a green circuit board",
      ja: "両側に10本ずつ足がある黒いLS273チップ。緑の回路基板にはんだ付けされている",
      fr: "Une puce noire LS273 avec dix pattes de chaque côté, soudée sur une carte électronique verte",
    },
    caption: {
      en: "A 74LS273 chip holds eight flip-flops that share one clock pin, so this one chip is an 8-bit register. It has no WRITE input, so it stores its 8 inputs at every rising edge of the clock.",
      ja: "74LS273チップには、1本のクロックピンを共有するフリップフロップが8個入っています。つまり、このチップ1つが8ビットのレジスタです。WRITE入力はないので、クロックが立ち上がるたびに8本の入力を記憶します。",
      fr: "Une puce 74LS273 contient huit bascules qui partagent une même broche d’horloge : cette seule puce est donc un registre de 8 bits. Elle n’a pas d’entrée WRITE, donc elle enregistre ses 8 entrées à chaque front montant de l’horloge.",
    },
  },
  {
    id: "zen4-die-cache",
    file: "File:AMD@5nmCCD(6nmIOD)@Zen4@Raphael@Ryzen 5 7600@100-000001015 BQ 2246SUY 9LS4795W20142 DSCx14 CCD poly@5xBF.jpg",
    alt: {
      en: "Microscope photo of a rectangular blue silicon die with dense circuit blocks at the left and right edges and even stripes in the middle",
      ja: "長方形の青いシリコンダイの顕微鏡写真。左右の端には細かい回路のブロックがあり、真ん中には均一なしま模様が並んでいる",
      fr: "Photo au microscope d’une puce de silicium bleue et rectangulaire, avec des blocs de circuits denses sur les bords gauche et droit, et des bandes régulières au milieu",
    },
    caption: {
      en: "The die that holds the cores of an AMD Ryzen 5 7600, seen under a microscope. It is about 10 mm wide. The cores sit along the left and right edges, and the evenly striped blocks between them are cache memory.",
      ja: "AMD Ryzen 5 7600のコアが入ったダイを、顕微鏡で見たところです。幅は約10 mmです。コアは左右の端に並んでいて、その間にある均一なしま模様のブロックがキャッシュメモリです。",
      fr: "La puce qui porte les cœurs d’un AMD Ryzen 5 7600, vue au microscope. Elle mesure environ 10 mm de large. Les cœurs sont placés le long des bords gauche et droit, et les blocs à bandes régulières entre eux sont de la mémoire cache.",
    },
  },
] as const satisfies readonly PhotoSpec[];
