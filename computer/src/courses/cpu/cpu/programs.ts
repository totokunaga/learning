import type { Bi } from "../../../i18n";
import { encode, MEM_SIZE, type Instruction } from "./isa";

export type DataCell = { addr: number; value: number; label: Bi };

export type Program = {
  id: string;
  title: Bi;
  icon: string;
  blurb: Bi;
  code: readonly Instruction[];
  data: readonly DataCell[];
};

export function assemble(program: Program): number[] {
  const mem = new Array<number>(MEM_SIZE).fill(0);
  if (program.code.length > MEM_SIZE) throw new Error(`${program.id}: code does not fit in RAM`);
  program.code.forEach((ins, addr) => {
    mem[addr] = encode(ins);
  });
  for (const cell of program.data) {
    if (cell.addr < program.code.length || cell.addr >= MEM_SIZE) {
      throw new Error(`${program.id}: data "${cell.label.en}" at ${cell.addr} overlaps code or is out of RAM`);
    }
    mem[cell.addr] = cell.value & 0xff;
  }
  return mem;
}

export const PROGRAMS: readonly Program[] = [
  {
    id: "add",
    title: { en: "Add two numbers", ja: "2つの数を足す", fr: "Additionner deux nombres" },
    icon: "➕",
    blurb: {
      en: "Load x into A, add y, and store the answer back in RAM.",
      ja: "xをAに読み込み、yを足して、答えをRAMに書き戻します。",
      fr: "Copier x dans A, ajouter y, puis ranger la réponse dans la RAM.",
    },
    code: [{ op: "LOAD", addr: 14 }, { op: "ADD", addr: 15 }, { op: "STORE", addr: 13 }, { op: "HALT" }],
    data: [
      { addr: 13, value: 0, label: { en: "sum", ja: "和", fr: "somme" } },
      { addr: 14, value: 7, label: { en: "x", ja: "x", fr: "x" } },
      { addr: 15, value: 5, label: { en: "y", ja: "y", fr: "y" } },
    ],
  },
  {
    id: "countdown",
    title: { en: "Count down", ja: "カウントダウン", fr: "Compte à rebours" },
    icon: "⏬",
    blurb: {
      en: "Subtract 1 again and again. JNZ jumps back to address 1, not 0, because A still holds the count. It repeats until the count reaches 0.",
      ja: "1を何度も引いていきます。Aにはまだカウントが入っているので、JNZはアドレス0ではなくアドレス1へジャンプして戻ります。カウントが0になるまでくり返します。",
      fr: "Soustraire 1 encore et encore. JNZ revient à l’adresse 1, pas 0, car A contient toujours le compteur. Cela se répète jusqu’à ce que le compteur atteigne 0.",
    },
    code: [
      { op: "LOAD", addr: 15 },
      { op: "SUB", addr: 14 },
      { op: "STORE", addr: 15 },
      { op: "JNZ", addr: 1 },
      { op: "HALT" },
    ],
    data: [
      { addr: 14, value: 1, label: { en: "one", ja: "定数1", fr: "un" } },
      { addr: 15, value: 3, label: { en: "count", ja: "カウント", fr: "compteur" } },
    ],
  },
  {
    id: "multiply",
    title: { en: "Multiply 6 × 3", ja: "6 × 3 を計算する", fr: "Multiplier 6 × 3" },
    icon: "✖️",
    blurb: {
      en: "Our toy CPU has no multiply instruction. So add 6 three times, and count down by 1 after each addition.",
      ja: "このおもちゃのCPUには掛け算の命令がありません。そこで6を3回足し、足すたびに残り回数を1減らします。",
      fr: "Notre processeur jouet n’a pas d’instruction de multiplication. On ajoute donc 6 trois fois, en retirant 1 du nombre de fois restant après chaque addition.",
    },
    code: [
      { op: "LOAD", addr: 13 },
      { op: "ADD", addr: 14 },
      { op: "STORE", addr: 13 },
      { op: "LOAD", addr: 15 },
      { op: "SUB", addr: 12 },
      { op: "STORE", addr: 15 },
      { op: "JNZ", addr: 0 },
      { op: "HALT" },
    ],
    data: [
      { addr: 12, value: 1, label: { en: "one", ja: "定数1", fr: "un" } },
      { addr: 13, value: 0, label: { en: "total", ja: "合計", fr: "total" } },
      { addr: 14, value: 6, label: { en: "x", ja: "x", fr: "x" } },
      { addr: 15, value: 3, label: { en: "times left", ja: "残り回数", fr: "restant" } },
    ],
  },
];
