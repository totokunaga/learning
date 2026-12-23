export type Bit = 0 | 1;

/**
 * A toy DRAM chip: 2 banks, 8 rows per bank, 8 columns per row, one bit per cell.
 * A cell address is 7 bits, read from the top: 1 bank bit, 3 row bits, 3 column bits.
 */
export const FIELDS = ["bank", "row", "col"] as const;
export type Field = (typeof FIELDS)[number];

export const FIELD_BITS: Readonly<Record<Field, number>> = { bank: 1, row: 3, col: 3 };
export const ADDRESS_BITS = FIELD_BITS.bank + FIELD_BITS.row + FIELD_BITS.col;
export const BANKS = 2 ** FIELD_BITS.bank;
export const ROWS = 2 ** FIELD_BITS.row;
export const COLS = 2 ** FIELD_BITS.col;
export const CELLS = 2 ** ADDRESS_BITS;

export type CellAddress = Readonly<Record<Field, number>>;

export function splitAddress(address: number): CellAddress {
  return {
    bank: address >> (FIELD_BITS.row + FIELD_BITS.col),
    row: (address >> FIELD_BITS.col) & (ROWS - 1),
    col: address & (COLS - 1),
  };
}

export function joinAddress({ bank, row, col }: CellAddress): number {
  return (((bank << FIELD_BITS.row) | row) << FIELD_BITS.col) | col;
}

export type AddressBit = { field: Field; place: number; bit: Bit };

/** The address bits from the most significant down, each tagged with the field it belongs to. */
export function addressBits(address: number): readonly AddressBit[] {
  return Array.from({ length: ADDRESS_BITS }, (_, i) => {
    const place = ADDRESS_BITS - 1 - i;
    const field: Field = place >= FIELD_BITS.row + FIELD_BITS.col ? "bank" : place >= FIELD_BITS.col ? "row" : "col";
    return { field, place, bit: ((address >> place) & 1) as Bit };
  });
}

export function flipBit(address: number, place: number): number {
  return address ^ (1 << place);
}

/** What the toy chip stores: a fixed pattern of bits, so every read gives the same answer. */
export function storedBit({ bank, row, col }: CellAddress): Bit {
  const hash = ((bank * 73 + row * 37 + col * 11 + row * col * 5) * 2654435761) >>> 0;
  return hash % 7 < 3 ? 1 : 0;
}

export function rowBits(bank: number, row: number): readonly Bit[] {
  return Array.from({ length: COLS }, (_, col) => storedBit({ bank, row, col }));
}

export type CellRead = { at: CellAddress; rowBuffer: readonly Bit[]; bit: Bit };

/** The steps of one read, in order: pick an address, choose the bank, open the row, copy it to the row buffer, pick the column, and send the bit out. */
export const READ_STEPS = ["pick", "bank", "row", "copy", "column", "done"] as const;
export type ReadStep = (typeof READ_STEPS)[number];

/** Opening the row copies all of its bits into the row buffer. The column then picks one of them. */
export function readCell(address: number): CellRead {
  const at = splitAddress(address);
  const rowBuffer = rowBits(at.bank, at.row);
  return { at, rowBuffer, bit: rowBuffer[at.col]! };
}

/** The three commands a memory controller sends to a bank. */
export type Command = "precharge" | "activate" | "read";

/**
 * Nanoseconds per command on a DDR4-3200 stick with 22-22-22 timings.
 * Each step takes 22 clocks of 0.625 ns, which is 13.75 ns, rounded to 14.
 */
export const COMMAND_NS: Readonly<Record<Command, number>> = { precharge: 14, activate: 14, read: 14 };

export type AccessKind = "hit" | "empty" | "miss";

export const COMMANDS_FOR: Readonly<Record<AccessKind, readonly Command[]>> = {
  hit: ["read"],
  empty: ["activate", "read"],
  miss: ["precharge", "activate", "read"],
};

