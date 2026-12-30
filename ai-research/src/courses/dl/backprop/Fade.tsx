import { useState } from "react";
import { T } from "../../../i18n";
import { Plot, Readout, Slider, powerOfTen, toneColor } from "../../../components/viz";
import { chain } from "./tiny";

const [LO, HI] = [1e-12, 1e6];

const about = (v: number) => (v >= 1e-4 && v < 1e5 ? v.toLocaleString("en-US", { maximumSignificantDigits: 2 }) : powerOfTen(v));

export function Fade() {
  const [factor, setFactor] = useState(0.5);
  const [layers, setLayers] = useState(10);
  const points = chain(factor, layers);
  const first = points[0]![1];
  const state = first < 1e-3 ? "gone" : first > 1e3 ? "huge" : "fine";
  return (
    <div>
      <Plot
        x={[0.5, 40.5]}
        y={[LO, HI]}
        yScale="log"
        height={300}
        xLabel={{ en: "Layer, counting from the input", ja: "層の番号（入力側から数える）" }}
        yLabel={{ en: "Size of the gradient that arrives (each line is 10,000 times the one below)", ja: "届いた勾配の大きさ（目盛り1つで1万倍変わる）" }}
        label={{ en: "The gradient that reaches each layer", ja: "それぞれの層に届く勾配" }}
      >
        {(f) => (
          <g clipPath={f.clip}>
            <line x1={f.left} x2={f.right} y1={f.y(1)} y2={f.y(1)} style={{ stroke: "var(--muted)" }} strokeDasharray="4 4" />
            {points.map(([layer, g]) => (
              <g key={layer} style={{ stroke: toneColor(2), fill: toneColor(2) }}>
                <line
                  x1={f.x(layer)}
                  x2={f.x(layer)}
                  y1={f.y(1)}
                  y2={f.y(Math.min(HI, Math.max(LO, g)))}
                  strokeWidth={Math.max(2, 120 / layers / (f.narrow ? 3 : 1.6))}
                  opacity={0.5}
                />
                <circle cx={f.x(layer)} cy={f.y(Math.min(HI, Math.max(LO, g)))} r={4} />
              </g>
            ))}
          </g>
        )}
      </Plot>
      <div className="controls">
        <Slider label={{ en: "Each layer multiplies by", ja: "1層ごとに掛ける数" }} min={0.25} max={1.75} step={0.05} value={factor} onChange={setFactor} />
        <Slider label={{ en: "Layers", ja: "層の数" }} min={2} max={40} step={1} value={layers} onChange={setLayers} />
      </div>
      <Readout>
        <T
          en={`The first layer gets ${factor} multiplied by itself ${layers - 1} times, which is about ${about(first)}. `}
          ja={`最初の層に届くのは、${factor}を${layers - 1}回掛けた値で、およそ${about(first)}です。`}
        />
        {
          {
            gone: <T en="It gets almost no signal, so it hardly learns." ja="信号がほとんど届かないので、この層はほとんど学習できません。" />,
            huge: <T en="Its next step would be far too large, and training would break." ja="次のステップが大きくなりすぎて、学習が壊れてしまいます。" />,
            fine: <T en="That is still a usable signal." ja="これなら、まだ使える大きさの信号です。" />,
          }[state]
        }
      </Readout>
    </div>
  );
}
