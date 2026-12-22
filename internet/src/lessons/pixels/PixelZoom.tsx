import { useRef, useState, type MouseEvent } from "react";
import { animate, useReducedMotion } from "motion/react";
import { T, useT, type Bi } from "../../i18n";
import { textInside, tokenize } from "../render/parse";
import { PAGE_HTML, TRIP } from "../shared/trip";
import { findPixel, pixelAt, visiblePixels, zoomBox, type PixelKind } from "./screen";

/** A toy phone screen. A real one has 1080 × 2400 pixels. */
const SCREEN = { w: 72, h: 160 } as const;
const ASPECT = 3 / 4;
const SUB_COLORS = ["#ff2a2a", "#22ff44", "#2a5bff"] as const;
const TOKENS = tokenize(PAGE_HTML);

/** Draws a tiny version of the finished page with a canvas, the way paint fills a frame buffer. */
function rasterize(): { url: string; data: Uint8ClampedArray } {
  const c = document.createElement("canvas");
  c.width = SCREEN.w;
  c.height = SCREEN.h;
  const g = c.getContext("2d")!;
  g.fillStyle = "#ffffff";
  g.fillRect(0, 0, SCREEN.w, SCREEN.h);
  g.fillStyle = "#202124";
  g.fillRect(0, 0, SCREEN.w, 8);
  g.fillStyle = "#ffffff";
  g.font = "6px sans-serif";
  g.fillText("9:41", 3, 6.5);
  g.fillStyle = "#f1f3f4";
  g.fillRect(0, 8, SCREEN.w, 14);
  g.fillStyle = "#ffffff";
  g.fillRect(4, 11, SCREEN.w - 8, 8);
  g.fillStyle = "#5f6368";
  g.font = "5px sans-serif";
  g.fillText(TRIP.host, 7, 17);
  g.fillStyle = "#1a73e8";
  g.fillRect(0, 22, 52, 2);
  g.fillStyle = "#000000";
  g.font = "bold 16px Helvetica, Arial, sans-serif";
  g.fillText(textInside(TOKENS, "h1"), 4, 46);
  g.font = "11px 'Hiragino Sans', 'Noto Sans JP', 'Yu Gothic', sans-serif";
  g.fillText(textInside(TOKENS, "p"), 4, 66);
  return { url: c.toDataURL(), data: g.getImageData(0, 0, SCREEN.w, SCREEN.h).data };
}

const PICKS: readonly { kind: PixelKind; name: Bi }[] = [
  { kind: "white", name: { en: "A white pixel", ja: "白い画素" } },
  { kind: "black", name: { en: "A black pixel", ja: "黒い画素" } },
  { kind: "gray", name: { en: "A gray pixel", ja: "灰色の画素" } },
  { kind: "color", name: { en: "A blue pixel", ja: "青い画素" } },
];

function stage(boxW: number): Bi {
  if (boxW > 40)
    return { en: `The whole toy screen, ${SCREEN.w} × ${SCREEN.h} pixels.`, ja: `おもちゃの画面全体です。${SCREEN.w} × ${SCREEN.h} 画素あります。` };
  if (boxW > 14) return { en: "Each square is one pixel, and each pixel shows one color.", ja: "1つのマスが1つの画素です。どの画素も1つの色を表示しています。" };
  return {
    en: "Each pixel is made of three subpixels: red, green, and blue. How brightly each one glows sets the pixel's color.",
    ja: "1つの画素は、赤・緑・青の3つのサブピクセルでできています。それぞれの光の強さで、画素の色が決まります。",
  };
}

