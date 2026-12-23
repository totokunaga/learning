import { useEffect, useRef, useState } from "react";
import { animate } from "motion/react";
import { T, useT, type Bi } from "../../../i18n";

type Thing = { name: Bi; sizeNm: number; color: string };

const THINGS: readonly Thing[] = [
  { name: { en: "Human hair", ja: "髪の毛" }, sizeNm: 80_000, color: "#d6a77a" },
  { name: { en: "Red blood cell", ja: "赤血球" }, sizeNm: 7_000, color: "#f87171" },
  { name: { en: "Bacterium", ja: "細菌" }, sizeNm: 1_000, color: "#4ade80" },
  { name: { en: "Virus", ja: "ウイルス" }, sizeNm: 100, color: "#a78bfa" },
  { name: { en: "Smallest transistor part", ja: "トランジスタの最小部分" }, sizeNm: 5, color: "#5eead4" },
  { name: { en: "Silicon atom", ja: "シリコン原子" }, sizeNm: 0.2, color: "#38bdf8" },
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
  const t = useT();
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
  const radius = (thing: Thing) => (thing.sizeNm / 2 / view) * W;
  const bar = niceLength(view / 4);
  const barPx = (bar / view) * W;
  const zoom = Math.round(MAX_VIEW_NM / view);

  return (
    <>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={t({ en: `View ${formatNm(view)} wide`, ja: `表示の幅 ${formatNm(view)}` })}>
        <defs>
          <clipPath id="si-zoom-clip">
            <rect width={W} height={H} rx={10} />
          </clipPath>
        </defs>
        <g clipPath="url(#si-zoom-clip)">
          <rect width={W} height={H} fill="var(--bg)" />
          {THINGS.map((thing) => {
            const r = radius(thing);
            const fade = Math.min(1, 2 - r / COVERS_VIEW);
            if (r < 0.6 || fade <= 0) return null;
            return <circle key={thing.name.en} cx={CX} cy={CY} r={r} fill={thing.color} fillOpacity={0.14} stroke={thing.color} strokeWidth={2} opacity={fade} />;
          })}
          {THINGS.map((thing) => {
            const r = radius(thing);
            const y = CY - r - 8;
            return r > 3 && y > 44 ? (
              <text key={thing.name.en} x={CX} y={y} textAnchor="middle" fontSize={14} fontWeight={700} fill={thing.color}>
                {t({ en: `${thing.name.en}, ${formatNm(thing.sizeNm)}`, ja: `${thing.name.ja} ${formatNm(thing.sizeNm)}` })}
              </text>
            ) : null;
          })}
          <text x={16} y={28} fontSize={14} fill="var(--muted)">
            {t({ en: `View is ${formatNm(view)} wide`, ja: `表示の幅 ${formatNm(view)}` })}
          </text>
          <text x={W - 16} y={28} textAnchor="end" fontSize={14} fill="var(--text)" fontWeight={700}>
            <T en="zoom" ja="拡大" /> ×{zoom.toLocaleString("en-US")}
          </text>
          <line x1={16} x2={16 + barPx} y1={H - 18} y2={H - 18} stroke="var(--text)" strokeWidth={3} />
          <text x={16} y={H - 26} fontSize={13} fill="var(--text)">
            {formatNm(bar)}
          </text>
        </g>
      </svg>
      <div className="controls">
        <label className="si-slider">
          <T en="Zoom" ja="ズーム" />
          <input type="range" min={0} max={1} step={0.001} value={z} onChange={(e) => drag(Number(e.target.value))} />
        </label>
        <button type="button" className="btn primary" onClick={() => fly(z < 0.99 ? 1 : 0)}>
          {z < 0.99 ? <T en="Dive in ↓" ja="もぐってみる ↓" /> : <T en="Zoom back out ↑" ja="元に戻す ↑" />}
        </button>
      </div>
    </>
  );
}
