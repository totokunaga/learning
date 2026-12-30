import { useState } from "react";
import { motion } from "motion/react";
import { range } from "../../../lib/math";
import { T, useT, type Bi } from "../../../i18n";
import { Canvas, Choice, Readout, Slider, Stats, percent, toneColor } from "../../../components/viz";
import { TYPICAL } from "./gpt2";
import { errors, quantize, type Scheme } from "./quantize";

const SCHEMES: Readonly<Record<Scheme, Bi>> = {
  symmetric: { en: "Symmetric, z = 0", ja: "対称（z = 0）" },
  asymmetric: { en: "With a zero point", ja: "ゼロ点あり" },
};
type View = "original" | "rounded";
const VIEWS: Readonly<Record<View, Bi>> = {
  original: { en: "Original", ja: "元の値" },
  rounded: { en: "Rounded", ja: "丸めた値" },
};
const RANGE = 0.46;
const meanSize = TYPICAL.reduce((a, b) => a + Math.abs(b), 0) / TYPICAL.length;
const lane = (i: number) => ((i * 61) % 97) / 96;
const slide = { type: "spring", stiffness: 140, damping: 20 } as const;

export function BitsStage() {
  const t = useT();
  const [bits, setBits] = useState(4);
  const [scheme, setScheme] = useState<Scheme>("symmetric");
  const [view, setView] = useState<View>("rounded");
  const q = quantize(TYPICAL, bits, scheme);
  const err = errors(TYPICAL, q.values);
  const s = q.scales[0]!;
  const z = q.zeros[0]!;
  const levels = range(scheme === "symmetric" ? 2 ** bits - 1 : 2 ** bits).map((k) => (scheme === "symmetric" ? (k - (2 ** (bits - 1) - 1)) * s : (k - z) * s));

  return (
    <div>
      <div className="ix-two">
        <Slider label={{ en: "Bits per weight", ja: "重み1つあたりのビット数" }} value={bits} min={2} max={8} step={1} onChange={setBits} />
        <Choice label={{ en: "Scheme", ja: "方式" }} options={SCHEMES} value={scheme} onChange={setScheme} />
      </div>
      <Choice label={{ en: "Show", ja: "表示" }} options={VIEWS} value={view} onChange={setView} />
      <Canvas height={170} label={{ en: "256 real GPT-2 weights on a number line, with the values the integers can stand for", ja: "GPT-2の本物の重み256個を数直線に並べ、整数が表せる値を重ねた図" }}>
        {({ w, narrow }) => {
          const left = 8;
          const right = w - 8;
          const x = (v: number) => left + ((v + RANGE) / (2 * RANGE)) * (right - left);
          const top = 12;
          const bottom = 128;
          return (
            <>
              {levels.length <= 64 &&
                levels.map((v, k) => (
                  <line key={k} x1={x(v)} x2={x(v)} y1={top - 6} y2={bottom + 6} className="quant-level" />
                ))}
              <line x1={x(0)} x2={x(0)} y1={top - 8} y2={bottom + 8} className="quant-zero" />
              <g style={{ fill: toneColor(1) }}>
                {TYPICAL.map((v, i) => (
                  <motion.circle key={i} initial={false} animate={{ cx: x(view === "original" ? v : q.values[i]!) }} transition={slide} cy={top + lane(i) * (bottom - top)} r={narrow ? 2.6 : 3.2} opacity={0.75} />
                ))}
              </g>
              {[-0.4, -0.2, 0, 0.2, 0.4].map((v) => (
                <text key={v} x={x(v)} y={bottom + 24} textAnchor="middle" className="quant-tick">
                  {v.toFixed(1)}
                </text>
              ))}
              <text x={right} y={bottom + 40} textAnchor="end" className="quant-tick">
                {t({ en: "weight value", ja: "重みの値" })}
              </text>
            </>
          );
        }}
      </Canvas>
      <p className="ix-note">
        <T
          en={`Each dot is one of 256 of the 768 weights that feed one neuron of GPT-2 small. ${levels.length <= 64 ? `The ${levels.length} gray lines are the only values ${bits} bits can stand for.` : `${bits} bits give ${levels.length} values, too close together to draw.`} The darker line is 0.`}
          ja={`各点は、GPT-2 smallの1つのニューロンに入る768個の重みから取った、256個のうちの1つです。${levels.length <= 64 ? `灰色の${levels.length}本の線が、${bits}ビットで表せる値のすべてです。` : `${bits}ビットで表せる値は${levels.length}個あり、近すぎて描けません。`}濃い線は0です。`}
        />
      </p>
      <div className="ix-scroll">
        <table className="ix-table">
          <thead>
            <tr>
              <th>
                <T en="Weight w" ja="重み w" />
              </th>
              <th>
                <T en="Integer q" ja="整数 q" />
              </th>
              <th>
                <T en="Read back s(q − z)" ja="読み戻した値 s(q − z)" />
              </th>
              <th>
                <T en="Error" ja="誤差" />
              </th>
            </tr>
          </thead>
          <tbody>
            {range(5).map((i) => (
              <tr key={i}>
                <th>{TYPICAL[i]!.toFixed(5)}</th>
                <td>{q.codes[i]}</td>
                <td>{q.values[i]!.toFixed(5)}</td>
                <td>{(q.values[i]! - TYPICAL[i]!).toFixed(5)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Stats
        items={[
          { name: { en: "Scale s", ja: "スケール s" }, value: s.toFixed(4) },
          { name: { en: "Zero point z", ja: "ゼロ点 z" }, value: z },
          { name: { en: "Average error, as a share of the average size", ja: "平均の誤差（重みの平均の大きさに対する割合）" }, value: percent(err.meanAbs / meanSize, 1) },
          { name: { en: "Weights that became 0", ja: "0になった重み" }, value: err.zeroed },
        ]}
      />
      <Readout>
        <T
          en={`With ${bits} bits, each weight becomes one of ${levels.length} integers, spaced ${s.toFixed(4)} apart, so no weight moves by more than half that, ${(s / 2).toFixed(4)}. The 256 weights shrink from ${256 * 2} bytes in 16 bits to ${(256 * bits) / 8} bytes, plus the scale${scheme === "asymmetric" ? " and the zero point" : ""}.${scheme === "asymmetric" ? ` The zero point z = ${z} is the integer that stands for 0, so the integers cover the range from the smallest weight to the largest. z must be a whole number, so that range can be off by up to half a step at each end.` : ""}`}
          ja={`${bits}ビットでは、各重みは${levels.length}個の整数のどれかになり、その間隔は${s.toFixed(4)}です。そのため、どの重みも、その半分の${(s / 2).toFixed(4)}より大きくは動きません。256個の重みは16ビットなら${256 * 2}バイトですが、これが${(256 * bits) / 8}バイトと${scheme === "asymmetric" ? "スケール1つ、ゼロ点1つ" : "スケール1つ"}で済むようになります。${scheme === "asymmetric" ? `ゼロ点 z = ${z} は0を表す整数です。このゼロ点があるので、整数の表す範囲が、いちばん小さな重みからいちばん大きな重みまでに重なります。ただし、zは整数でなければならないので、範囲の両端は最大で半段ずれることがあります。` : ""}`}
        />
      </Readout>
    </div>
  );
}
