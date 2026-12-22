import { describe, expect, it } from "vitest";
import { LEAD_IN, partlyWritten, readTrack, signalAt, writeTrack, type Bit } from "./track";

const byte = (n: number): Bit[] => Array.from({ length: 8 }, (_, i) => ((n >> (7 - i)) & 1) as Bit);

describe("writing and reading a track", () => {
  it("reads back every 8-bit pattern exactly as it was written", () => {
    for (let n = 0; n < 256; n++) expect(readTrack(writeTrack(byte(n))).bits).toEqual(byte(n));
  });

  it("flips the magnetization for each 1 and keeps it for each 0", () => {
    expect(writeTrack([1, 0, 0, 1, 1, 0, 1, 0])).toEqual(["up", "down", "down", "down", "up", "down", "down", "up", "up"]);
  });

  it("starts every track with the same lead-in region", () => {
    expect(writeTrack([]).at(0)).toBe(LEAD_IN);
    expect(writeTrack(byte(0xff)).at(0)).toBe(LEAD_IN);
  });

  it("gives one pulse per 1, at the start of that bit's region", () => {
    const { pulses } = readTrack(writeTrack([0, 1, 0, 0, 1, 1, 0, 0]));
    expect(pulses.map((p) => p.boundary)).toEqual([2, 5, 6]);
  });

  it("alternates the sign of consecutive pulses, because each flip undoes the one before", () => {
    const { pulses } = readTrack(writeTrack(byte(0b11011101)));
    pulses.slice(1).forEach((p, i) => expect(p.sign).toBe(-pulses[i]!.sign));
  });

  it("gives no pulses at all for a run of 0s", () => {
    expect(readTrack(writeTrack(byte(0))).pulses).toEqual([]);
  });
});

describe("read signal", () => {
  const { pulses } = readTrack(writeTrack([1, 0, 0, 0, 0, 0, 0, 1]));

  it("peaks at a flip", () => {
    expect(Math.abs(signalAt(pulses, 1))).toBeGreaterThan(0.95);
    expect(Math.abs(signalAt(pulses, 8))).toBeGreaterThan(0.95);
  });

  it("stays near zero over regions with no flip nearby", () => {
    for (const x of [3, 4, 5, 6]) expect(Math.abs(signalAt(pulses, x))).toBeLessThan(0.05);
  });

  it("swings up for a down-to-up flip and down for an up-to-down flip", () => {
    expect(signalAt(pulses, 1)).toBeLessThan(0);
    expect(signalAt(pulses, 8)).toBeGreaterThan(0);
  });
});

describe("a write in progress", () => {
  const before = writeTrack(byte(0b10110010));
  const after = writeTrack(byte(0b01001000));

  it("leaves the old track untouched before the head arrives and the new one after it leaves", () => {
    expect(partlyWritten(before, after, 0)).toEqual(before);
    expect(partlyWritten(before, after, after.length)).toEqual(after);
  });

  it("changes only the regions the head has already passed", () => {
    const mid = partlyWritten(before, after, 4);
    expect(mid.slice(0, 4)).toEqual(after.slice(0, 4));
    expect(mid.slice(4)).toEqual(before.slice(4));
  });
});
