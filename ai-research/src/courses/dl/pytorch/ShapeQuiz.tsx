import { motion } from "motion/react";
import { useState } from "react";
import { range } from "../../../lib/math";
import { T, useT, type Bi } from "../../../i18n";
import { Canvas, Choice, Readout } from "../../../components/viz";
import { QUESTIONS, resultOf, show, type Question, type Shape } from "./shapes";

type Id = Question["id"];
const NUMBERS = Object.fromEntries(QUESTIONS.map((q, i) => [q.id, { en: `${i + 1}`, ja: `${i + 1}` }])) as Record<Id, Bi>;

const WHY: Readonly<Record<Id, Bi>> = {
  stretch: {
    en: "y has no first size, so PyTorch treats it as (1, 4). Then the 1 in x stretches to 4, and the 1 in y stretches to 3.",
    ja: "yには先頭の大きさがないので、PyTorchは (1, 4) とみなします。そのうえで、xの1が4に、yの1が3に引き伸ばされます。",
  },
  clash: {
    en: "Shapes line up from the right, so 3 meets 5. They differ and neither is 1. The two 5s never meet.",
    ja: "形は右端をそろえて比べるので、3と5が向かい合います。違う数で、どちらも1ではないため、エラーになります。2つの5どうしは出会いません。",
  },
  fixed: {
    en: "With shape (5, 1), the 5s meet and the 1 stretches to 3. Each row of x gets its own number from y.",
    ja: "形を (5, 1) にすると、5どうしが向かい合い、1は3に引き伸ばされます。xの行ごとに、yの数が1つずつ足されます。",
  },
  batched: {
    en: "The last two sizes are matrices, and the inner 3s match, so (2, 3) times (3, 4) gives (2, 4). The 8 in front means that this happens 8 times.",
    ja: "最後の2つの大きさが行列を表します。内側の3どうしが一致するので、(2, 3) と (3, 4) の積は (2, 4) です。先頭の8は、これを8組まとめて行うという意味です。",
  },
  inner: {
    en: "The columns of x must equal the rows of w, but 3 is not 2. Turning w on its side with w.T gives (3, 2), and then it works.",
    ja: "xの列の数とwの行の数は同じでなければなりませんが、3と2で違います。w.Tで転置して (3, 2) にすれば計算できます。",
  },
  sum: {
    en: "The dimension that you name is the one that disappears. Adding along dim 0 goes down the 2 rows and leaves one total for each of the 3 columns.",
    ja: "消えるのは、指定した次元です。dim=0に沿って足すと、2つの行を縦に合計し、3つの列それぞれに合計が1つずつ残ります。",
  },
  trap: {
    en: "There is no error. All 32 answers are compared with all 32 targets, which gives 1,024 differences where you wanted 32. This bug is in the last stage of this page.",
    ja: "エラーにはなりません。32個の答えが32個の正解すべてと比べられ、32個でよいはずの差が1,024個もできます。このバグは、このページの最後のデモにも出てきます。",
  },
};

const ROW = 50;
const GAP = 8;

