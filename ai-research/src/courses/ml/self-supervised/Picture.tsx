import type { Bi } from "../../../i18n";
import { range } from "../../../lib/math";
import { CONTRAST, isOn, type Picture as PictureData, type ShapeId } from "./contrast";

const gray = (v: number) => {
  const level = Math.round(20 + 225 * v);
  return `rgb(${level} ${level} ${level})`;
};

export const SHAPE_NAME: Readonly<Record<ShapeId, Bi>> = {
  plus: { en: "plus", ja: "十字" },
  box: { en: "box", ja: "四角" },
  cross: { en: "cross", ja: "ばつ" },
  stairs: { en: "triangle", ja: "三角" },
};
export const SHAPE_SIGN: Readonly<Record<ShapeId, string>> = { plus: "＋", box: "□", cross: "×", stairs: "◢" };

/** The 7 × 7 pixels the model sees, as SVG with its middle at (0, 0). */
export function Pixels({ picture, size }: { picture: PictureData; size: number }) {
  const px = size / 7;
  const d = range(49)
    .filter((i) => isOn(picture.shape, Math.floor(i / 7), i % 7))
    .map((i) => `M${(i % 7) * px - size / 2} ${Math.floor(i / 7) * px - size / 2}h${px}v${px}h${-px}Z`)
    .join("");
  return (
    <>
      <rect x={-size / 2} y={-size / 2} width={size} height={size} style={{ fill: gray(picture.light), stroke: "var(--muted)" }} />
      <path d={d} shapeRendering="crispEdges" style={{ fill: gray(picture.light + CONTRAST) }} />
    </>
  );
}
