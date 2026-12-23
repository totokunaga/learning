import { describe, expect, it } from "vitest";
import {
  accessTime,
  averageWaitMs,
  headAt,
  PLATTER,
  RPMS,
  SCALE_STEPS,
  scaleLayout,
  SECTORS,
  sectorStartDeg,
  seekMs,
  snapshot,
  totalMs,
  TRACKS,
  trackRadius,
  transferMs,
  turnMs,
  viewNmFor,
  waitMs,
  formatNm,
  scaleBarNm,
  type Request,
} from "./disk";

const mod360 = (d: number) => ((d % 360) + 360) % 360;
const angleGap = (a: number, b: number) => Math.min(mod360(a - b), mod360(b - a));

describe("one turn and the average wait", () => {
  it("matches the quiz for 7200 RPM: 8.33 ms per turn, 4.17 ms on average", () => {
    expect(turnMs(7200)).toBeCloseTo(8.333, 3);
    expect(averageWaitMs(7200)).toBeCloseTo(4.167, 3);
  });

  it("gives the textbook averages for the other speeds", () => {
    expect(averageWaitMs(5400)).toBeCloseTo(5.556, 3);
    expect(averageWaitMs(15000)).toBeCloseTo(2, 9);
  });

  it("averages to half a turn over sectors spread evenly around the track", () => {
    for (const rpm of RPMS) {
      const gaps = Array.from({ length: 3600 }, (_, i) => i / 10);
      const mean = gaps.reduce((sum, g) => sum + waitMs(g, rpm), 0) / gaps.length;
      expect(mean).toBeCloseTo(turnMs(rpm) / 2, 2);
    }
  });

  it("never waits a full turn or more", () => {
    expect(waitMs(359.9, 7200)).toBeLessThan(turnMs(7200));
    expect(waitMs(360, 7200)).toBe(0);
    expect(waitMs(-90, 7200)).toBeCloseTo(turnMs(7200) * 0.75, 9);
  });
});

describe("seek time", () => {
  it("is zero when the head is already on the track", () => {
    expect(seekMs(0)).toBe(0);
  });

  it("takes about 0.5 ms to move one real track out of hundreds of thousands", () => {
    expect(seekMs(1 / 300_000)).toBeCloseTo(0.5, 1);
  });

  it("averages about 9 ms between random tracks, like a desktop drive", () => {
    const n = 400;
    let sum = 0;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) sum += seekMs((i - j) / (n - 1));
    expect(sum / (n * n)).toBeCloseTo(9, 1);
  });

  it("grows with distance", () => {
    expect(seekMs(0.1)).toBeLessThan(seekMs(0.5));
    expect(seekMs(0.5)).toBeLessThan(seekMs(1));
    expect(seekMs(-0.5)).toBe(seekMs(0.5));
  });
});

describe("the arm", () => {
  it("puts the head exactly over each track", () => {
    for (let t = 0; t < TRACKS; t++) {
      const { head } = headAt(t);
      expect(Math.hypot(head.x - PLATTER.x, head.y - PLATTER.y)).toBeCloseTo(trackRadius(t), 9);
    }
  });

  it("keeps every track on the platter", () => {
    expect(trackRadius(TRACKS - 1) + 12).toBeLessThan(PLATTER.r);
  });
});