/** Three rows of sizes. After the answer, the rows slide to the right edge and show how each size is found. */
function Sizes({ q, open }: { q: Question; open: boolean }) {
  const out = resultOf(q);
  const rows = q.op === "sum" ? [q.a] : [q.a, q.b];
  const n = Math.max(q.a.length, q.b.length);
  return (
    <Canvas
      height={ROW * (rows.length + 1) + 4}
      maxWidth={440}
      label={{ en: "The sizes of each tensor, one box per dimension", ja: "それぞれのテンソルの大きさ。箱1つが1つの次元" }}
    >
      {({ w }) => {
        const left = 66;
        const cell = Math.max(GAP, Math.min(92, (w - left) / n));
        const x = (col: number) => left + col * cell;
        const box = cell - GAP;
        const mid = (col: number) => x(col) + box / 2;
        return (
          <>
            {rows.map((shape, r) => {
              const shift = open ? n - shape.length : 0;
              return (
                <g key={r}>
                  <text x={0} y={r * ROW + 25} style={{ fill: "var(--text)" }} fontSize={14}>
                    {q.names[r]}
                  </text>
                  {open &&
                    range(n - shape.length).map((c) => (
                      <g key={c}>
                        <rect x={x(c)} y={r * ROW + 3} width={box} height={34} rx={7} fill="none" style={{ stroke: "var(--muted)" }} strokeDasharray="4 4" />
                        <text x={mid(c)} y={r * ROW + 25} textAnchor="middle" fontSize={14} style={{ fill: "var(--muted)" }}>
                          {q.op === "add" && out ? `1 → ${out[c]}` : "1"}
                        </text>
                      </g>
                    ))}
                  <motion.g key={q.id} initial={false} animate={{ x: shift * cell }} transition={{ duration: 0.5 }}>
                    {shape.map((size, i) => {
                      const col = i + shift;
                      const other = r === 0 ? q.b[i + shift - (n - q.b.length)] : q.a[i + shift - (n - q.a.length)];
                      const clash = open && q.op === "add" && other !== undefined && other !== size && other !== 1 && size !== 1;
                      const inner = open && q.op === "matmul" && i === shape.length - (r === 0 ? 1 : 2);
                      const gone = open && q.op === "sum" && i === 0;
                      const grown = open && q.op === "add" && size === 1 && out && out[col]! > 1;
                      return (
                        <g key={i} opacity={gone ? 0.55 : 1}>
                          <rect
                            x={x(i)}
                            y={r * ROW + 3}
                            width={box}
                            height={34}
                            rx={7}
                            strokeWidth={clash || inner || grown ? 2.5 : 1}
                            style={{ fill: "var(--panel-2)", stroke: clash || (inner && !out) ? "var(--bad)" : inner || grown ? "var(--accent)" : "var(--line)" }}
                          />
                          <text x={mid(i)} y={r * ROW + 26} textAnchor="middle" fontSize={16} fontWeight={700} style={{ fill: "var(--text)" }}>
                            {grown ? `1 → ${out[col]}` : size}
                          </text>
                          {gone && <line x1={x(i) + 6} x2={x(i) + box - 6} y1={r * ROW + 34} y2={r * ROW + 6} style={{ stroke: "var(--text)" }} strokeWidth={2} />}
                        </g>
                      );
                    })}
                  </motion.g>
                </g>
              );
            })}
            {open && q.op === "matmul" && (
              <line
                x1={mid(n - 1)}
                y1={38}
                x2={mid(n - 2)}
                y2={ROW + 2}
                strokeWidth={2.5}
                style={{ stroke: out ? "var(--accent)" : "var(--bad)" }}
                strokeDasharray={out ? undefined : "4 4"}
              />
            )}
            <line x1={0} x2={left + n * cell - GAP} y1={rows.length * ROW - 4} y2={rows.length * ROW - 4} className="viz-axis" />
            <text x={0} y={rows.length * ROW + 27} style={{ fill: "var(--text)" }} fontSize={14}>
              <T en="result" ja="結果" />
            </text>
            {open && out ? (
              out.map((size, i) => (
                <g key={i}>
                  <rect
                    x={x(i + n - out.length)}
                    y={rows.length * ROW + 5}
                    width={box}
                    height={34}
                    rx={7}
                    style={{ fill: "color-mix(in srgb, var(--accent) 22%, var(--panel))", stroke: "var(--accent)" }}
                  />
                  <text x={mid(i + n - out.length)} y={rows.length * ROW + 28} textAnchor="middle" fontSize={16} fontWeight={700} style={{ fill: "var(--text)" }}>
                    {size}
                  </text>
                </g>
              ))
            ) : (
              <text x={left} y={rows.length * ROW + 28} fontSize={16} fontWeight={700} style={{ fill: "var(--text)" }}>
                {open ? <T en="✗ RuntimeError" ja="✗ RuntimeError（エラー）" /> : "?"}
              </text>
            )}
          </>
        );
      }}
    </Canvas>
  );
}

