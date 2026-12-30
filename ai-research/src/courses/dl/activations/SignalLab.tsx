import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { clamp } from "../../../lib/math";
import { T, type Bi } from "../../../i18n";
import { Canvas, Choice, Plot, Readout, Slider, toneColor } from "../../../components/viz";
import type { CurveId } from "./curves";
import { DEPTH, health, push, type NormId } from "./signal";

type Pick = Exclude<CurveId, "silu">;
const NAMES: Readonly<Record<Pick, Bi>> = {
  tanh: { en: "Tanh", ja: "tanh" },
  relu: { en: "ReLU", ja: "ReLU" },
  gelu: { en: "GELU", ja: "GELU" },
  sigmoid: { en: "Sigmoid", ja: "シグモイド" },
};
const NORMS: Readonly<Record<NormId, Bi>> = {
  none: { en: "Off", ja: "なし" },
  layer: { en: "Layer norm", ja: "レイヤー正規化" },
  rms: { en: "RMSNorm", ja: "RMSNorm" },
};
const [LO, HI] = [1e-9, 1e9];
const EDGE = 3;

export function SignalLab() {
  const [curve, setCurve] = useState<Pick>("tanh");
  const [norm, setNorm] = useState<NormId>("none");
  const [scale, setScale] = useState(0.6);
  const layers = useMemo(() => push({ curve, norm, scale }), [curve, norm, scale]);
  const there = health(layers[DEPTH]!.spread);
  const back = health(layers[0]!.gradient);
  const line = (pick: (l: (typeof layers)[number]) => number) => layers.map((l, i) => [i, clamp(pick(l), LO, HI)] as const);

  return (
    <div>
      <Choice label={{ en: "Curve", ja: "曲線" }} options={NAMES} value={curve} onChange={setCurve} />
      <Choice label={{ en: "Normalize every layer", ja: "各層での正規化" }} options={NORMS} value={norm} onChange={setNorm} />
      <div className="controls ac-scale">
        <Slider label={{ en: "Scale of the starting weights", ja: "重みの初期値の大きさ" }} min={0.2} max={3} step={0.1} value={scale} onChange={setScale} />
      </div>
      <p className="dl-cap ac-gap">
        <T en="26 of the values that come out of each layer" ja="各層から出てきた値のうちの26個" />
      </p>
      <Canvas height={190} label={{ en: "Each column is one layer and each dot is one neuron's output", ja: "縦の列が1つの層、点が1つのニューロンの出力を表す" }}>
        {({ w, h, narrow }) => {
          const [left, right, top, bottom] = [30, w - 10, 10, h - 24];
          const x = (l: number) => left + 6 + ((right - left - 12) * l) / DEPTH;
          const y = (v: number) => (top + bottom) / 2 - (clamp(v, -EDGE, EDGE) / EDGE) * ((bottom - top) / 2);
          return (
            <>
              {[-EDGE, 0, EDGE].map((v) => (
                <g key={v}>
                  <line className="viz-grid" x1={left} x2={right} y1={y(v)} y2={y(v)} />
                  <text className="viz-tick" x={left - 6} y={y(v) + 4} textAnchor="end">
                    {String(v).replace("-", "−")}
                  </text>
                </g>
              ))}
              {[0, 10, 20, 30].map((l) => (
                <text key={l} className="viz-tick" x={x(l)} y={h - 6} textAnchor={l === DEPTH ? "end" : "middle"}>
                  {l}
                </text>
              ))}
              <g style={{ fill: toneColor(1) }}>
                {layers.flatMap((l, i) =>
                  narrow && i % 2
                    ? []
                    : l.sample.map((v, k) => (
                        <motion.circle key={`${i}-${k}`} cx={x(i)} r={2.6} opacity={0.7} initial={false} animate={{ cy: y(v) }} transition={{ duration: 0.3 }} />
                      )),
                )}
              </g>
            </>
          );
        }}
      </Canvas>
      <Plot
        x={[0, DEPTH]}
        y={[LO, HI]}
        yScale="log"
        height={250}
        xLabel={{ en: "Layer", ja: "層" }}
        yLabel={{ en: "Typical size", ja: "だいたいの大きさ" }}
        label={{ en: "Size of the signal and of the gradient at each layer", ja: "各層での信号と勾配の大きさ" }}
        series={[
          { id: "out", tone: 1, name: { en: "Spread of the signal, going forward", ja: "前へ進む信号のばらつき" }, y: line((l) => l.spread) },
          {
            id: "back",
            tone: 2,
            dashed: true,
            name: { en: "Size of the gradient, going back from layer 30", ja: "30層目から後ろへ戻る勾配の大きさ" },
            y: line((l) => l.gradient),
          },
        ]}
      />
      <Readout>
        {there === "healthy" && back === "healthy" ? (
          <T
            en="Both the signal and the gradient keep a usable size through all 30 layers. This network can start to learn."
            ja="信号も勾配も、30層を通して使える大きさを保っています。このネットワークなら、学習を始められます。"
          />
        ) : there === "faded" ? (
          <T
            en="The signal fades. After 30 layers every input looks almost the same, so the network cannot tell them apart."
            ja="信号が消えていきます。30層を通ると、どの入力もほとんど同じに見え、ネットワークには区別がつきません。"
          />
        ) : there === "exploded" ? (
          <T
            en="The signal explodes. The numbers grow at every layer, and soon they no longer fit in the computer's number format."
            ja="信号が爆発しています。層を通るたびに数が大きくなり、やがてコンピュータが扱える範囲を超えてしまいます。"
          />
        ) : back === "faded" ? (
          curve === "sigmoid" ? (
            <T
              en="The signal looks fine, but the gradient vanishes on the way back. The slope of the sigmoid is never more than 0.25, so every layer shrinks the gradient."
              ja="信号には問題がないように見えますが、戻る途中で勾配が消えています。シグモイドの傾きは最大でも0.25なので、層を通るたびに勾配が小さくなるからです。"
            />
          ) : (
            <T
              en="The signal looks fine, but the gradient vanishes on the way back. The flat parts of this curve let too little through."
              ja="信号には問題がないように見えますが、戻る途中で勾配が消えています。この曲線の平らな部分が、勾配を少ししか通さないからです。"
            />
          )
        ) : (
          <T
            en="The signal stays between -1 and 1, but many neurons sit at the flat ends, and the gradient grows on the way back."
            ja="信号は-1から1の間に収まっていますが、多くのニューロンが平らな両端に張りついています。また、勾配は戻る途中で大きくなっています。"
          />
        )}
      </Readout>
    </div>
  );
}
