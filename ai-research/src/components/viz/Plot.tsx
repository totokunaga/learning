import { useId, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { useT, type Bi } from "../../i18n";
import { Canvas } from "./Canvas";
import { plain, powerOfTen, scale, ticks, type Domain, type ScaleKind } from "./scale";

/** Series colors in fixed order. Give an entity one tone and keep it, whatever else is shown. */
export type Tone = 1 | 2 | 3 | 4 | 5;
export const toneColor = (tone: Tone) => `var(--s${tone})`;
/** The tone of item `i`, counting from 0. After five items the tones repeat. */
export const toneAt = (i: number) => ((i % 5) + 1) as Tone;

export type Point = readonly [number, number];

export type Series = {
  id: string;
  name: Bi;
  tone: Tone;
  /** A function of x, or points sorted by x. */
  y: ((x: number) => number) | readonly Point[];
  dashed?: boolean;
};

export type Frame = {
  /** Data to pixels. */
  x: (v: number) => number;
  y: (v: number) => number;
  /** Pixels to data. */
  xInv: (px: number) => number;
  yInv: (px: number) => number;
  left: number;
  right: number;
  top: number;
  bottom: number;
  narrow: boolean;
  /** An SVG path for a function, or for points. */
  path: (y: Series["y"]) => string;
  /** Put this on a mark that could leave the plot area: `clipPath={f.clip}`. */
  clip: string;
};

type Props = {
  x: Domain;
  y: Domain;
  xLabel: Bi;
  yLabel: Bi;
  label: Bi;
  height?: number;
  maxWidth?: number;
  xScale?: ScaleKind;
  yScale?: ScaleKind;
  /** Turns an axis or tooltip number into text. */
  xFormat?: (v: number) => string;
  yFormat?: (v: number) => string;
  /** Lines with a legend, plus a crosshair that reads them out. */
  series?: readonly Series[];
  /** Marks drawn over the lines. */
  children?: (frame: Frame) => ReactNode;
};

const valueAt = (y: Series["y"], x: number): number | null => {
  if (typeof y === "function") return y(x);
  let best: Point | null = null;
  for (const p of y) if (!best || Math.abs(p[0] - x) < Math.abs(best[0] - x)) best = p;
  return best && best[1];
};

/** A chart with axes. Pass `series` for lines, and `children` for points, handles, and shading. */
export function Plot({ x, y, xLabel, yLabel, label, height = 300, maxWidth, xScale = "linear", yScale = "linear", xFormat, yFormat, series = [], children }: Props) {
  const t = useT();
  const clipId = useId();
  const [hover, setHover] = useState<number | null>(null);
  const fx = xFormat ?? (xScale === "log" ? powerOfTen : plain);
  const fy = yFormat ?? (yScale === "log" ? powerOfTen : plain);

  return (
    <div className="viz-plot">
      <div className="viz-ylabel">{t(yLabel)}</div>
      <Canvas height={height} label={label} maxWidth={maxWidth}>
        {({ w, h, narrow }) => {
          const yTicks = ticks(y, 5, yScale);
          const left = 14 + Math.max(...yTicks.map((v) => fy(v).length)) * 7;
          const [right, top, bottom] = [w - 14, 10, h - 42];
          const sx = scale(x, [left, right], xScale);
          const sy = scale(y, [bottom, top], yScale);
          const line = (ps: readonly Point[]) =>
            ps
              .filter(([, v]) => Number.isFinite(v))
              .map(([a, b], i) => `${i ? "L" : "M"}${sx.to(a).toFixed(1)} ${Math.max(-1e4, Math.min(1e4, sy.to(b))).toFixed(1)}`)
              .join("");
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
            path: (f) =>
              typeof f === "function"
                ? line(Array.from({ length: 161 }, (_, i) => sx.from(left + ((right - left) * i) / 160)).map((v) => [v, f(v)] as const))
                : line(f),
          };
          const at = hover === null ? null : sx.from(hover);
          const read = at === null ? [] : series.flatMap((s) => {
            const v = valueAt(s.y, at);
            return v !== null && Number.isFinite(v) ? [{ s, v }] : [];
          });
          return (
            <>
              <clipPath id={clipId}>
                <rect x={left} y={top} width={right - left} height={bottom - top} />
              </clipPath>
              {yTicks.map((v) => (
                <g key={v}>
                  <line className="viz-grid" x1={left} x2={right} y1={sy.to(v)} y2={sy.to(v)} />
                  <text className="viz-tick" x={left - 6} y={sy.to(v) + 4} textAnchor="end">
                    {fy(v)}
                  </text>
                </g>
              ))}
              {ticks(x, narrow ? 4 : 7, xScale).map((v) => {
                const px = sx.to(v);
                const half = [...fx(v)].reduce((n, c) => n + (c === "%" ? 5.5 : 3.5), 0) + 1;
                return (
                  <text key={v} className="viz-tick" x={Math.min(px, w - half)} y={bottom + 16} textAnchor="middle">
                    {fx(v)}
                  </text>
                );
              })}
              <line className="viz-axis" x1={left} x2={right} y1={bottom} y2={bottom} />
              <text className="viz-xlabel" x={(left + right) / 2} y={h - 6} textAnchor="middle">
                {t(xLabel)}
              </text>
              {series.length > 0 && (
                <rect
                  x={left}
                  y={top}
                  width={right - left}
                  height={bottom - top}
                  fill="transparent"
                  onPointerMove={(e) => setHover(e.clientX - e.currentTarget.ownerSVGElement!.getBoundingClientRect().left)}
                  onPointerLeave={() => setHover(null)}
                />
              )}
              {series.map((s) => (
                <path key={s.id} d={frame.path(s.y)} clipPath={frame.clip} className="viz-line" style={{ stroke: toneColor(s.tone) }} strokeDasharray={s.dashed ? "6 5" : undefined} />
              ))}
              {children?.(frame)}
              {hover !== null && read.length > 0 && (
                <g pointerEvents="none">
                  <line className="viz-cross" x1={hover} x2={hover} y1={top} y2={bottom} />
                  {read.map(({ s, v }) => (
                    <circle key={s.id} cx={hover} cy={sy.to(v)} r={4} clipPath={frame.clip} style={{ fill: toneColor(s.tone) }} />
                  ))}
                  <foreignObject x={hover > w / 2 ? hover - 176 : hover + 8} y={top} width={168} height={bottom - top}>
                    <div className="viz-tip" style={{ float: hover > w / 2 ? "right" : "left" }}>
                      <div className="viz-tip-x">x = {xScale === "log" ? at!.toPrecision(2) : (xFormat ?? plain)(at!)}</div>
                      {read.map(({ s, v }) => (
                        <div key={s.id}>
                          <i style={{ background: toneColor(s.tone) }} /> {(yFormat ?? plain)(v)}
                        </div>
                      ))}
                    </div>
                  </foreignObject>
                </g>
              )}
            </>
          );
        }}
      </Canvas>
      {series.length > 1 && <Legend items={series.map((s) => ({ tone: s.tone, name: s.name, dashed: s.dashed }))} />}
    </div>
  );
}

