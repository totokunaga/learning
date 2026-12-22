import { useEffect, useRef, useState } from "react";
import { animate } from "motion/react";

type Thing = { name: string; sizeNm: number; color: string };

const THINGS: readonly Thing[] = [
  { name: "Human hair", sizeNm: 80_000, color: "#d6a77a" },
  { name: "Red blood cell", sizeNm: 7_000, color: "#f87171" },
  { name: "Bacterium", sizeNm: 1_000, color: "#4ade80" },
  { name: "Virus", sizeNm: 100, color: "#a78bfa" },
  { name: "Tiniest transistor part", sizeNm: 5, color: "#5eead4" },
  { name: "Silicon atom", sizeNm: 0.2, color: "#38bdf8" },
];

const W = 640;
const H = 300;
const CX = W / 2;
const CY = 165;
const MAX_VIEW_NM = 250_000;
const MIN_VIEW_NM = 1;
const COVERS_VIEW = Math.hypot(CX, H - CY);

const viewNm = (z: number) => MAX_VIEW_NM * (MIN_VIEW_NM / MAX_VIEW_NM) ** z;

function formatNm(nm: number): string {
  const [value, unit] = nm >= 1e6 ? [nm / 1e6, "mm"] : nm >= 1e3 ? [nm / 1e3, "µm"] : [nm, "nm"];
  const shown = value >= 10 ? Math.round(value) : Number(value.toPrecision(2));
  return `${shown.toLocaleString("en-US")} ${unit}`;
}

function niceLength(max: number): number {
  const p = 10 ** Math.floor(Math.log10(max));
  return [5 * p, 2 * p, p].find((v) => v <= max) ?? p;
}

export function ScaleZoom() {
  const [z, setZ] = useState(0);
  const flight = useRef<{ stop: () => void } | null>(null);
  useEffect(() => () => flight.current?.stop(), []);

  const fly = (to: number) => {
    flight.current?.stop();
    flight.current = animate(z, to, { duration: to > z ? 8 : 2.5, ease: "easeInOut", onUpdate: setZ });
  };
  const drag = (value: number) => {
    flight.current?.stop();
    setZ(value);
  };

  const view = viewNm(z);
  const radius = (t: Thing) => (t.sizeNm / 2 / view) * W;
  const bar = niceLength(view / 4);
  const barPx = (bar / view) * W;
  const zoom = Math.round(MAX_VIEW_NM / view);

  return (
    <>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={`View ${formatNm(view)} wide`}>
        <defs>
          <clipPath id="si-zoom-clip">
            <rect width={W} height={H} rx={10} />
          </clipPath>
        </defs>
        <g clipPath="url(#si-zoom-clip)">
          <rect width={W} height={H} fill="var(--bg)" />
          {THINGS.map((t) => {
            const r = radius(t);
            const fade = Math.min(1, 2 - r / COVERS_VIEW);
            if (r < 0.6 || fade <= 0) return null;
            return <circle key={t.name} cx={CX} cy={CY} r={r} fill={t.color} fillOpacity={0.14} stroke={t.color} strokeWidth={2} opacity={fade} />;
          })}
          {THINGS.map((t) => {
            const r = radius(t);
            const y = CY - r - 8;
            return r > 3 && y > 44 ? (
              <text key={t.name} x={CX} y={y} textAnchor="middle" fontSize={14} fontWeight={700} fill={t.color}>
                {t.name}, {formatNm(t.sizeNm)}
              </text>
            ) : null;
          })}
          <text x={16} y={28} fontSize={14} fill="var(--muted)">
            View is {formatNm(view)} wide
          </text>
          <text x={W - 16} y={28} textAnchor="end" fontSize={14} fill="var(--text)" fontWeight={700}>
            zoom ×{zoom.toLocaleString("en-US")}
          </text>
          <line x1={16} x2={16 + barPx} y1={H - 18} y2={H - 18} stroke="var(--text)" strokeWidth={3} />
          <text x={16} y={H - 26} fontSize={13} fill="var(--text)">
            {formatNm(bar)}
          </text>
        </g>
      </svg>
      <div className="controls">
        <label className="si-slider">
          Zoom
          <input type="range" min={0} max={1} step={0.001} value={z} onChange={(e) => drag(Number(e.target.value))} />
        </label>
        <button type="button" className="btn primary" onClick={() => fly(z < 0.99 ? 1 : 0)}>
          {z < 0.99 ? "Dive in ↓" : "Zoom back out ↑"}
        </button>
      </div>
    </>
  );
}
