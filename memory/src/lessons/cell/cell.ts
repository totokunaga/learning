export type Bit = 0 | 1;

/** Charge and voltages are fractions of full: 0 is empty, 1 is full. */
export const HALF = 0.5;

export const readBit = (charge: number): Bit => (charge >= HALF ? 1 : 0);

export type WriteInputs = { wordLine: boolean; bitLine: Bit };

/** Each tick closes this share of the gap between the capacitor and the bit line. */
const FILL_RATE = 0.3;
const SNAP = 0.01;

/**
 * One moment of writing. With the word line off the transistor is open, so nothing moves.
 * With it on, charge flows until the capacitor matches the bit line.
 */
export function writeTick(charge: number, { wordLine, bitLine }: WriteInputs): number {
  if (!wordLine) return charge;
  const next = charge + (bitLine - charge) * FILL_RATE;
  return Math.abs(bitLine - next) < SNAP ? bitLine : next;
}

export const isSettled = (charge: number, inputs: WriteInputs) => writeTick(charge, inputs) === charge;

/** The bit line is a long wire. At the same voltage it holds about ten times the charge of one cell. */
export const BIT_LINE_SIZE = 10;

export type ReadPhaseId = "hold" | "precharge" | "share" | "sense" | "restore" | "close";

export const READ_PHASES: readonly ReadPhaseId[] = ["hold", "precharge", "share", "sense", "restore", "close"];

export type ReadState = {
  phase: ReadPhaseId;
  cell: number;
  bitLine: number;
  wordLine: boolean;
  senseAmp: boolean;
  /** The bit the sense amplifier decided on, once it has. */
  sensed: Bit | null;
};

export function startRead(cell: number): ReadState {
  return { phase: "hold", cell, bitLine: 0, wordLine: false, senseAmp: false, sensed: null };
}

const APPLY: Record<ReadPhaseId, (s: ReadState) => ReadState> = {
  hold: (s) => s,
  precharge: (s) => ({ ...s, bitLine: HALF }),
  share: (s) => {
    const shared = (s.cell + s.bitLine * BIT_LINE_SIZE) / (1 + BIT_LINE_SIZE);
    return { ...s, wordLine: true, cell: shared, bitLine: shared };
  },
  sense: (s) => {
    const bit = readBit(s.bitLine);
    return { ...s, senseAmp: true, sensed: bit, bitLine: bit };
  },
  restore: (s) => ({ ...s, cell: s.bitLine }),
  close: (s) => ({ ...s, wordLine: false, senseAmp: false }),
};

/** Moves the read to its next phase. The last phase stays where it is. */
export function readStep(s: ReadState): ReadState {
  const i = READ_PHASES.indexOf(s.phase);
  const next = READ_PHASES[i + 1];
  return next ? { ...APPLY[next](s), phase: next } : s;
}

export function runRead(cell: number): readonly ReadState[] {
  const states = [startRead(cell)];
  while (states.at(-1)!.phase !== "close") states.push(readStep(states.at(-1)!));
  return states;
}
