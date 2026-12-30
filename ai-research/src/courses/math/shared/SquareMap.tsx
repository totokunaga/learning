import { memo, useId, useMemo, type ReactNode } from "react";
import { useT, type Bi } from "../../../i18n";
import { Canvas, plain, scale, ticks, toneColor, type Frame, type Point, type Tone } from "../../../components/viz";
import { contour, type Grid, type Span } from "./contour";
import "./shared.css";

/** A chart where one unit is as long on both axes, so right angles look like right angles. `Plot` stretches them. */
export function SquareMap({
  x,
  y,
  xLabel,
  yLabel,
  label,
  maxWidth = 420,
  children,
}: {
  x: Span;
  y: Span;
  xLabel: Bi;
  yLabel: Bi;
  label: Bi;
  maxWidth?: number;
  children: (f: Frame) => ReactNode;
}) {
  const t = useT();
  const clipId = useId();
  const yTicks = ticks(y, 5);
  const left = 14 + Math.max(...yTicks.map((v) => plain(v).length)) * 7;
  const [top, gapRight, gapBottom] = [8, 12, 42];
  const heightAt = (w: number) => Math.round(((w - left - gapRight) * (y[1] - y[0])) / (x[1] - x[0])) + top + gapBottom;
  return (
    <div className="mx-map" style={{ maxWidth }}>
      <div className="viz-ylabel">{t(yLabel)}</div>
      <Canvas height={heightAt} label={label} maxWidth={maxWidth}>
        {({ w, h, narrow }) => {
          const [right, bottom] = [w - gapRight, h - gapBottom];
          const [sx, sy] = [scale(x, [left, right]), scale(y, [bottom, top])];
          const path = (ps: readonly Point[]) => ps.map(([a, b], i) => `${i ? "L" : "M"}${sx.to(a).toFixed(1)} ${sy.to(b).toFixed(1)}`).join("");
          const frame: Frame = {
            x: sx.to,
            y: sy.to,
            xInv: sx.from,
            yInv: sy.from,
            left,
            right,
            top,
            bottom,
            narrow,
            clip: `url(#${clipId})`,
            path: (f) => path(typeof f === "function" ? [] : f),
          };
          return (
            <>
              <clipPath id={clipId}>
                <rect x={left} y={top} width={right - left} height={bottom - top} />
              </clipPath>
              {children(frame)}
              {yTicks.map((v) => (
                <text key={v} className="viz-tick" x={left - 6} y={sy.to(v) + 4} textAnchor="end">
                  {plain(v)}
                </text>
              ))}
              {ticks(x, narrow ? 4 : 6).map((v) => (
                <text key={v} className="viz-tick" x={Math.min(sx.to(v), w - plain(v).length * 3.5)} y={bottom + 16} textAnchor="middle">
                  {plain(v)}
                </text>
              ))}
              <rect className="mx-border" x={left} y={top} width={right - left} height={bottom - top} />
              <text className="viz-xlabel" x={(left + right) / 2} y={h - 6} textAnchor="middle">
                {t(xLabel)}
              </text>
            </>
          );
        }}
      </Canvas>
    </div>
  );
}

const num = (v: number) => v.toFixed(1);

const Bands = memo(function Bands({ grid, levels, tone, left, right, top, bottom }: { grid: Grid; levels: readonly number[]; tone: Tone; left: number; right: number; top: number; bottom: number }) {
  const bands = useMemo(() => {
    const [sx, sy] = [scale([grid.xs[0]!, grid.xs.at(-1)!], [left, right]), scale([grid.ys[0]!, grid.ys.at(-1)!], [bottom, top])];
    const at = ([x, y]: Point) => `${num(sx.to(x))} ${num(sy.to(y))}`;
    return levels.map((level) => {
      const { areas, lines } = contour(grid, level);
      return { level, area: areas.map((a) => `M${a.map(at).join("L")}Z`).join(""), line: lines.map(([p, q]) => `M${at(p)}L${at(q)}`).join("") };
    });
  }, [grid, levels, left, right, top, bottom]);
  return (
    <g className="mx-bands" style={{ fill: toneColor(tone), stroke: toneColor(tone) }}>
      <rect className="mx-floor" x={left} y={top} width={right - left} height={bottom - top} />
      {bands.map((b) => (
        <g key={b.level}>
          <path className="mx-band" d={b.area} fillOpacity={0.62 / levels.length} />
          <path className="mx-line" d={b.line} />
        </g>
      ))}
    </g>
  );
});

/** Contour lines, with higher ground drawn in a stronger color. */
export function ContourLayer({ frame, grid, levels, tone = 1 }: { frame: Frame; grid: Grid; levels: readonly number[]; tone?: Tone }) {
  return <Bands grid={grid} levels={levels} tone={tone} left={frame.left} right={frame.right} top={frame.top} bottom={frame.bottom} />;
}

/** An arrow from one pixel to another. Nothing is drawn when it is too short to show a direction. */
export function PixelArrow({ from, to, tone, width = 3, dashed = false }: { from: Point; to: Point; tone: Tone; width?: number; dashed?: boolean }) {
  const [dx, dy] = [to[0] - from[0], to[1] - from[1]];
  const len = Math.hypot(dx, dy);
  if (len < 3) return null;
  const [ux, uy] = [dx / len, dy / len];
  const head = Math.min(11, len * 0.6);
  const [bx, by] = [to[0] - ux * head, to[1] - uy * head];
  const wing = head * 0.55;
  return (
    <g className="mx-arrow" style={{ stroke: toneColor(tone), fill: toneColor(tone) }}>
      <line x1={from[0]} y1={from[1]} x2={bx} y2={by} strokeWidth={width} strokeDasharray={dashed ? "5 4" : undefined} />
      <path stroke="none" d={`M${num(to[0])} ${num(to[1])}L${num(bx - uy * wing)} ${num(by + ux * wing)}L${num(bx + uy * wing)} ${num(by - ux * wing)}Z`} />
    </g>
  );
}
