import type { PhotoSpec } from "../types";

export const photos = [
  // Lesson 4: logic gates
  {
    id: "zuse-z3-relays",
    file: "File:Nachbau Zuse-3.jpg",
    alt: { en: "A tall metal rack packed with rows of small blue relays and wires, part of a rebuilt Zuse Z3 computer", ja: "A tall metal rack packed with rows of small blue relays and wires, part of a rebuilt Zuse Z3 computer" },
    caption: { en: "Part of a rebuilt Zuse Z3, a computer from 1941, before transistors existed. The blue boxes are relays, switches that an electromagnet flips, and they do the job of the transistors above.", ja: "Part of a rebuilt Zuse Z3, a computer from 1941, before transistors existed. The blue boxes are relays, switches that an electromagnet flips, and they do the job of the transistors above." },
  },
  {
    id: "sn7400-nand-chip",
    file: "File:SN7400N.jpg",
    alt: { en: "A black SN7400N chip with 14 silver pins in two rows, printed with the Texas Instruments logo", ja: "A black SN7400N chip with 14 silver pins in two rows, printed with the Texas Instruments logo" },
    caption: { en: "A 7400 chip made by Texas Instruments in 1973. Its 14 pins connect to four NAND gates like the one in the playground, plus power and ground.", ja: "A 7400 chip made by Texas Instruments in 1973. Its 14 pins connect to four NAND gates like the one in the playground, plus power and ground." },
  },
  {
    id: "ls00-nand-die",
    file: "File:Ti-54LS00-HD.jpg",
    alt: { en: "Microscope photo of a small square silicon die with blue and gold circuit traces and dark bond wires at its edges", ja: "Microscope photo of a small square silicon die with blue and gold circuit traces and dark bond wires at its edges" },
    caption: { en: "A microscope view of the silicon inside a 54LS00, a close relative of the 7400 that also holds four NAND gates. The die is less than 1 mm wide, and the dark threads at its edges are wires to the pins.", ja: "A microscope view of the silicon inside a 54LS00, a close relative of the 7400 that also holds four NAND gates. The die is less than 1 mm wide, and the dark threads at its edges are wires to the pins." },
  },

  // Lesson 5: binary and adding
  {
    id: "odometer-rollover",
    file: "File:Odometer rollover.jpg",
    alt: { en: "Three close-ups of a car odometer, showing all nines, then the number wheels mid-turn, then all zeros", ja: "Three close-ups of a car odometer, showing all nines, then the number wheels mid-turn, then all zeros" },
    caption: { en: "A car odometer rolling over after 99,999.9 miles. Every wheel turns from 9 back to 0, the same way the counter above goes from 1111 back to 0000.", ja: "A car odometer rolling over after 99,999.9 miles. Every wheel turns from 9 back to 0, the same way the counter above goes from 1111 back to 0000." },
  },
  {
    id: "adder-chip-7483",
    file: "File:FLH241.jpg",
    alt: { en: "A black chip marked FLH 241 and 7483, soldered onto a yellow circuit board", ja: "A black chip marked FLH 241 and 7483, soldered onto a yellow circuit board" },
    caption: { en: "A 7483 chip from 1973 adds two 4-bit numbers, the same job as the adder above. Two of them chained by their carry pins add 8-bit numbers.", ja: "A 7483 chip from 1973 adds two 4-bit numbers, the same job as the adder above. Two of them chained by their carry pins add 8-bit numbers." },
  },

  // Lesson 6: memory
  {
    id: "core-memory-plane",
    file: "File:KL CoreMemory.jpg",
    alt: { en: "A square circuit board covered in a fine grid of wires, with tiny rings threaded where the wires cross", ja: "A square circuit board covered in a fine grid of wires, with tiny rings threaded where the wires cross" },
    caption: { en: "A core memory plane that stores 1,024 bits, one in each tiny magnetic ring. Unlike the latch, a ring keeps its bit when the power goes off.", ja: "A core memory plane that stores 1,024 bits, one in each tiny magnetic ring. Unlike the latch, a ring keeps its bit when the power goes off." },
  },
  {
    id: "ls273-register-chip",
    file: "File:Animation Technologies LifeView LR25 - Hitachi LS273-2523.jpg",
    alt: { en: "A black LS273 chip with ten legs on each side, soldered onto a green circuit board", ja: "A black LS273 chip with ten legs on each side, soldered onto a green circuit board" },
    caption: { en: "A 74LS273 chip holds eight flip-flops that share one clock pin. That makes it an 8-bit register in a single chip, like the one in the demo.", ja: "A 74LS273 chip holds eight flip-flops that share one clock pin. That makes it an 8-bit register in a single chip, like the one in the demo." },
  },
  {
    id: "ddr5-ram-stick",
    file: "File:SK hynix 16GB DDR5-5600 UDIMM HMCG78AGBUA084N BA.jpg",
    alt: { en: "Two views of a green RAM stick, one showing its label and one showing a row of eight black chips", ja: "Two views of a green RAM stick, one showing its label and one showing a row of eight black chips" },
    caption: { en: "A 16 GB RAM stick, the same size as the RAM in the race. The row of eight black chips holds the data, and the gold edge plugs into the motherboard.", ja: "A 16 GB RAM stick, the same size as the RAM in the race. The row of eight black chips holds the data, and the gold edge plugs into the motherboard." },
  },
  {
    id: "m2-ssd-flash",
    file: "File:Western Digital SN850X NVME solid state drive 8TB back side.jpg",
    alt: { en: "The back of a long, thin black SSD board with two large square chips and gold contacts at one end", ja: "The back of a long, thin black SSD board with two large square chips and gold contacts at one end" },
    caption: { en: "An SSD, the slowest level in the race. The two large black chips are flash memory, which keeps your files when the power is off.", ja: "An SSD, the slowest level in the race. The two large black chips are flash memory, which keeps your files when the power is off." },
  },
  {
    id: "zen4-die-cache",
    file: "File:AMD@5nmCCD(6nmIOD)@Zen4@Raphael@Ryzen 5 7600@100-000001015 BQ 2246SUY 9LS4795W20142 DSCx14 CCD poly@5xBF.jpg",
    alt: { en: "Microscope photo of a rectangular blue silicon die with busy circuit blocks at the left and right edges and even stripes in the middle", ja: "Microscope photo of a rectangular blue silicon die with busy circuit blocks at the left and right edges and even stripes in the middle" },
    caption: { en: "The core chip of an AMD Ryzen 5 7600 under a microscope, about 10 mm wide. The cores sit along the left and right edges, and the evenly striped blocks between them are cache memory.", ja: "The core chip of an AMD Ryzen 5 7600 under a microscope, about 10 mm wide. The cores sit along the left and right edges, and the evenly striped blocks between them are cache memory." },
  },
] as const satisfies readonly PhotoSpec[];