/** A bank remembers which row sits in its row buffer, if any. */
export type Bank = { readonly open: number | null };
export const CLOSED_BANK: Bank = { open: null };

export type Access = { row: number; kind: AccessKind; commands: readonly Command[]; ns: number; next: Bank };

export function access(bank: Bank, row: number): Access {
  const kind: AccessKind = bank.open === row ? "hit" : bank.open === null ? "empty" : "miss";
  const commands = COMMANDS_FOR[kind];
  return { row, kind, commands, ns: commands.reduce((sum, c) => sum + COMMAND_NS[c], 0), next: { open: row } };
}

export function runQueue(bank: Bank, rows: readonly number[]): { accesses: readonly Access[]; ns: number; next: Bank } {
  const accesses: Access[] = [];
  let current = bank;
  for (const row of rows) {
    const a = access(current, row);
    accesses.push(a);
    current = a.next;
  }
  return { accesses, ns: accesses.reduce((sum, a) => sum + a.ns, 0), next: current };
}

/**
 * A queue of reads played one command at a time. `current.step` is the command running now.
 * Each tick moves to the next command, or finishes the read and starts the next one in the queue.
 */
export type Run = {
  bank: Bank;
  queue: readonly number[];
  current: { access: Access; step: number } | null;
  done: readonly Access[];
};

export const IDLE_RUN: Run = { bank: CLOSED_BANK, queue: [], current: null, done: [] };

export function enqueue(run: Run, rows: readonly number[]): Run {
  return run.current ? { ...run, queue: [...run.queue, ...rows] } : startNext({ ...run, queue: [...run.queue, ...rows] });
}

function startNext(run: Run): Run {
  const [row, ...queue] = run.queue;
  if (row === undefined) return { ...run, current: null };
  return { ...run, queue, current: { access: access(run.bank, row), step: 0 } };
}

export function tickRun(run: Run): Run {
  const { current } = run;
  if (!current) return run;
  if (current.step < current.access.commands.length - 1) return { ...run, current: { ...current, step: current.step + 1 } };
  return startNext({ ...run, bank: current.access.next, done: [...run.done, current.access], current: null });
}

/** The row in the row buffer as the student sees it: a running command has already taken effect. */
export function openRow(run: Run): number | null {
  if (!run.current) return run.bank.open;
  const command = run.current.access.commands[run.current.step];
  return command === "precharge" ? null : run.current.access.row;
}

/** A DDR4 data bus is 64 wires wide, and one read sends a burst of 8 transfers. */
export const BUS_BITS = 64;
export const BURST_LENGTH = 8;
export const BYTES_PER_BEAT = BUS_BITS / 8;
export const LINE_BYTES = BYTES_PER_BEAT * BURST_LENGTH;
/** Each of the 8 chips on the stick drives 8 of the 64 data wires. */
export const CHIPS = 8;
export const BITS_PER_CHIP = BUS_BITS / CHIPS;

export type BusStep =
  | { kind: "activate" }
  | { kind: "read" }
  | { kind: "wait" }
  | { kind: "beat"; beat: number }
  | { kind: "done" };

export const BUS_STEPS: readonly BusStep[] = [
  { kind: "activate" },
  { kind: "read" },
  { kind: "wait" },
  ...Array.from({ length: BURST_LENGTH }, (_, beat): BusStep => ({ kind: "beat", beat })),
  { kind: "done" },
];

/** Bytes that have reached the CPU once the step at `index` has finished. */
export function bytesReceived(index: number): number {
  return BUS_STEPS.slice(0, index + 1).filter((s) => s.kind === "beat").length * BYTES_PER_BEAT;
}

/** Double data rate: one transfer on the rising edge of the clock and one on the falling edge. */
export function beatEdge(beat: number): { clock: number; edge: "rising" | "falling" } {
  return { clock: Math.floor(beat / 2), edge: beat % 2 === 0 ? "rising" : "falling" };
}
