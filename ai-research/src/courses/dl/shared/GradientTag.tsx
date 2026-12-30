import { toneColor } from "../../../components/viz";

/** At most two decimals, with a real minus sign. */
export const num = (v: number) => (Math.abs(v) < 0.005 ? 0 : v).toLocaleString("en-US", { maximumFractionDigits: 2 }).replace("-", "−");
/** A factor in a product. A negative one gets brackets. */
export const factor = (v: number) => (v < 0 && num(v) !== "0" ? `(${num(v)})` : num(v));

/** A gradient: a number on an orange tag, so it never looks like a value. `x` and `y` are its center. */
export function GradientTag({ x, y, v }: { x: number; y: number; v: number }) {
  return (
    <g>
      <rect x={x - 23} y={y - 10.5} width={46} height={21} rx={6} style={{ fill: "color-mix(in srgb, var(--s2) 40%, var(--panel))", stroke: toneColor(2) }} />
      <text x={x} y={y + 4.5} textAnchor="middle" fontWeight={700}>
        {num(v)}
      </text>
    </g>
  );
}
