import { describe, expect, it } from "vitest";
import { MAX_LEAK, makeBank, readBit, refreshRow, sramWrite, startSim, step, tick, waitTick, wrongBits, writePair, type Sim } from "./refresh";

const ROWS = 6;
const COLS = 12;

function run(sim: Sim, ticks: number, refreshOn: boolean): Sim {
  for (let i = 0; i < ticks; i++) sim = step(sim, refreshOn);
  return sim;
}

describe("a bank of DRAM cells", () => {
  const bank = makeBank(ROWS, COLS);
  const ones = bank.written.filter((b) => b === 1).length;

  it("starts with every bit right and a mix of 1s and 0s", () => {
    expect(wrongBits(bank)).toBe(0);
    expect(ones).toBeGreaterThan(20);
    expect(ones).toBeLessThan(ROWS * COLS - 10);
  });

  it("is the same every time, so the leaky cells do not move around", () => {
    expect(makeBank(ROWS, COLS)).toEqual(bank);
  });

  it("loses charge every tick, and an empty cell stays empty", () => {
    const later = tick(bank);
    later.charge.forEach((c, i) => {
      expect(c).toBeLessThanOrEqual(bank.charge[i]!);
      if (bank.written[i] === 0) expect(c).toBe(0);
      else expect(c).toBeLessThan(1);
    });
  });

  it("refreshing a row puts its 1s back at full charge and leaves other rows alone", () => {
    const faded = tick(tick(bank));
    const fresh = refreshRow(faded, 2);
    for (let i = 0; i < ROWS * COLS; i++) {
      const inRow = Math.floor(i / COLS) === 2;
      expect(fresh.charge[i]).toBe(inRow ? bank.written[i] : faded.charge[i]);
    }
  });
});

describe("refresh on and off", () => {
  it("never loses a bit while refresh keeps sweeping", () => {
    let sim = startSim(ROWS, COLS);
    for (let i = 0; i < 500; i++) {
      sim = step(sim, true);
      expect(wrongBits(sim.bank)).toBe(0);
    }
  });

  it("keeps even the leakiest cell above half between two visits", () => {
    expect((1 - MAX_LEAK) ** ROWS).toBeGreaterThan(0.5);
  });

  it("starts flipping bits soon after refresh stops, and in the end every 1 reads as 0", () => {
    const start = startSim(ROWS, COLS);
    const ones = start.bank.written.filter((b) => b === 1).length;
    expect(wrongBits(run(start, ROWS, false).bank)).toBe(0);
    const soon = wrongBits(run(start, 15, false).bank);
    expect(soon).toBeGreaterThan(0);
    expect(soon).toBeLessThan(ones);
    expect(wrongBits(run(start, 200, false).bank)).toBe(ones);
  });

  it("cannot fix a bit that already flipped, because refresh writes back what it reads", () => {
    const broken = run(startSim(ROWS, COLS), 30, false);
    const isWrong = (bank: Sim["bank"], i: number) => readBit(bank.charge[i]!) !== bank.written[i];
    const lost = broken.bank.charge.map((_, i) => i).filter((i) => isWrong(broken.bank, i));
    expect(lost.length).toBeGreaterThan(0);
    const later = run(broken, 60, true).bank;
    for (const i of lost) expect(isWrong(later, i)).toBe(true);
    expect(wrongBits(later)).toBeGreaterThanOrEqual(lost.length);
  });

  it("sweeps down one row per tick and wraps around to the top", () => {
    const sims = [startSim(ROWS, COLS)];
    for (let i = 0; i < ROWS + 1; i++) sims.push(step(sims.at(-1)!, true));
    expect(sims.slice(1).map((s) => s.refreshed)).toEqual([0, 1, 2, 3, 4, 5, 0]);
    expect(step(sims[0]!, false).refreshed).toBeNull();
  });
});

describe("DRAM next to SRAM", () => {
  const wait = (bit: 0 | 1, ticks: number) => {
    let p = writePair(bit);
    for (let i = 0; i < ticks; i++) p = waitTick(p);
    return p;
  };

  it("SRAM still holds a 1 after a long wait, and its two sides stay opposite", () => {
    const p = wait(1, 300);
    expect(p.sram).toEqual(sramWrite(1));
    expect(p.sram.q).not.toBe(p.sram.qBar);
  });

  it("DRAM with no refresh loses the same 1", () => {
    const p = wait(1, 300);
    expect(readBit(p.dram)).toBe(0);
    expect(readBit(wait(1, 5).dram)).toBe(1);
  });

  it("both keep a 0", () => {
    const p = wait(0, 300);
    expect(readBit(p.dram)).toBe(0);
    expect(p.sram.q).toBe(0);
  });
});
