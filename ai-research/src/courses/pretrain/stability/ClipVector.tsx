import { useState } from "react";
import { clamp } from "../../../lib/math";
import { T, useT } from "../../../i18n";
import { Handle, Legend, Plot, Readout, Slider, Stats, plain, toneColor, type Frame, type Tone } from "../../../components/viz";
import { byNorm, byValue, lengthOf, turn, valueEffect, type V2 } from "./clip";

const LIMIT = 4;
const snap = (v: number) => clamp(Math.round(v * 4) / 4, -LIMIT, LIMIT);

function Arrow({ f, to, tone, width, dashed }: { f: Frame; to: V2; tone: Tone; width: number; dashed?: boolean }) {
  return (
    <g style={{ stroke: toneColor(tone) }}>
      <line x1={f.x(0)} y1={f.y(0)} x2={f.x(to[0])} y2={f.y(to[1])} strokeWidth={width} strokeLinecap="round" strokeDasharray={dashed ? "6 5" : undefined} />
    </g>
  );
}

export function ClipVector() {
  const t = useT();
  const [g, setG] = useState<V2>([3.5, 1]);
  const [max, setMax] = useState(1.5);
  const n = byNorm(g, max);
  const v = byValue(g, max);
  const length = lengthOf(g);
  const turned = turn(g, v);
  const effect = valueEffect(g, max);
  /** Shown with a third decimal when two would round it to 1.00, which would hide that the arrow got shorter. */
  const factor = (max / length).toFixed((max / length).toFixed(2) === "1.00" ? 3 : 2);

  return (
    <div>
      <div className="controls">
        <Slider label={{ en: "Largest length allowed", ja: "許す長さの上限" }} value={max} min={0.5} max={3} step={0.25} format={(x) => plain(x)} onChange={setMax} />
      </div>
      <Plot
        x={[-LIMIT, LIMIT]}
        y={[-LIMIT, LIMIT]}
        height={360}
        maxWidth={460}
        xLabel={{ en: "First number of the gradient", ja: "勾配の1つ目の数" }}
        yLabel={{ en: "Second number", ja: "2つ目の数" }}
        label={{ en: "A gradient with two numbers, and the two ways to clip it", ja: "2つの数からなる勾配と、それをクリップする2つの方法" }}
      >
        {(f) => (
          <>
            <line className="viz-axis" x1={f.left} x2={f.right} y1={f.y(0)} y2={f.y(0)} />
            <line className="viz-axis" x1={f.x(0)} x2={f.x(0)} y1={f.top} y2={f.bottom} />
            <g style={{ stroke: toneColor(4) }} fill="none" strokeWidth={1.5}>
              <ellipse cx={f.x(0)} cy={f.y(0)} rx={f.x(max) - f.x(0)} ry={f.y(0) - f.y(max)} strokeDasharray="6 5" />
            </g>
            <g style={{ stroke: toneColor(5) }} fill="none" strokeWidth={1.5}>
              <rect x={f.x(-max)} y={f.y(max)} width={f.x(max) - f.x(-max)} height={f.y(-max) - f.y(max)} strokeDasharray="2 4" />
            </g>
            <Arrow f={f} to={g} tone={1} width={2} />
            <Arrow f={f} to={v} tone={3} width={4} dashed />
            <Arrow f={f} to={n} tone={2} width={4} />
            <Handle frame={f} at={g} step={0.25} tone={1} label={{ en: "Tip of the gradient", ja: "勾配の先端" }} onMove={(x, y) => setG([snap(x), snap(y)])} />
          </>
        )}
      </Plot>
      <Legend
        items={[
          { tone: 1, name: { en: "gradient before clipping (drag its tip)", ja: "クリップする前の勾配（先端をドラッグ）" } },
          { tone: 2, name: { en: "clipped by norm", ja: "ノルムでクリップしたもの" } },
          { tone: 3, name: { en: "clipped by value", ja: "値でクリップしたもの" }, dashed: true },
          { tone: 4, name: { en: "circle: the length limit", ja: "円：長さの上限" }, dashed: true },
          { tone: 5, name: { en: "square: the limit for each number", ja: "正方形：1つずつの数の上限" }, dashed: true },
        ]}
      />
      <Stats
        items={[
          { name: { en: "Length before", ja: "クリップする前の長さ" }, value: length.toFixed(2) },
          { name: { en: "Clipped by norm", ja: "ノルムでクリップ" }, value: t({ en: `length ${lengthOf(n).toFixed(2)}, turned 0°`, ja: `長さ${lengthOf(n).toFixed(2)}、向きの変化0°` }) },
          { name: { en: "Clipped by value", ja: "値でクリップ" }, value: t({ en: `length ${lengthOf(v).toFixed(2)}, turned ${turned.toFixed(0)}°`, ja: `長さ${lengthOf(v).toFixed(2)}、向きの変化${turned.toFixed(0)}°` }) },
        ]}
      />
      <Readout>
        {length <= max ? (
          <T
            en={`The gradient is ${length.toFixed(2)} long, inside the circle, so clipping by norm leaves it alone. Drag its tip outside.`}
            ja={`勾配の長さは${length.toFixed(2)}で円の内側にあるので、ノルムによるクリッピングは何もしません。先端を円の外へドラッグしましょう。`}
          />
        ) : (
          <>
            <T
              en={`Clipping by norm multiplied both numbers by ${factor}, so the step points the same way, only shorter. `}
              ja={`ノルムによるクリッピングは、両方の数に${factor}を掛けました。ステップ幅は小さくなりましたが、向きは変わりません。`}
            />
            {effect === "none" ? (
              <T
                en="Clipping each number did nothing. Neither number is above the limit, even though the arrow is longer than the limit. With millions of numbers, each one can be small while the length is huge."
                ja="数を1つずつクリップしても、何も変わりませんでした。矢印は上限より長いのに、どちらの数も上限を超えていないからです。数が何百万個もあれば、1つずつは小さくても、全体の長さは大きくなりえます。"
              />
            ) : effect === "turned" ? (
              <T
                en={`Clipping each number on its own turned the arrow by ${turned.toFixed(0)}°, so the step no longer points where the gradient said.`}
                ja={`数を1つずつ別々にクリップすると、矢印の向きが${turned.toFixed(0)}°変わりました。これでは、勾配が指していた向きに進めません。`}
              />
            ) : (
              <T en="Clipping each number on its own kept the direction this time. Drag the tip so that one number is much larger than the other." ja="今回は、1つずつクリップしても向きは変わりませんでした。片方の数がもう片方よりずっと大きくなるように、先端をドラッグしてみましょう。" />
            )}
          </>
        )}
      </Readout>
    </div>
  );
}
