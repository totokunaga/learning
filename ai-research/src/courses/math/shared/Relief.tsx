import { memo, useMemo, type ReactNode } from "react";
import { Canvas, type Point } from "../../../components/viz";
import type { Bi } from "../../../i18n";
import type { Grid } from "./contour";
import { surface, type View } from "./surface";
import "./shared.css";

const Mesh = memo(function Mesh({ patches, unit, cx, cy }: { patches: ReturnType<typeof surface>["patches"]; unit: number; cx: number; cy: number }) {
  return (
    <g className="mx-mesh">
      {patches.map((p, i) => (
        <path
          key={i}
          d={`M${p.points.map(([x, y]) => `${(cx + x * unit).toFixed(1)} ${(cy + y * unit).toFixed(1)}`).join("L")}Z`}
          style={{ fill: `color-mix(in srgb, var(--s1) ${Math.round(14 + p.level * 72)}%, var(--panel-2))` }}
        />
      ))}
    </g>
  );
});

/** The same heights as a contour map, drawn as ground seen from one side. */
export function Relief({
  grid,
  view,
  label,
  maxWidth = 420,
  children,
}: {
  grid: Grid;
  view: View;
  label: Bi;
  maxWidth?: number;
  /** `at` turns a place and a height into a pixel. `lift` raises it above the ground. */
  children?: (at: (x: number, y: number, z: number, lift?: number) => Point, narrow: boolean) => ReactNode;
}) {
  const { patches, project } = useMemo(() => surface(grid, view), [grid, view]);
  /** Fits every patch, plus room above for a pin. */
  const box = useMemo(() => {
    const ps = patches.flatMap((p) => p.points);
    const [xs, ys] = [ps.map((p) => p[0]), ps.map((p) => p[1])];
    return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys) - 0.22, y1: Math.max(...ys) };
  }, [patches]);
  const unitAt = (w: number) => (w - 12) / (box.x1 - box.x0);
  return (
    <Canvas height={(w) => Math.round(unitAt(w) * (box.y1 - box.y0)) + 12} label={label} maxWidth={maxWidth}>
      {({ w, narrow }) => {
        const unit = unitAt(w);
        const [cx, cy] = [6 - box.x0 * unit, 6 - box.y0 * unit];
        const at = (x: number, y: number, z: number, lift = 0): Point => {
          const [a, b] = project(x, y, z, lift);
          return [cx + a * unit, cy + b * unit];
        };
        return (
          <>
            <Mesh patches={patches} unit={unit} cx={cx} cy={cy} />
            {children?.(at, narrow)}
          </>
        );
      }}
    </Canvas>
  );
}