describe("one read", () => {
  const requests: Request[] = [];
  for (let from = 0; from < TRACKS; from++)
    for (let to = 0; to < TRACKS; to++)
      for (let sector = 0; sector < SECTORS[to]!; sector += 3)
        for (const platterDeg of [0, 77, -200]) requests.push({ fromTrack: from, toTrack: to, sector, platterDeg, rpm: 7200 });

  it("has the sector's start under the head when the rotation wait ends", () => {
    for (const req of requests) {
      const access = accessTime(req);
      const s = snapshot(req, access, access.seekMs + access.rotationMs);
      const sectorAt = sectorStartDeg(req.toTrack, req.sector) + s.platterDeg;
      expect(angleGap(sectorAt, headAt(req.toTrack).headDeg)).toBeLessThan(1e-6);
    }
  });

  it("has the head on the target track when the seek ends, and still there afterward", () => {
    for (const req of requests) {
      const access = accessTime(req);
      expect(snapshot(req, access, access.seekMs).track).toBeCloseTo(req.toTrack, 9);
      expect(snapshot(req, access, totalMs(access) + 5).track).toBeCloseTo(req.toTrack, 9);
    }
  });

  it("goes through seek, rotate, transfer, then done, and the timer adds up to the total", () => {
    const req: Request = { fromTrack: 0, toTrack: 4, sector: 5, platterDeg: 30, rpm: 7200 };
    const a = accessTime(req);
    expect(snapshot(req, a, 0).phase).toBe("seek");
    expect(snapshot(req, a, a.seekMs + a.rotationMs / 2).phase).toBe("rotate");
    expect(snapshot(req, a, a.seekMs + a.rotationMs + a.transferMs / 2).phase).toBe("transfer");
    const end = snapshot(req, a, totalMs(a));
    expect(end.phase).toBe("done");
    expect(totalMs(end.spent)).toBeCloseTo(totalMs(a), 9);
  });

  it("skips the seek when the sector is on the head's track", () => {
    const req: Request = { fromTrack: 2, toTrack: 2, sector: 3, platterDeg: 10, rpm: 7200 };
    expect(accessTime(req).seekMs).toBe(0);
    expect(snapshot(req, accessTime(req), 0).phase).not.toBe("seek");
  });

  it("waits less than one turn and spends almost nothing on the transfer", () => {
    for (const req of requests) {
      const a = accessTime(req);
      expect(a.rotationMs).toBeGreaterThanOrEqual(0);
      expect(a.rotationMs).toBeLessThan(turnMs(7200));
      expect(a.transferMs).toBeLessThan(0.05);
    }
    expect(transferMs()).toBeCloseTo(0.032, 3);
  });
});

describe("flying height to scale", () => {
  const steps = SCALE_STEPS.map((s) => ({ ...s, layout: scaleLayout(viewNmFor(s.nm)) }));

  it("keeps the gap under the head invisible next to a hair or a blood cell, a sliver next to smoke, and clear at the last step", () => {
    const gap = Object.fromEntries(steps.map((s) => [s.id, s.layout.gapPx]));
    expect(gap.hair).toBeLessThan(0.1);
    expect(gap.bloodCell).toBeLessThan(0.5);
    expect(gap.smoke).toBeLessThan(2);
    expect(gap.gap).toBeGreaterThan(50);
  });

  it("shows each object whole at its own zoom step", () => {
    for (const s of steps.slice(0, -1)) {
      const item = s.layout.items.find((it) => it.id === s.id);
      expect(item, s.id).toBeDefined();
      expect(item!.cx - item!.r).toBeGreaterThan(0);
      expect(item!.cx + item!.r).toBeLessThan(500);
    }
  });

  it("draws every object at its real size relative to the others", () => {
    const { items } = scaleLayout(viewNmFor(80_000));
    const hair = items.find((it) => it.id === "hair")!;
    const cell = items.find((it) => it.id === "bloodCell")!;
    expect(hair.r / cell.r).toBeCloseTo(80 / 7, 9);
  });
});

describe("labels on the scale view", () => {
  it("writes lengths the way the lesson states them", () => {
    expect(formatNm(80_000)).toBe("80 µm");
    expect(formatNm(7_000)).toBe("7 µm");
    expect(formatNm(250)).toBe("250 nm");
    expect(formatNm(3)).toBe("3 nm");
  });

  it("picks a round scale bar that fits in the view", () => {
    expect(scaleBarNm(350_000)).toBe(50_000);
    expect(scaleBarNm(15)).toBe(2);
    for (const view of [15, 1250, 35_000, 350_000, 123_456]) {
      expect(scaleBarNm(view)).toBeLessThanOrEqual(view / 5);
      expect(scaleBarNm(view)).toBeGreaterThan(view / 25);
    }
  });
});
