import type { PhotoSpec } from "../types";

export const photos = [
  {
    id: "core-i7-6700k-top",
    file: "File:Intel CPU Core i7 6700K Skylake top.jpg",
    alt: { en: "Top of an Intel Core i7-6700K, a square metal lid printed with the model name, on a green circuit board", ja: "Top of an Intel Core i7-6700K, a square metal lid printed with the model name, on a green circuit board" },
    caption: { en: "A real CPU, the Intel Core i7-6700K from 2015. The metal lid covers the silicon chip and carries its heat to the cooler.", ja: "A real CPU, the Intel Core i7-6700K from 2015. The metal lid covers the silicon chip and carries its heat to the cooler." },
  },
  {
    id: "core-i7-6700k-bottom",
    file: "File:Intel CPU Core i7 6700K Skylake bottom.jpg",
    alt: { en: "Underside of an Intel Core i7-6700K, a green board covered in rows of gold pads with tiny components in the middle", ja: "Underside of an Intel Core i7-6700K, a green board covered in rows of gold pads with tiny components in the middle" },
    caption: { en: "The bottom of a Core i7-6700K. Its 1,151 gold pads press onto pins in the motherboard socket and carry power and the bus signals.", ja: "The bottom of a Core i7-6700K. Its 1,151 gold pads press onto pins in the motherboard socket and carry power and the bus signals." },
  },
  {
    id: "mos-6502-die",
    file: "File:MOS 6502 die.jpg",
    alt: { en: "Microscope photo of the MOS 6502 die, a square of purple and silver circuitry with bond wires at its edges", ja: "Microscope photo of the MOS 6502 die, a square of purple and silver circuitry with bond wires at its edges" },
    caption: { en: "The silicon chip inside a MOS 6502, an 8-bit CPU from 1975 that ran the Apple II. Like our toy CPU, it keeps its running result in an accumulator called A.", ja: "The silicon chip inside a MOS 6502, an 8-bit CPU from 1975 that ran the Apple II. Like our toy CPU, it keeps its running result in an accumulator called A." },
  },
  {
    id: "intel-4004-chip",
    file: "File:Intel C4004.jpg",
    alt: { en: "An Intel C4004 chip, a white ceramic package with a gold lid and two rows of gold pins", ja: "An Intel C4004 chip, a white ceramic package with a gold lid and two rows of gold pins" },
    caption: { en: "The Intel 4004 from 1971, the first microprocessor ever sold. Its 2,300 transistors ran a fetch, decode, execute loop like our toy CPU.", ja: "The Intel 4004 from 1971, the first microprocessor ever sold. Its 2,300 transistors ran a fetch, decode, execute loop like our toy CPU." },
  },
  {
    id: "ford-assembly-line-1913",
    file: "File:Ford assembly line - 1913.jpg",
    alt: { en: "Black and white photo of workers in caps standing along a waist-high rail, each working on a round metal part", ja: "Black and white photo of workers in caps standing along a waist-high rail, each working on a round metal part" },
    caption: { en: "A Ford factory line in 1913. Each worker does one step and slides the part to the next, so every station stays busy, like the washer, dryer and folder.", ja: "A Ford factory line in 1913. Each worker does one step and slides the part to the next, so every station stays busy, like the washer, dryer and folder." },
  },
  {
    id: "intel-486-die-package",
    file: "File:80486 open.jpg",
    alt: { en: "An opened Intel 486 package, a small rectangular silicon chip in the middle surrounded by rows of gold pins", ja: "An opened Intel 486 package, a small rectangular silicon chip in the middle surrounded by rows of gold pins" },
    caption: { en: "An Intel 486 CPU with its lid off, so you can see the silicon chip in the middle. The 486 has a 5-stage pipeline, one stage more than ours, and can finish a simple instruction every clock tick.", ja: "An Intel 486 CPU with its lid off, so you can see the silicon chip in the middle. The 486 has a 5-stage pipeline, one stage more than ours, and can finish a simple instruction every clock tick." },
  },
  {
    id: "amd-phenom-x4-die",
    file: "File:Amd phenom die.jpg",
    alt: { en: "Die of an AMD Phenom quad-core processor, a colorful square of circuit blocks split into four matching quarters", ja: "Die of an AMD Phenom quad-core processor, a colorful square of circuit blocks split into four matching quarters" },
    caption: { en: "An AMD Phenom chip from 2007 has 4 cores, like the 4-core setting in the demo above. The cores are four matching copies of the same circuit, mirrored around the middle.", ja: "An AMD Phenom chip from 2007 has 4 cores, like the 4-core setting in the demo above. The cores are four matching copies of the same circuit, mirrored around the middle." },
  },
  {
    id: "core-i9-13900k-die-labeled",
    file: "File:Intel Core i9-13900K Labelled Die Shot.jpg",
    alt: { en: "Die shot of an Intel Core i9-13900K with colored labels on 8 P-cores, 16 E-cores, the caches, the GPU and the memory controller", ja: "Die shot of an Intel Core i9-13900K with colored labels on 8 P-cores, 16 E-cores, the caches, the GPU and the memory controller" },
    caption: { en: "An Intel Core i9-13900K die from 2022, with labels added. Each of its 8 large P-cores and 16 small E-cores runs its own stream of instructions.", ja: "An Intel Core i9-13900K die from 2022, with labels added. Each of its 8 large P-cores and 16 small E-cores runs its own stream of instructions." },
  },
  {
    id: "frontier-supercomputer",
    file: "File:Frontier Supercomputer (2).jpg",
    alt: { en: "Rows of black Frontier supercomputer cabinets packed with blue cables in a bright data center", ja: "Rows of black Frontier supercomputer cabinets packed with blue cables in a bright data center" },
    caption: { en: "The Frontier supercomputer at Oak Ridge National Laboratory. Its cabinets hold more than 9,000 CPUs with 64 cores each, and one big program can spread its threads across all of them.", ja: "The Frontier supercomputer at Oak Ridge National Laboratory. Its cabinets hold more than 9,000 CPUs with 64 cores each, and one big program can spread its threads across all of them." },
  },
] as const satisfies readonly PhotoSpec[];
