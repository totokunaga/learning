import type { Box, Frame, Point } from "../../../components/viz";

/** A frame for a `Canvas` with (0, 0) in the middle and the same length per unit both ways, so angles look right. `reach` units fit on each side. */
export function squareFrame({ w, h, narrow }: Box, reach: number, pad = 10): Frame {
  const unit = (Math.min(w, h) / 2 - pad) / reach;
  const x = (v: number) => w / 2 + v * unit;
  const y = (v: number) => h / 2 - v * unit;
  return {
    x,
    y,
    xInv: (px) => (px - w / 2) / unit,
    yInv: (px) => (h / 2 - px) / unit,
    left: 0,
    right: w,
    top: 0,
    bottom: h,
    narrow,
    clip: "none",
    path: (f) => (typeof f === "function" ? "" : f.map(([a, b]: Point, i) => `${i ? "L" : "M"}${x(a)} ${y(b)}`).join("")),
  };
}