export function Legend({ items }: { items: readonly { tone: Tone; name: Bi; dashed?: boolean }[] }) {
  const t = useT();
  return (
    <div className="viz-legend">
      {items.map((i) => (
        <span key={i.name.en}>
          <i className={i.dashed ? "dashed" : undefined} style={{ color: toneColor(i.tone) }} />
          {t(i.name)}
        </span>
      ))}
    </div>
  );
}

/** A point the student drags, or moves with the arrow keys. Keep `onMove` clamped to what makes sense. */
export function Handle({
  frame,
  at,
  onMove,
  label,
  tone = 1,
  step = 0.1,
}: {
  frame: Pick<Frame, "x" | "y" | "xInv" | "yInv">;
  at: Point;
  onMove: (x: number, y: number) => void;
  label: Bi;
  tone?: Tone;
  step?: number;
}) {
  const t = useT();
  const drag = (e: PointerEvent<SVGGElement>) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const box = e.currentTarget.ownerSVGElement!.getBoundingClientRect();
    onMove(frame.xInv(e.clientX - box.left), frame.yInv(e.clientY - box.top));
  };
  const key = (e: KeyboardEvent) => {
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
    if (!d) return;
    e.preventDefault();
    onMove(at[0] + d[0]! * step, at[1] + d[1]! * step);
  };
  return (
    <g
      className="viz-handle"
      role="button"
      tabIndex={0}
      aria-label={t(label)}
      transform={`translate(${frame.x(at[0])} ${frame.y(at[1])})`}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={drag}
      onKeyDown={key}
    >
      <circle r={20} fill="transparent" />
      <circle r={8} className="viz-handle-dot" style={{ fill: toneColor(tone) }} />
    </g>
  );
}
