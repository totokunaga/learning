import { useState } from "react";
import { clamp } from "../../../lib/math";
import { T } from "../../../i18n";
import { Canvas, Handle, Legend, Plot, Readout, Slider, Stats, plain, toneColor, useTicker, type Frame, type Point } from "../../../components/viz";
import { curve, gapOf, NARROWEST, slopeAt, slopeBetween, WIDEST } from "./slope";
import "../shared/shared.css";
import "./Lesson.css";

const short = (v: number) => plain(Number(v.toPrecision(3)));
const snap = (x: number) => clamp(Math.round(x * 4) / 4, -1.5, 1.5);
/** Under this gap the two slopes agree well enough to name the answer. */
const CLOSE = 0.02;

const Line = ({ f, at, slope, tone, dashed }: { f: Frame; at: Point; slope: number; tone: 2 | 3; dashed?: boolean }) => (
  <path className="viz-line" clipPath={f.clip} style={{ stroke: toneColor(tone) }} strokeDasharray={dashed ? "6 5" : undefined} d={f.path((x) => at[1] + slope * (x - at[0]))} />
);

function Dot({ x, y, tone, name, dx }: { x: number; y: number; tone: 1 | 2; name: string; dx: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={6} style={{ fill: toneColor(tone), stroke: "var(--panel)" }} strokeWidth={2} />
      <text className="mx-halo" x={x + dx} y={y + 4} textAnchor="middle" fontWeight={700}>
        {name}
      </text>
    </g>
  );
}

/** A round close-up that always spans the gap, so A and B stay apart however small the gap is. */
function Lens({ a, gap }: { a: number; gap: number }) {
  const b = a + gap;
  return (
    <Canvas height={(w) => Math.min(w, 300)} maxWidth={300} label={{ en: "A close-up of the curve between A and B", ja: "AとBの間の曲線を拡大した図" }}>
      {({ w, h }) => {
        const r = Math.min(w, h) / 2 - 4;
        const [cx, cy] = [w / 2, h / 2];
        const mid: Point = [a + gap / 2, (curve(a) + curve(b)) / 2];
        const px = (x: number, y: number): Point => [cx + ((x - mid[0]) / gap) * 1.1 * r, cy - ((y - mid[1]) / gap) * 0.3 * r];
        const path = (y: (x: number) => number) =>
          Array.from({ length: 41 }, (_, i) => a + gap * (-0.6 + (i / 40) * 2.2))
            .map((x, i) => `${i ? "L" : "M"}${px(x, y(x)).map((v) => v.toFixed(1)).join(" ")}`)
            .join("");
        const [A, B] = [px(a, curve(a)), px(b, curve(b))];
        return (
          <>
            <clipPath id="calc-lens">
              <circle cx={cx} cy={cy} r={r} />
            </clipPath>
            <circle cx={cx} cy={cy} r={r} style={{ fill: "var(--panel-2)" }} />
            <g clipPath="url(#calc-lens)">
              <path className="viz-line" style={{ stroke: toneColor(1), strokeWidth: 5 }} d={path(curve)} />
              <path className="viz-line" style={{ stroke: toneColor(3) }} strokeDasharray="6 5" d={path((x) => curve(a) + slopeAt(a) * (x - a))} />
              <path className="viz-line" style={{ stroke: toneColor(2) }} d={path((x) => curve(a) + slopeBetween(a, gap) * (x - a))} />
            </g>
            <circle cx={cx} cy={cy} r={r} className="calc-lens-ring" />
            <Dot x={A[0]} y={A[1]} tone={1} name="A" dx={-16} />
            <Dot x={B[0]} y={B[1]} tone={2} name="B" dx={16} />
          </>
        );
      }}
    </Canvas>
  );
}

