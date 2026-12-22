import { describe, expect, it } from "vitest";
import { constellation, MODS, noisyPoints, pickModulation, requiredSnrDb, snrAtDistance, symbolErrorRate, bitsPerSymbol, type Mod } from "./modulation";
import { demodulate, waveform, wavelengthCm, type Bit, type Keying } from "./wave";

describe("waves", () => {
  it("gives the textbook wavelengths of the two Wi-Fi bands", () => {
    expect(wavelengthCm(2.4)).toBeCloseTo(12.5, 1);
    expect(wavelengthCm(5)).toBeCloseTo(6.0, 1);
  });

  it("lets the receiver read back every bit, on both bands and with both keyings", () => {
    const bits: Bit[] = [1, 0, 1, 1, 0, 0, 1, 0];
    for (const keying of ["amplitude", "phase"] as Keying[])
      for (const ghz of [2.4, 5]) expect(demodulate(waveform(bits, keying, ghz), bits.length, keying)).toEqual(bits);
  });

  it("flips the wave upside down for a 0 when it changes the phase", () => {
    const w = waveform([1, 0], "phase", 2.4, 48);
    const one = w[6]!;
    const zero = w[48 + 6]!;
    expect(one.y).toBeCloseTo(one.ref);
    expect(zero.y).toBeCloseTo(-zero.ref);
  });
});

describe("modulation", () => {
  it("carries 1 to 10 bits per symbol", () => {
    expect(MODS.map(bitsPerSymbol)).toEqual([1, 2, 4, 6, 8, 10]);
    for (const m of MODS) expect(constellation(m)).toHaveLength(2 ** bitsPerSymbol(m));
  });

  it("scales every constellation to an average energy of 1", () => {
    for (const m of MODS) {
      const pts = constellation(m);
      const energy = pts.reduce((sum, p) => sum + p.i * p.i + p.q * p.q, 0) / pts.length;
      expect(energy).toBeCloseTo(1, 6);
    }
  });

  it("needs more signal for each denser modulation, near the textbook values", () => {
    const need = MODS.map(requiredSnrDb);
    for (let k = 1; k < need.length; k++) expect(need[k]!).toBeGreaterThan(need[k - 1]!);
    expect(need.map((x) => Math.round(x))).toEqual([4, 8, 16, 22, 28, 34]);
  });

  it("picks the densest modulation the signal can carry, and none when it is too weak", () => {
    expect(pickModulation(40)).toBe("qam1024");
    expect(pickModulation(30)).toBe("qam256");
    expect(pickModulation(10)).toBe("qpsk");
    expect(pickModulation(5)).toBe("bpsk");
    expect(pickModulation(2)).toBeNull();
  });

  it("drops to simpler modulations as the phone walks away", () => {
    const at = (m: number) => pickModulation(snrAtDistance(m));
    expect(at(2)).toBe("qam1024");
    expect(at(12)).toBe("qam64");
    expect(at(30)).toBe("qpsk");
    expect(at(60)).toBeNull();
    const order = [1, 5, 10, 20, 30, 40, 50].map((m) => MODS.indexOf(at(m) ?? "bpsk"));
    expect(order).toEqual([...order].sort((a, b) => b - a));
  });

  it("matches the error formula when it adds noise", () => {
    for (const m of ["qpsk", "qam64", "qam1024"] as Mod[]) {
      const snr = requiredSnrDb(m);
      const pts = noisyPoints(m, snr, 11, 20000);
      const rate = pts.filter((p) => p.wrong).length / pts.length;
      expect(rate).toBeGreaterThan(symbolErrorRate(m, snr) * 0.6);
      expect(rate).toBeLessThan(symbolErrorRate(m, snr) * 1.4);
    }
  });

  it("makes no errors with a strong signal and many with a weak one", () => {
    expect(noisyPoints("qam1024", 60, 1).filter((p) => p.wrong)).toHaveLength(0);
    expect(noisyPoints("qam1024", 15, 1).filter((p) => p.wrong).length).toBeGreaterThan(200);
  });

  it("gives the same points for the same seed", () => {
    expect(noisyPoints("qam16", 12, 7)).toEqual(noisyPoints("qam16", 12, 7));
  });
});
