/** Pixels, subpixels, the frame buffer, and refresh, as plain numbers. */

export type Rgb = { readonly r: number; readonly g: number; readonly b: number };
export const CHANNELS = ["r", "g", "b"] as const;
export type Channel = (typeof CHANNELS)[number];

/** A real phone screen to do the arithmetic with: 1080 × 2400, as on the Google Pixel 7. */
export const PHONE = { width: 1080, height: 2400 } as const;

export const frameBufferBytes = (width: number, height: number, bytesPerPixel: number) => width * height * bytesPerPixel;
export const colorCount = (bitsPerChannel: number) => 2 ** (bitsPerChannel * 3);
export const frameMs = (hz: number) => 1000 / hz;
export const bytesPerSecond = (width: number, height: number, bytesPerPixel: number, hz: number) =>
  frameBufferBytes(width, height, bytesPerPixel) * hz;

export const hexByte = (n: number) => n.toString(16).toUpperCase().padStart(2, "0");
export const cssColor = ({ r, g, b }: Rgb) => `rgb(${r} ${g} ${b})`;

/** The colors the student tries to mix. */
export const TARGETS = {
  yellow: { r: 255, g: 255, b: 0 },
  cyan: { r: 0, g: 255, b: 255 },
  magenta: { r: 255, g: 0, b: 255 },
  orange: { r: 255, g: 128, b: 0 },
  gray: { r: 128, g: 128, b: 128 },
  white: { r: 255, g: 255, b: 255 },
} as const satisfies Record<string, Rgb>;
export type Target = keyof typeof TARGETS;

/** Close enough when every channel is within `tolerance` of the target. */
export const matches = (a: Rgb, b: Rgb, tolerance = 16) => CHANNELS.every((c) => Math.abs(a[c] - b[c]) <= tolerance);

/** A rectangle in screen pixels. */
export type Box = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };

/**
 * The part of the screen in view at `zoom`, from 0 (the whole screen) to 1 (one pixel). The size shrinks
 * by the same factor for each equal step of the slider, and the target pixel slides to the center.
 */
export function zoomBox(zoom: number, target: { readonly x: number; readonly y: number }, screen: { readonly w: number; readonly h: number }, aspect: number): Box {
  const z = Math.min(1, Math.max(0, zoom));
  const startH = Math.max(screen.h, screen.w / aspect) * 1.04;
  const endH = 1 / aspect;
  const h = startH * (endH / startH) ** z;
  const w = h * aspect;
  const share = (h - endH) / (startH - endH);
  const tx = target.x + 0.5;
  const ty = target.y + 0.5;
  const cx = tx + (screen.w / 2 - tx) * share;
  const cy = ty + (screen.h / 2 - ty) * share;
  return { x: cx - w / 2, y: cy - h / 2, w, h };
}

/** The whole pixels at least partly inside `box`, clipped to the screen. */
export function visiblePixels(box: Box, screen: { readonly w: number; readonly h: number }) {
  const x0 = Math.max(0, Math.floor(box.x));
  const y0 = Math.max(0, Math.floor(box.y));
  const x1 = Math.min(screen.w, Math.ceil(box.x + box.w));
  const y1 = Math.min(screen.h, Math.ceil(box.y + box.h));
  return { x0, y0, x1, y1, count: Math.max(0, x1 - x0) * Math.max(0, y1 - y0) };
}

/** Reads one pixel from RGBA bytes laid out row by row, as a canvas returns them. */
export function pixelAt(data: ArrayLike<number>, width: number, x: number, y: number): Rgb {
  const i = (y * width + x) * 4;
  return { r: data[i]!, g: data[i + 1]!, b: data[i + 2]! };
}

export type PixelKind = "white" | "black" | "gray" | "color";

/** Finds the pixel that best fits a kind, so the student can jump to one: the brightest, darkest, most gray, or most colorful. */
export function findPixel(data: ArrayLike<number>, width: number, height: number, kind: PixelKind): { x: number; y: number } {
  const score = ({ r, g, b }: Rgb) => {
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    switch (kind) {
      case "white":
        return r + g + b;
      case "black":
        return -(r + g + b);
      case "gray":
        return -Math.abs((r + g + b) / 3 - 128) - 4 * (max - min);
      case "color":
        return max - min;
    }
  };
  let best = { x: 0, y: 0, s: -Infinity };
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const s = score(pixelAt(data, width, x, y));
      if (s > best.s) best = { x, y, s };
    }
  return { x: best.x, y: best.y };
}

/** Which frame a screen is drawing at time `t` ms, and how far down the scan has reached, from 0 to 1. */
export function scanAt(t: number, hz: number) {
  const frames = t / frameMs(hz);
  const frame = Math.floor(frames);
  return { frame, progress: frames - frame };
}

/**
 * For each row, the frame whose picture it shows at time `t`. Rows above the scan line already hold the
 * current frame. Rows below still hold the previous one until the scan reaches them.
 */
export function rowFrames(t: number, hz: number, rows: number): readonly number[] {
  const { frame, progress } = scanAt(t, hz);
  return Array.from({ length: rows }, (_, i) => (i < progress * rows ? frame : frame - 1));
}