export function ShrinkGap() {
  const [a, setA] = useState(1);
  const [exponent, setExponent] = useState(WIDEST);
  const [running, setRunning] = useState(false);
  const gap = gapOf(exponent);
  const slope = slopeBetween(a, gap);
  const done = exponent <= NARROWEST;
  useTicker(running && !done, 50, () => setExponent((e) => Math.max(NARROWEST, e - 0.04)));

  return (
    <div>
      <div className="mx-duo">
        <Plot
          x={[-2.2, 3.7]}
          y={[-2, 12]}
          height={300}
          xLabel={{ en: "x", ja: "x" }}
          yLabel={{ en: "y = x²", ja: "y = x²" }}
          label={{ en: "The curve y = x² with a line through two of its points", ja: "曲線 y = x² と、その上の2点を通る直線" }}
        >
          {(f) => (
            <>
              <path className="viz-line" clipPath={f.clip} style={{ stroke: toneColor(1) }} d={f.path(curve)} />
              <Line f={f} at={[a, curve(a)]} slope={slopeAt(a)} tone={3} dashed />
              <Line f={f} at={[a, curve(a)]} slope={slope} tone={2} />
              {gap > 0.5 && (
                <g className="calc-run">
                  <path d={`M${f.x(a)} ${f.y(curve(a))}H${f.x(a + gap)}V${f.y(curve(a + gap))}`} />
                </g>
              )}
              {gap > 0.12 && <Dot x={f.x(a + gap)} y={f.y(curve(a + gap))} tone={2} name="B" dx={18} />}
              <Handle frame={f} at={[a, curve(a)]} step={0.25} tone={1} label={{ en: "Point A on the curve", ja: "曲線の上の点A" }} onMove={(x) => setA(snap(x))} />
              <text className="mx-halo" x={f.x(a) - 18} y={f.y(curve(a)) + 5} textAnchor="middle" fontWeight={700} pointerEvents="none">
                A
              </text>
            </>
          )}
        </Plot>
        <div>
          <div className="mx-panel-title">
            <T en={`Close-up: this circle is about ${short(gap * 1.8)} wide in x`} ja={`拡大図。円の幅は、x方向でおよそ${short(gap * 1.8)}`} />
          </div>
          <Lens a={a} gap={gap} />
        </div>
      </div>
      <Legend
        items={[
          { tone: 1, name: { en: "The curve", ja: "曲線" } },
          { tone: 2, name: { en: "Line through A and B", ja: "AとBを通る直線" } },
          { tone: 3, name: { en: "Tangent line at A", ja: "Aでの接線" }, dashed: true },
        ]}
      />
      <div className="controls">
        <Slider
          label={{ en: "Gap between A and B", ja: "AとBのすき間" }}
          min={NARROWEST}
          max={WIDEST}
          step={0.05}
          value={exponent}
          format={(e) => short(gapOf(e))}
          onChange={(e) => {
            setRunning(false);
            setExponent(e);
          }}
        />
        <button
          type="button"
          className="btn primary"
          onClick={() => {
            if (done || !running) setExponent(done ? WIDEST : exponent);
            setRunning(done || !running);
          }}
        >
          {running && !done ? <T en="Pause" ja="一時停止" /> : done ? <T en="Shrink it again" ja="もう一度縮める" /> : <T en="Shrink the gap" ja="すき間を縮める" />}
        </button>
      </div>
      <Stats
        items={[
          { name: { en: "Rise from A to B", ja: "AからBまでの上がり幅" }, value: short(curve(a + gap) - curve(a)) },
          { name: { en: "Slope = rise ÷ gap", ja: "傾き = 上がり幅 ÷ すき間" }, value: plain(Number(slope.toFixed(3))) },
          { name: { en: "Derivative at A", ja: "Aでの微分" }, value: gap <= CLOSE ? plain(slopeAt(a)) : "?" },
        ]}
      />
      <Readout>
        {gap > CLOSE ? (
          <T
            en="The curve bends between A and B, so the orange line misses the dashed tangent line. Shrink the gap to see where its slope settles."
            ja="AとBの間で曲線が曲がっているので、オレンジの直線は点線の接線からずれています。すき間を縮めて、傾きがどこに落ち着くかを見ましょう。"
          />
        ) : slopeAt(a) === 0 ? (
          <T
            en="The slope settles at 0. The curve is flat here, at its lowest point."
            ja="傾きは0に落ち着きました。ここは曲線のいちばん低い場所で、平らになっています。"
          />
        ) : (
          <T
            en={`This close, the curve looks straight, and all three lines agree. The slope settles at ${plain(slopeAt(a))}, which is 2 × ${plain(a)}. ${slopeAt(a) < 0 ? "It is negative, so y falls as x grows." : "It is positive, so y rises as x grows."}`}
            ja={`ここまで近づくと、曲線はまっすぐに見え、3本の線が重なります。傾きは ${plain(slopeAt(a))}、つまり 2 × ${plain(a)} に落ち着きました。${slopeAt(a) < 0 ? "マイナスなので、xが増えるとyは減ります。" : "プラスなので、xが増えるとyも増えます。"}`}
          />
        )}
      </Readout>
    </div>
  );
}
