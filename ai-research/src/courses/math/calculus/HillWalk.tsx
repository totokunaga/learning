import { useMemo, useState } from "react";
import { clamp } from "../../../lib/math";
import { T, useT, type Bi } from "../../../i18n";
import { Handle, Legend, Readout, Slider, Stats, plain, toneColor, type Point } from "../../../components/viz";
import { sampleGrid } from "../shared/contour";
import { Relief } from "../shared/Relief";
import { ContourLayer, PixelArrow, SquareMap } from "../shared/SquareMap";
import { gradient, height, LEVELS, SPAN, unit, walk, type Walk } from "./hill";
import "./Lesson.css";

const FINE = sampleGrid(height, SPAN, SPAN, 40);
const COARSE = sampleGrid(height, SPAN, SPAN, 26);
const VIEW = { turn: -0.45, tilt: 0.75, tall: 0.42 } as const;
/** Kilometers of arrow for the walk, and per 100 m/km of gradient. */
const WALK = 0.9;
const PER_100 = 0.75;

const STORY: Readonly<Record<Walk, Bi>> = {
  "flat-top": { en: "The ground is flat here. The gradient is almost zero, so it has no direction to point in. A hilltop is flat like this, and so is the low pass between the two hills.", ja: "ここは地面が平らです。勾配がほとんど0なので、指す向きもありません。丘の頂上も、2つの丘の間にある低い峠も、このように平らです。" },
  "steepest-up": { en: "This is the steepest way up. No other direction from here climbs faster. The gradient points this way.", ja: "これがいちばん急な登りです。この場所からは、ほかのどの向きに進んでも、これより急には登れません。勾配は、この向きを指しています。" },
  "steepest-down": { en: "This is the steepest way down, exactly opposite to the gradient. Training a model goes this way.", ja: "これがいちばん急な下りで、勾配のちょうど反対向きです。モデルの学習では、この向きに進みます。" },
  level: { en: "You are walking almost along a contour line, so your height barely changes. This direction is close to a right angle with the gradient.", ja: "ほぼ等高線に沿って歩いているので、高さはほとんど変わりません。この向きは、勾配とほぼ直角です。" },
  up: { en: "You are climbing, but another direction from here is steeper.", ja: "登っていますが、ここからもっと急に登れる向きがほかにあります。" },
  down: { en: "You are going down, but another direction from here drops faster.", ja: "下っていますが、ここからもっと急に下れる向きがほかにあります。" },
};

const slopeText = (v: number) => `${v > 0 ? "+" : ""}${plain(Math.round(v))}`;

export function HillWalk() {
  const t = useT();
  const [at, setAt] = useState<Point>([1.6, -1.2]);
  const [degrees, setDegrees] = useState(50);
  const [shown, setShown] = useState(false);
  const g = useMemo(() => gradient(at[0], at[1]), [at]);
  const w = walk(g, degrees);
  const [ux, uy] = unit(degrees);
  const ahead: Point = [at[0] + ux * WALK, at[1] + uy * WALK];
  const top: Point = [at[0] + (g[0] / 100) * PER_100, at[1] + (g[1] / 100) * PER_100];

  return (
    <div>
      <div className="mx-duo">
        <div>
          <div className="mx-panel-title">{t({ en: "The ground, seen from one side", ja: "横から見た地面" })}</div>
          <Relief grid={COARSE} view={VIEW} label={{ en: "Two hills with a walker on them", ja: "2つの丘と、その上を歩く人" }}>
            {(px) => {
              const [foot, head] = [px(at[0], at[1], height(...at)), px(at[0], at[1], height(...at), 0.16)];
              const trail = Array.from({ length: 13 }, (_, i): Point => [at[0] + (ux * WALK * i) / 12, at[1] + (uy * WALK * i) / 12])
                .filter(([x, y]) => Math.abs(x) <= SPAN[1] && Math.abs(y) <= SPAN[1])
                .map(([x, y]) => px(x, y, height(x, y)));
              return (
                <>
                  <path className="viz-line" style={{ stroke: toneColor(2), strokeWidth: 4 }} d={`M${trail.map((p) => p.map((v) => v.toFixed(1)).join(" ")).join("L")}`} />
                  <line x1={foot[0]} y1={foot[1]} x2={head[0]} y2={head[1]} style={{ stroke: "var(--text)" }} strokeWidth={2} />
                  <circle cx={head[0]} cy={head[1]} r={7} style={{ fill: toneColor(2), stroke: "var(--text)" }} strokeWidth={1.5} />
                </>
              );
            }}
          </Relief>
        </div>
        <div>
          <div className="mx-panel-title">{t({ en: "The same ground, seen from above", ja: "真上から見た、同じ地面" })}</div>
          <SquareMap
            x={SPAN}
            y={SPAN}
            maxWidth={360}
            xLabel={{ en: "x: east (km)", ja: "x：東へ (km)" }}
            yLabel={{ en: "y: north (km)", ja: "y：北へ (km)" }}
            label={{ en: "Contour map of two hills with a point you can drag", ja: "2つの丘の等高線と、ドラッグできる点" }}
          >
            {(f) => {
              const px = (p: Point): Point => [f.x(p[0]), f.y(p[1])];
              return (
                <>
                  <ContourLayer frame={f} grid={FINE} levels={LEVELS} />
                  <g clipPath={f.clip}>
                    {shown && <PixelArrow from={px(at)} to={px(top)} tone={3} width={6} />}
                    <PixelArrow from={px(at)} to={px(ahead)} tone={2} />
                  </g>
                  <Handle
                    frame={f}
                    at={at}
                    step={0.1}
                    tone={2}
                    label={{ en: "Where you stand", ja: "立っている場所" }}
                    onMove={(x, y) => setAt([clamp(x, -2.8, 2.8), clamp(y, -2.8, 2.8)])}
                  />
                </>
              );
            }}
          </SquareMap>
        </div>
      </div>
      <Legend
        items={[
          { tone: 2, name: { en: "The way you walk", ja: "歩く向き" } },
          ...(shown ? [{ tone: 3, name: { en: "The gradient", ja: "勾配" } } as const] : []),
        ]}
      />
      <div className="controls">
        <Slider label={{ en: "Walking direction", ja: "歩く向き" }} min={0} max={360} step={5} value={degrees} format={(v) => `${v}°`} onChange={setDegrees} />
        <button type="button" className="btn" aria-pressed={shown} onClick={() => setShown(!shown)}>
          {shown ? <T en="Hide the gradient" ja="勾配を隠す" /> : <T en="Show the gradient" ja="勾配を表示" />}
        </button>
        {shown && (
          <button type="button" className="btn" onClick={() => setDegrees((Math.round((Math.atan2(g[1], g[0]) * 180) / Math.PI / 5) * 5 + 360) % 360)}>
            <T en="Walk that way" ja="その向きに歩く" />
          </button>
        )}
      </div>
      <Stats
        items={[
          { name: { en: "Slope the way you walk", ja: "歩く向きの傾き" }, value: `${slopeText(w.slope)} m/km` },
          { name: { en: "Slope going east, ∂f/∂x", ja: "東への傾き ∂f/∂x" }, value: shown ? `${slopeText(g[0])} m/km` : "?" },
          { name: { en: "Slope going north, ∂f/∂y", ja: "北への傾き ∂f/∂y" }, value: shown ? `${slopeText(g[1])} m/km` : "?" },
          { name: { en: "Steepest slope", ja: "いちばん急な傾き" }, value: shown ? `${slopeText(w.steepest)} m/km` : "?" },
        ]}
      />
      <Readout>{t(STORY[w.kind])}</Readout>
    </div>
  );
}
