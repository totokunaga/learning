import { useState } from "react";
import { motion } from "motion/react";
import { T, useT, type Bi } from "../../../i18n";
import { range } from "../../../lib/math";
import { Canvas, Choice, Readout, plural, toneColor } from "../../../components/viz";
import { blocks, linesUp, unpaired, type Block, type Cut } from "./digits";

const CUTS: Readonly<Record<Cut, Bi>> = {
  left: { en: "threes from the left", ja: "左から3桁ずつ" },
  right: { en: "threes from the right", ja: "右から3桁ずつ" },
  single: { en: "one digit each", ja: "1桁ずつ" },
};
const PLACES = 8;
const clean = (s: string) => s.replace(/\D/g, "").replace(/^0+(?=\d)/, "").slice(0, PLACES - 1);
const move = { type: "spring", stiffness: 200, damping: 26 } as const;

export function DigitColumns() {
  const t = useT();
  const [cut, setCut] = useState<Cut>("left");
  const [a, setA] = useState("1234567");
  const [b, setB] = useState("89012");
  const sum = String(Number(a || 0) + Number(b || 0));
  const [x, y] = [blocks(a || "0", cut), blocks(b || "0", cut)];
  const good = linesUp(x, y);
  const partial = unpaired(x, y);

  return (
    <div>
      <div className="controls tk-inputs">
        <label>
          <T en="First number" ja="1つ目の数" />
          <input className="tk-input" inputMode="numeric" value={a} onChange={(e) => setA(clean(e.target.value))} />
        </label>
        <label>
          <T en="Second number" ja="2つ目の数" />
          <input className="tk-input" inputMode="numeric" value={b} onChange={(e) => setB(clean(e.target.value))} />
        </label>
      </div>
      <Choice label={{ en: "Cut numbers into", ja: "数の分け方" }} options={CUTS} value={cut} onChange={setCut} />
      <Canvas height={214} maxWidth={560} label={{ en: "Two numbers and their sum in columns, with a box around each token", ja: "2つの数とその和を桁をそろえて並べ、トークンごとに枠で囲んだ図" }}>
        {({ w }) => {
          const cell = Math.min(56, (w - 30) / PLACES);
          const right = w / 2 + (cell * PLACES) / 2 + 8;
          const rowH = 54;
          const left = (place: number, n: number) => right - (place + n) * cell;
          const row = (list: readonly Block[], r: number, tone: 1 | 2 | 3) =>
            list.map((k, i) => {
              const fits = r === 2 || !partial.includes(k);
              const box = { x: left(k.place, k.digits.length) + 3, width: k.digits.length * cell - 6 };
              return (
                <g key={`${r}-${i}`}>
                  <g style={{ fill: toneColor(tone), fillOpacity: 0.24, stroke: fits ? toneColor(tone) : "var(--bad)", strokeDasharray: fits ? undefined : "5 4" }}>
                    <motion.rect initial={false} animate={box} transition={move} y={12 + r * rowH + (r === 2 ? 14 : 0)} height={40} rx={9} strokeWidth={2} />
                  </g>
                  {[...k.digits].map((d, j) => (
                    <text key={j} className="tk-digit" x={left(k.place, k.digits.length) + (j + 0.5) * cell} y={39 + r * rowH + (r === 2 ? 14 : 0)} textAnchor="middle">
                      {d}
                    </text>
                  ))}
                </g>
              );
            });
          return (
            <>
              {range(PLACES + 1).map((i) => (
                <line key={i} className="viz-grid" x1={right - i * cell} x2={right - i * cell} y1={6} y2={208} />
              ))}
              <line className="viz-axis" x1={right - PLACES * cell} x2={right} y1={121} y2={121} />
              <text x={right - PLACES * cell - 6} y={92} textAnchor="end" className="tk-digit">
                +
              </text>
              {row(x, 0, 1)}
              {row(y, 1, 2)}
              {row(blocks(sum, cut), 2, 3)}
            </>
          );
        }}
      </Canvas>
      <Readout>
        {good ? (
          cut === "single" ? (
            <T en="Every digit is its own token, so the tokens of the two numbers always line up. The price is more tokens for every number." ja="1桁が1つのトークンなので、上下のトークンが必ずそろいます。その代わり、どの数にも多くのトークンが必要です。" />
          ) : (
            <T en="The tokens line up. A model can add token by token and carry to the next one, as you do on paper." ja="トークンの位置がそろっています。そのため、モデルは筆算と同じように、トークンごとに足して次のトークンへ繰り上げられます。" />
          )
        ) : (
          <T
            en={`${partial.length} ${plural(partial.length, "token has", "tokens have")} no partner at the same place, such as "${partial[0]!.digits}". The model has to learn how the cuts shift for every pair of lengths.`}
            ja={`「${partial[0]!.digits}」など、${partial.length}個のトークンには、同じ桁にそろう相手がいません。モデルは、桁数の組み合わせごとに、区切りのずれ方を学ばなければなりません。`}
          />
        )}
      </Readout>
      <p className="nl-note">{t({ en: "A dashed red box marks a token that has digits above or below it but no partner.", ja: "赤い点線の枠は、上下に数字があるのに、同じ桁にそろう相手がいないトークンです。" })}</p>
    </div>
  );
}
