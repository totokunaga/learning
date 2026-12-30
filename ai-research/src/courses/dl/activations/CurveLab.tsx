import { useState } from "react";
import { clamp, linspace, range } from "../../../lib/math";
import { T, type Bi } from "../../../i18n";
import { Choice, Handle, Plot, Readout, Stats, powerOfTen, toneColor } from "../../../components/viz";
import { num } from "../shared/GradientTag";
import { CURVES, isFlat, saturates, type CurveId } from "./curves";

const NAMES: Readonly<Record<CurveId, Bi>> = {
  sigmoid: { en: "Sigmoid", ja: "シグモイド" },
  tanh: { en: "Tanh", ja: "tanh" },
  relu: { en: "ReLU", ja: "ReLU" },
  gelu: { en: "GELU", ja: "GELU" },
  silu: { en: "Swish", ja: "Swish" },
};
const [LO, HI] = [-6, 6];
const LAYERS = 10;

/** The stretches of the axis where the curve is flat. */
function flatZones(id: CurveId): [number, number][] {
  const cell = 0.1;
  const zones: [number, number][] = [];
  for (const i of range(Math.round((HI - LO) / cell))) {
    const from = LO + i * cell;
    if (!isFlat(id, from + cell / 2)) continue;
    const last = zones.at(-1);
    if (last && Math.abs(last[1] - from) < cell / 2) last[1] = from + cell;
    else zones.push([from, from + cell]);
  }
  return zones;
}

/** GELU and Swish have negative slopes below 0, so the sign is kept apart from the size. */
const small = (v: number) =>
  v === 0 ? "0" : Math.abs(v) >= 0.001 ? v.toLocaleString("en-US", { maximumSignificantDigits: 2 }).replace("-", "−") : `${v < 0 ? "−" : ""}${powerOfTen(Math.abs(v))}`;

export function CurveLab() {
  const [id, setId] = useState<CurveId>("sigmoid");
  const [z, setZ] = useState(1);
  const { f, slope } = CURVES[id];
  const flat = isFlat(id, z);
  const s = slope(z);
  const best = Math.max(...linspace(LO, HI, 241).map(slope));

  return (
    <div>
      <Choice label={{ en: "Curve", ja: "曲線" }} options={NAMES} value={id} onChange={setId} />
      <Plot
        x={[LO, HI]}
        y={[-1.2, 3]}
        height={300}
        xLabel={{ en: "The neuron's sum", ja: "ニューロンの合計" }}
        yLabel={{ en: "Output, and slope", ja: "出力と傾き" }}
        label={{ en: "An activation function and its slope, with a point to drag", ja: "活性化関数とその傾き。点をドラッグできる" }}
        series={[
          { id: "f", tone: 1, name: { en: "Output of the curve", ja: "曲線の出力" }, y: f },
          { id: "s", tone: 2, dashed: true, name: { en: "Slope, which the gradient is multiplied by", ja: "傾き（勾配に掛ける数）" }, y: slope },
        ]}
      >
        {(fr) => (
          <>
            <g style={{ fill: "var(--muted)" }}>
              {flatZones(id).map(([from, to]) => (
                <rect key={from} x={fr.x(from)} y={fr.top} width={fr.x(to) - fr.x(from)} height={fr.bottom - fr.top} opacity={0.18} pointerEvents="none" />
              ))}
            </g>
            <g clipPath={fr.clip} pointerEvents="none">
              <line x1={fr.x(z)} x2={fr.x(z)} y1={fr.top} y2={fr.bottom} className="viz-cross" />
              <rect x={fr.x(z) - 6} y={fr.y(s) - 6} width={12} height={12} style={{ fill: toneColor(2), stroke: "var(--panel)" }} strokeWidth={2} />
            </g>
            <Handle
              frame={fr}
              at={[z, clamp(f(z), -1.2, 3)]}
              tone={1}
              step={0.25}
              label={{ en: "The neuron's sum. Drag left or right", ja: "ニューロンの合計。左右にドラッグする" }}
              onMove={(x) => setZ(clamp(x, LO, HI))}
            />
          </>
        )}
      </Plot>
      <Stats
        items={[
          { name: { en: "Sum", ja: "合計" }, value: num(z) },
          { name: { en: "Output", ja: "出力" }, value: num(f(z)) },
          { name: { en: "Slope here", ja: "ここでの傾き" }, value: small(s) },
          { name: { en: `Gradient left after ${LAYERS} layers like this`, ja: `こうした層を${LAYERS}回通ったあとの勾配` }, value: small(Math.abs(s) ** LAYERS) },
        ]}
      />
      <Readout>
        {id === "relu" && s === 0 ? (
          <T
            en="The sum is not positive, so ReLU outputs 0 and its slope is 0. This neuron passes no gradient back for this example."
            ja="合計がプラスではないので、ReLUの出力は0、傾きも0です。この例では、このニューロンは勾配をまったく後ろへ通しません。"
          />
        ) : flat && !saturates(id, z, HI) ? (
          <T
            en="You are in the gray zone, at the bottom of the curve's small dip. The slope is almost 0 here, so almost no gradient gets through."
            ja="灰色の範囲に入りました。ここは曲線の小さなくぼみの底で、傾きがほぼ0なので、勾配はほとんど通りません。"
          />
        ) : flat ? (
          <T
            en="You are in the gray zone. The curve is flat, so the neuron is saturated and almost no gradient gets through."
            ja="灰色の範囲に入りました。曲線がほとんど平らで、ニューロンが飽和しているため、勾配はほとんど通りません。"
          />
        ) : id === "relu" ? (
          <T
            en="The slope is exactly 1, however large the sum is. The gradient passes through unchanged."
            ja="合計がどれだけ大きくても、傾きはちょうど1です。勾配はそのまま通り抜けます。"
          />
        ) : (
          <T
            en={`The gradient is multiplied by ${small(s)} here. The highest slope of this curve is ${num(best)}.`}
            ja={`ここでは、勾配に${small(s)}が掛けられます。この曲線の傾きは、最大で${num(best)}です。`}
          />
        )}
      </Readout>
    </div>
  );
}