/** The numbers themselves, with the copies that broadcasting pretends to make drawn as dashed cells. */
function Stretch({ a, b }: { a: Shape; b: Shape }) {
  const [rows, cols] = resultOf({ op: "add", a, b }) as [number, number];
  const at = (s: Shape, r: number, c: number, value: (r: number, c: number) => number) => {
    const real = s.length === 1 ? [0, c % s[0]!] : [Math.min(r, s[0]! - 1), Math.min(c, s[1]! - 1)];
    return { value: value(real[0]!, real[1]!), ghost: real[1] !== c || (s.length === 1 ? r > 0 : real[0] !== r) };
  };
  const x = (r: number, c: number) => at(a, r, c, (i, j) => (i + 1) * 10 + (a[1] === 1 ? 0 : j));
  const y = (r: number, c: number) => at(b, r, c, (i, j) => (b.length === 1 ? j + 1 : i + 1));
  const both = (r: number, c: number) => ({ value: x(r, c).value + y(r, c).value, ghost: false });
  return (
    <div className="pt-stretch" aria-hidden>
      {[x, y, both].map((get, k) => (
        <div key={k}>
          <span className="pt-sign">{["", "+", "="][k]}</span>
          <div className="pt-cells" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
            {range(rows * cols).map((i) => {
              const cell = get(Math.floor(i / cols), i % cols);
              return (
                <span key={i} className={cell.ghost ? "ghost" : k === 2 ? "sum" : ""}>
                  {cell.value}
                </span>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

const same = (a: Shape | null, b: Shape | null) => JSON.stringify(a) === JSON.stringify(b);

export function ShapeQuiz() {
  const t = useT();
  const [id, setId] = useState<Id>("stretch");
  const [picks, setPicks] = useState<Partial<Record<Id, number>>>({});
  const at = QUESTIONS.findIndex((q) => q.id === id);
  const q = QUESTIONS[at]!;
  const pick = picks[id];
  const open = pick !== undefined;
  const right = resultOf(q);
  const score = QUESTIONS.filter((k) => picks[k.id] !== undefined && same(k.choices[picks[k.id]!]!, resultOf(k))).length;
  const count = Object.keys(picks).length;

  return (
    <div>
      <Choice label={{ en: "Question", ja: "問題" }} options={NUMBERS} value={id} onChange={setId} />
      <pre className="pt-code">
        <code>{`# ${q.names[0]}.shape is ${show(q.a)}${q.op === "sum" ? "" : `, ${q.names[1]}.shape is ${show(q.b)}`}\n${q.code}`}</code>
      </pre>
      <div className="dl-two">
        <Sizes q={q} open={open} />
        <div>
          <p className="dl-cap">
            <T en="What comes out?" ja="どんな形になりますか？" />
          </p>
          <div className="controls">
            {q.choices.map((c, i) => {
              const mark = !open ? "" : same(c, right) ? "✓ " : pick === i ? "✗ " : "";
              return (
                <button
                  key={i}
                  type="button"
                  className={open && same(c, right) ? "btn primary" : "btn"}
                  aria-pressed={pick === i}
                  disabled={open}
                  onClick={() => setPicks({ ...picks, [id]: i })}
                >
                  {mark}
                  {c ? show(c) : <T en="An error" ja="エラー" />}
                </button>
              );
            })}
          </div>
          {open && right?.length === 2 && q.op === "add" && Math.max(...right) <= 5 && <Stretch a={q.a} b={q.b} />}
        </div>
      </div>
      <Readout>
        {open ? (
          <>
            <b>{same(q.choices[pick]!, right) ? <T en="Right. " ja="正解です。" /> : <T en="Not quite. " ja="惜しいです。" />}</b>
            {t(WHY[id])}
          </>
        ) : (
          <T en="Line up the shapes in your head from the right, then pick an answer." ja="頭の中で形を右端からそろえてから、答えを選びましょう。" />
        )}
      </Readout>
      <div className="controls">
        <button type="button" className="btn primary" disabled={!open || at === QUESTIONS.length - 1} onClick={() => setId(QUESTIONS[at + 1]!.id)}>
          <T en="Next question" ja="次の問題" />
        </button>
        <button type="button" className="btn" disabled={count === 0} onClick={() => (setPicks({}), setId("stretch"))}>
          <T en="Start over" ja="最初から" />
        </button>
        <span className="viz-player-count">
          <T en={`${score} of ${QUESTIONS.length} right`} ja={`${QUESTIONS.length}問中${score}問正解`} />
        </span>
      </div>
    </div>
  );
}
