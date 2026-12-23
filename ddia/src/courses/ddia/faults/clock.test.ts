import { describe, expect, it } from "vitest";
import { GAP_MS, GOOGLE_PPM, lostShare, stamps, worstSkewMs } from "./clock";

describe("clock drift and last write wins", () => {
  it("matches the book's numbers for 200 ppm: 6 ms after 30 s, about 17 s after a day", () => {
    expect(worstSkewMs(GOOGLE_PPM, 30)).toBeCloseTo(6);
    expect(worstSkewMs(GOOGLE_PPM, 86_400) / 1000).toBeCloseTo(17.28);
  });

  it("keeps B's later write while the skew is below the gap between the writes", () => {
    expect(stamps(GOOGLE_PPM, 1).winner).toBe("b");
    expect(lostShare(50, 30)).toBe(0);
  });

  it("drops B's later write once node 3 has fallen behind by more than the gap", () => {
    const sinceSync = 29;
    expect(worstSkewMs(GOOGLE_PPM, sinceSync)).toBeGreaterThan(GAP_MS);
    const s = stamps(GOOGLE_PPM, sinceSync);
    expect(s.winner).toBe("a");
    expect(s.b).toBeLessThan(s.a);
  });

  it("loses half of B's writes at 200 ppm with a 30 s sync, and nearly all with a daily sync", () => {
    expect(lostShare(GOOGLE_PPM, 30)).toBeCloseTo(0.5);
    expect(lostShare(GOOGLE_PPM, 86_400)).toBeGreaterThan(0.999);
  });
});
