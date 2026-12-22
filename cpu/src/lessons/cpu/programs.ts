import { encode, MEM_SIZE, type Instruction } from "./isa";

export type DataCell = { addr: number; value: number; label: string };

export type Program = {
  id: string;
  title: string;
  icon: string;
  blurb: string;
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
      throw new Error(`${program.id}: data "${cell.label}" at ${cell.addr} overlaps code or is out of RAM`);
    }
    mem[cell.addr] = cell.value & 0xff;
  }
  return mem;
}

export const PROGRAMS: readonly Program[] = [
  {
    id: "add",
    title: "Add two numbers",
    icon: "➕",
    blurb: "Load x into A, add y, and store the answer back in RAM.",
    code: [{ op: "LOAD", addr: 14 }, { op: "ADD", addr: 15 }, { op: "STORE", addr: 13 }, { op: "HALT" }],
    data: [
      { addr: 13, value: 0, label: "sum" },
      { addr: 14, value: 7, label: "x" },
      { addr: 15, value: 5, label: "y" },
    ],
  },
  {
    id: "countdown",
    title: "Count down",
    icon: "⏬",
    blurb: "Subtract 1 again and again. JNZ jumps back to address 1 until the count reaches 0.",
    code: [
      { op: "LOAD", addr: 15 },
      { op: "SUB", addr: 14 },
      { op: "STORE", addr: 15 },
      { op: "JNZ", addr: 1 },
      { op: "HALT" },
    ],
    data: [
      { addr: 14, value: 1, label: "one" },
      { addr: 15, value: 3, label: "count" },
    ],
  },
  {
    id: "multiply",
    title: "Multiply 6 × 3",
    icon: "✖️",
    blurb: "Our CPU has no multiply instruction, so add 6 three times and count down after each one.",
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
      { addr: 12, value: 1, label: "one" },
      { addr: 13, value: 0, label: "total" },
      { addr: 14, value: 6, label: "x" },
      { addr: 15, value: 3, label: "times" },
    ],
  },
];
