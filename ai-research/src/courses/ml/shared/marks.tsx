import { toneColor, type Tone } from "../../../components/viz";
import { useT, type Bi } from "../../../i18n";
import "./marks.css";

export type Shape = "circle" | "square" | "triangle" | "diamond" | "wedge";

const PATH: Readonly<Record<Shape, (r: number) => string>> = {
  circle: (r) => `M${-r} 0A${r} ${r} 0 1 0 ${r} 0A${r} ${r} 0 1 0 ${-r} 0Z`,
  square: (r) => `M${-r * 0.9} ${-r * 0.9}H${r * 0.9}V${r * 0.9}H${-r * 0.9}Z`,
  triangle: (r) => `M0 ${-r * 1.2}L${r * 1.1} ${r * 0.8}H${-r * 1.1}Z`,
  wedge: (r) => `M0 ${r * 1.2}L${r * 1.1} ${-r * 0.8}H${-r * 1.1}Z`,
  diamond: (r) => `M0 ${-r * 1.25}L${r * 1.25} 0L0 ${r * 1.25}L${-r * 1.25} 0Z`,
};
export const shapePath = (shape: Shape, r: number) => PATH[shape](r);

/** A data point. The shape repeats what the color says, so color is never the only sign. */
export function Mark({ x, y, shape, tone, r = 5, hollow = false }: { x: number; y: number; shape: Shape; tone: Tone; r?: number; hollow?: boolean }) {
  const color = toneColor(tone);
  return (
    <path
      transform={`translate(${x} ${y})`}
      d={shapePath(shape, r)}
      pointerEvents="none"
      style={hollow ? { fill: "var(--panel)", stroke: color, strokeWidth: 2 } : { fill: color, stroke: "var(--panel)", strokeWidth: 1.5 }}
    />
  );
}

export function MarkLegend({ items }: { items: readonly { shape: Shape; tone: Tone; name: Bi; hollow?: boolean }[] }) {
  const t = useT();
  return (
    <div className="ml-legend">
      {items.map((i) => (
        <span key={i.name.en}>
          <svg width={16} height={16} viewBox="0 0 16 16" aria-hidden>
            <Mark x={8} y={8} shape={i.shape} tone={i.tone} hollow={i.hollow} />
          </svg>
          {t(i.name)}
        </span>
      ))}
    </div>
  );
}
