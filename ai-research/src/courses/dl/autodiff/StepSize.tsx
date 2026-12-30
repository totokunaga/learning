import { useState } from "react";
import { range } from "../../../lib/math";
import { T, type Bi } from "../../../i18n";
import { Choice, Plot, Readout, Slider, powerOfTen, toneColor, type Point } from "../../../components/viz";
import { parse, record, reverseMode } from "./engine";
import { TRUTH, X, difference, error, matching, trouble, type Digits, type Trouble } from "./numeric";

const KINDS: Readonly<Record<Digits, Bi>> = {
  float64: { en: "64-bit numbers", ja: "64ビットの数" },
  float32: { en: "32-bit numbers", ja: "32ビットの数" },
};
const FLOOR = 1e-12;
const CURVES: Readonly<Record<Digits, readonly Point[]>> = {
  float64: range(129).map((i) => [10 ** (-16 + i / 8), Math.max(FLOOR, error(10 ** (-16 + i / 8), "float64"))]),
  float32: range(129).map((i) => [10 ** (-16 + i / 8), Math.max(FLOOR, error(10 ** (-16 + i / 8), "float32"))]),
};
const SINE = parse("sin(a)");
const AUTODIFF = SINE.ok ? reverseMode(record(SINE.expr, { a: X })).at(-1)!.slopes[0]! : NaN;

const STORY: Readonly<Record<Trouble, Bi>> = {
  curve: {
    en: "The nudge is so large that the curve bends inside it. A smaller nudge would help.",
    ja: "ずらす量が大きすぎて、その間で曲線が曲がってしまっています。もっと小さくすると、よくなります。",
  },
  rounding: {
    en: "The nudge is too small. The two values are almost the same number, and the computer has rounded away the digits that tell them apart.",
    ja: "ずらす量が小さすぎます。2つの値がほとんど同じ数になり、違いを表す桁がコンピュータの丸めで失われています。",
  },
  best: {
    en: "This is about as good as nudging gets. A nudge outside this range, larger or smaller, gives a bigger error.",
    ja: "少しずらす方法では、このあたりが限界です。ずらす量をこの範囲より大きくしても小さくしても、誤差は増えます。",
  },
};

function DigitRow({ name, v }: { name: Bi; v: number }) {
  const text = v.toFixed(12);
  const good = matching(v, TRUTH);
  return (
    <div>
      <dt>
        <T en={name.en} ja={name.ja} />
      </dt>
      <dd>
        <b>{text.slice(0, good)}</b>
        <span className="ad-wrong">{text.slice(good)}</span>
      </dd>
    </div>
  );
}

export function StepSize() {
  const [power, setPower] = useState(-1);
  const [digits, setDigits] = useState<Digits>("float64");
  const h = 10 ** power;
  return (
    <div>
      <Choice label={{ en: "The computer keeps", ja: "コンピュータが使う数" }} options={KINDS} value={digits} onChange={setDigits} />
      <Plot
        x={[1e-16, 1]}
        y={[FLOOR, 1]}
        xScale="log"
        yScale="log"
        height={270}
        xLabel={{ en: "Size of the nudge h", ja: "ずらす量 h" }}
        yLabel={{ en: "Error of the measured slope", ja: "測った傾きの誤差" }}
        label={{ en: "Error against the size of the nudge. It falls, then rises again", ja: "ずらす量と誤差の関係。いったん下がり、また上がる" }}
      >
        {(f) => (
          <g clipPath={f.clip}>
            <path d={f.path(CURVES[digits])} className="viz-line" style={{ stroke: toneColor(1) }} />
            <line x1={f.x(h)} x2={f.x(h)} y1={f.top} y2={f.bottom} className="viz-cross" />
            <circle cx={f.x(h)} cy={f.y(Math.max(FLOOR, Math.min(1, error(h, digits))))} r={8} style={{ fill: toneColor(2), stroke: "var(--panel)" }} strokeWidth={2} />
          </g>
        )}
      </Plot>
      <div className="controls">
        <Slider label={{ en: "Nudge h", ja: "ずらす量 h" }} min={-16} max={0} step={1} value={power} onChange={setPower} format={(v) => powerOfTen(10 ** v)} />
      </div>
      <dl className="ad-digits">
        <DigitRow name={{ en: "Measured with a nudge", ja: "少しずらして測った値" }} v={difference(h, digits)} />
        <DigitRow name={{ en: "Automatic differentiation", ja: "自動微分の値" }} v={AUTODIFF} />
      </dl>
      <Readout>
        <T en={STORY[trouble(h, digits)].en} ja={STORY[trouble(h, digits)].ja} />
      </Readout>
    </div>
  );
}
