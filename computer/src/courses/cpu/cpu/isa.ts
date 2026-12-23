export const MEM_SIZE = 16;

export const OPCODES = {
  LOAD: 0b0001,
  ADD: 0b0010,
  SUB: 0b0011,
  STORE: 0b0100,
  JMP: 0b0101,
  JZ: 0b0110,
  JNZ: 0b0111,
  HALT: 0b1111,
} as const;

export type Op = keyof typeof OPCODES;
export type AddrOp = Exclude<Op, "HALT">;
export type Instruction = { op: AddrOp; addr: number } | { op: "HALT" };

const OP_BY_CODE = new Map<number, Op>((Object.keys(OPCODES) as Op[]).map((op) => [OPCODES[op], op]));

export function encode(ins: Instruction): number {
  const operand = ins.op === "HALT" ? 0 : ins.addr & 0xf;
  return (OPCODES[ins.op] << 4) | operand;
}

export function decode(byte: number): Instruction | null {
  const op = OP_BY_CODE.get((byte >> 4) & 0xf);
  if (op === undefined) return null;
  return op === "HALT" ? { op } : { op, addr: byte & 0xf };
}

export function mnemonic(ins: Instruction): string {
  return ins.op === "HALT" ? "HALT" : `${ins.op} ${ins.addr}`;
}

export function bits(value: number, width: number): string {
  return (value & ((1 << width) - 1)).toString(2).padStart(width, "0");
}