export function PixelZoom() {
  const t = useT();
  const reduced = useReducedMotion();
  const [raster] = useState(rasterize);
  const [zoom, setZoom] = useState(0);
  const [target, setTarget] = useState(() => findPixel(raster.data, SCREEN.w, SCREEN.h, "black"));
  const svgRef = useRef<SVGSVGElement>(null);
  const box = zoomBox(zoom, target, SCREEN, ASPECT);
  const color = pixelAt(raster.data, SCREEN.w, target.x, target.y);
  const subs = Math.min(1, Math.max(0, (26 - box.w) / 12));
  const vis = subs > 0 ? visiblePixels(box, SCREEN) : null;
  const magnification = zoomBox(0, target, SCREEN, ASPECT).w / box.w;

  const zoomTo = (next: { x: number; y: number }) => {
    setTarget(next);
    if (reduced) setZoom(1);
    else animate(zoom, 1, { duration: 1.6, ease: "easeInOut", onUpdate: setZoom });
  };
  const onClick = (e: MouseEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    const m = svg?.getScreenCTM();
    if (!svg || !m) return;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    const x = Math.floor(p.x);
    const y = Math.floor(p.y);
    if (x >= 0 && y >= 0 && x < SCREEN.w && y < SCREEN.h) zoomTo({ x, y });
  };

  return (
    <div className="pixels-zoom">
      <div className="pixels-zoom-view">
        <svg
          ref={svgRef}
          viewBox={`${box.x} ${box.y} ${box.w} ${box.h}`}
          className="pixels-zoom-svg"
          onClick={onClick}
          role="img"
          aria-label={t({ en: "The finished page on a phone screen, zoomed in", ja: "スマホ画面に表示されたページを拡大したもの" })}
        >
          <rect x={-40} y={-40} width={SCREEN.w + 80} height={SCREEN.h + 80} fill="#0c0c10" />
          <image href={raster.url} x={0} y={0} width={SCREEN.w} height={SCREEN.h} preserveAspectRatio="none" style={{ imageRendering: "pixelated" }} />
          {vis && (
            <g opacity={subs}>
              <rect x={vis.x0} y={vis.y0} width={vis.x1 - vis.x0} height={vis.y1 - vis.y0} fill="#000" />
              {Array.from({ length: vis.y1 - vis.y0 }, (_, j) =>
                Array.from({ length: vis.x1 - vis.x0 }, (_, i) => {
                  const x = vis.x0 + i;
                  const y = vis.y0 + j;
                  const px = pixelAt(raster.data, SCREEN.w, x, y);
                  return [px.r, px.g, px.b].map((v, k) => (
                    <rect key={`${x}-${y}-${k}`} x={x + 0.06 + k * 0.31} y={y + 0.08} width={0.25} height={0.84} rx={0.05} fill={SUB_COLORS[k]} opacity={0.06 + (0.94 * v) / 255} />
                  ));
                }),
              )}
            </g>
          )}
          <rect x={target.x} y={target.y} width={1} height={1} className="pixels-target" style={{ strokeWidth: box.w / 120 }} />
        </svg>
      </div>

      <div className="pixels-zoom-side">
        <label className="pixels-slider">
          <span>
            <T en="Zoom" ja="拡大" />
          </span>
          <input type="range" min={0} max={1} step={0.001} value={zoom} onChange={(e) => setZoom(Number(e.target.value))} />
          <span className="mono">×{magnification < 10 ? magnification.toFixed(1) : Math.round(magnification)}</span>
        </label>
        <p className="pixels-zoom-note" aria-live="polite">
          {t(stage(box.w))}
        </p>
        <div className="pixels-picks">
          {PICKS.map((p) => (
            <button key={p.kind} type="button" className="btn" onClick={() => zoomTo(findPixel(raster.data, SCREEN.w, SCREEN.h, p.kind))}>
              {t(p.name)}
            </button>
          ))}
          <button type="button" className="btn" onClick={() => setZoom(0)} disabled={zoom === 0}>
            <T en="Zoom out" ja="全体にもどす" />
          </button>
        </div>
        <div className="pixels-readout">
          <div className="pixels-readout-title">
            <T en={`The pixel at x = ${target.x}, y = ${target.y}`} ja={`x = ${target.x}、y = ${target.y} の画素`} />
          </div>
          {(["r", "g", "b"] as const).map((c, k) => (
            <div key={c} className={`pixels-meter ${c}`}>
              <span className="mono">{c.toUpperCase()}</span>
              <span className="pixels-meter-track">
                <span className="pixels-meter-fill" style={{ width: `${(color[c] / 255) * 100}%`, background: SUB_COLORS[k] }} />
              </span>
              <span className="mono">{color[c]}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
