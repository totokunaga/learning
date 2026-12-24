import type { Page } from "../types";
import BuildPage from "./Build";
import RegisterLabPage from "./RegisterLab";

/** Hands-on pages after the CPU lessons. They have no interview questions. */
export const challenges: readonly Page[] = [
  {
    id: "register-lab",
    title: { en: "Build a register", ja: "レジスタを組み立てよう", fr: "Construire un registre" },
    tagline: {
      en: "Start from two transistors and wire your way up to a 4-bit register",
      ja: "2個のトランジスタから始めて、4ビットのレジスタまで配線していく",
      fr: "Partez de deux transistors et câblez jusqu’à un registre de 4 bits",
    },
    icon: "🔌",
    Body: RegisterLabPage,
  },
  {
    id: "build",
    title: { en: "Build a CPU", ja: "CPUを組み立てよう", fr: "Construire un processeur" },
    tagline: {
      en: "Recall every lesson by building a CPU, one step at a time",
      ja: "これまでのレッスンを思い出しながら、CPUを1ステップずつ組み立てる",
      fr: "Revoyez chaque leçon en construisant un processeur, étape par étape",
    },
    icon: "🛠️",
    Body: BuildPage,
  },
];
