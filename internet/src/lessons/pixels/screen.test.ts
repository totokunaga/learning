import { describe, expect, it } from "vitest";
import {
  bytesPerSecond,
  colorCount,
  findPixel,
  frameBufferBytes,
  frameMs,
  matches,
  PHONE,
  rowFrames,
  TARGETS,
  visiblePixels,
  zoomBox,
} from "./screen";

describe("frame buffer arithmetic", () => {
  it("needs 7,776,000 bytes for one 1080 × 2400 picture at 3 bytes per pixel", () => {
    expect(PHONE.width * PHONE.height).toBe(2_592_000);
    expect(frameBufferBytes(PHONE.width, PHONE.height, 3)).toBe(7_776_000);
    expect(frameBufferBytes(PHONE.width, PHONE.height, 4)).toBe(10_368_000);
  });

  it("gives 16,777,216 colors with 8 bits per subpixel", () => {
    expect(colorCount(8)).toBe(16_777_216);
  });

  it("redraws every 16.7 ms at 60 Hz and 8.3 ms at 120 Hz", () => {
    expect(frameMs(60)).toBeCloseTo(16.67, 2);
    expect(frameMs(120)).toBeCloseTo(8.33, 2);
    expect(bytesPerSecond(PHONE.width, PHONE.height, 3, 120)).toBe(933_120_000);
  });
});

describe("mixing", () => {
  it("accepts a color within the tolerance and rejects one channel off", () => {
    expect(matches({ r: 250, g: 245, b: 10 }, TARGETS.yellow)).toBe(true);
    expect(matches({ r: 255, g: 200, b: 0 }, TARGETS.yellow)).toBe(false);
  });
});

describe("zooming", () => {
  const screen = { w: 72, h: 160 };
  const target = { x: 20, y: 40 };

  it("shows the whole screen at zoom 0 and the target pixel in the middle at zoom 1", () => {
    const all = zoomBox(0, target, screen, 0.75);
    expect(all.x).toBeLessThanOrEqual(0);
    expect(all.y).toBeLessThanOrEqual(0);
    expect(all.x + all.w).toBeGreaterThanOrEqual(72);
    expect(all.y + all.h).toBeGreaterThanOrEqual(160);
    const one = zoomBox(1, target, screen, 0.75);
    expect(one.w).toBeCloseTo(1);
    expect(one.x + one.w / 2).toBeCloseTo(20.5);
    expect(one.y + one.h / 2).toBeCloseTo(40.5);
  });

  it("shrinks steadily and never loses the target", () => {
    let last = Infinity;
    for (let z = 0; z <= 1.0001; z += 0.05) {
      const b = zoomBox(z, target, screen, 0.75);
      expect(b.w).toBeLessThan(last);
      last = b.w;
      expect(target.x + 0.5).toBeGreaterThan(b.x);
      expect(target.x + 0.5).toBeLessThan(b.x + b.w);
      expect(target.y + 0.5).toBeGreaterThan(b.y);
      expect(target.y + 0.5).toBeLessThan(b.y + b.h);
    }
  });

  it("lists only the pixels in view", () => {
    expect(visiblePixels(zoomBox(0, target, screen, 0.75), screen).count).toBe(72 * 160);
    const v = visiblePixels(zoomBox(1, target, screen, 0.75), screen);
    expect(v.count).toBeLessThanOrEqual(3);
    expect(v.x0).toBe(20);
    expect(v.x1).toBe(21);
  });
});

describe("finding a pixel", () => {
  // Four pixels in a row: white, black, mid gray, red.
  const data = [255, 255, 255, 255, 0, 0, 0, 255, 128, 128, 128, 255, 230, 20, 20, 255];

  it("picks the brightest, darkest, grayest, and most colorful pixel", () => {
    expect(findPixel(data, 4, 1, "white")).toEqual({ x: 0, y: 0 });
    expect(findPixel(data, 4, 1, "black")).toEqual({ x: 1, y: 0 });
    expect(findPixel(data, 4, 1, "gray")).toEqual({ x: 2, y: 0 });
    expect(findPixel(data, 4, 1, "color")).toEqual({ x: 3, y: 0 });
  });
});

describe("scanning", () => {
  it("shows the new frame above the scan line and the old one below", () => {
    expect(rowFrames(frameMs(60) * 1.5, 60, 10)).toEqual([1, 1, 1, 1, 1, 0, 0, 0, 0, 0]);
    expect(rowFrames(frameMs(120) * 1.5, 120, 10)).toEqual([1, 1, 1, 1, 1, 0, 0, 0, 0, 0]);
    expect(rowFrames(frameMs(60) * 3.05, 60, 10)).toEqual([3, 2, 2, 2, 2, 2, 2, 2, 2, 2]);
  });
});
