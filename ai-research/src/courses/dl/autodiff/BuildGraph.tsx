import { useState } from "react";
import { motion } from "motion/react";
import { T, useT, type Bi } from "../../../i18n";
import { Canvas, Choice, Legend, PlayerControls, Readout, Slider, toneColor, usePlayer } from "../../../components/viz";
import { GradientTag, factor, num } from "../shared/GradientTag";
import { FUNCTIONS, forwardMode, parse, record, reverseMode, variables, type Moment, type Op, type ParseError, type Tape } from "./engine";
import { layout } from "./layout";

const PRESETS = ["tanh(a * b + c)", "(a - b)^2", "a * b + a", "exp(a) / (b + c)"] as const;
const MAX_STEPS = 13;
const SIGN: Partial<Record<Op, string>> = { "*": "×", "/": "÷", "-": "−", neg: "−" };
const symbol = (op: Op) => SIGN[op] ?? op;
const R = 20;

const ERRORS: Readonly<Record<ParseError["kind"] | "long", (text: string) => Bi>> = {
  empty: () => ({ en: "Type an expression, such as a * b + c.", ja: "a * b + c のような式を入力してください。" }),
  end: () => ({ en: "The expression stops too early. Is a bracket or a number missing?", ja: "式が途中で終わっています。かっこや数が抜けていませんか？" }),
  unexpected: (x) => ({ en: `"${x}" does not fit there.`, ja: `「${x}」は、その場所には書けません。` }),
  unknown: (x) => ({
    en: `"${x}" is not known here. Use a, b, c, numbers, and ${FUNCTIONS.join(", ")}.`,
    ja: `「${x}」は使えません。a、b、c、数、${FUNCTIONS.join("、")} が使えます。`,
  }),
  long: () => ({ en: `That makes more than ${MAX_STEPS} boxes. Try a shorter expression.`, ja: `部品が${MAX_STEPS}個を超えます。もう少し短い式にしてください。` }),
};

/** How a step is called in a sentence. */
const nameOf = (tape: Tape, i: number): Bi => {
  const s = tape[i]!;
  if (s.op === "var") return { en: s.name, ja: s.name };
  if (s.op === "const") return { en: num(s.value), ja: num(s.value) };
  return { en: `the ${symbol(s.op)} step`, ja: `「${symbol(s.op)}」` };
};
const calculation = (tape: Tape, i: number): string => {
  const s = tape[i]!;
  const [a, b] = s.inputs.map((x) => tape[x.from]!.value);
  if (b === undefined) return s.op === "neg" ? `−${factor(a!)}` : `${s.op}(${num(a!)})`;
  return `${num(a!)} ${symbol(s.op)} ${factor(b)}`;
};

function story(tape: Tape, m: Moment, mode: string, done: boolean): Bi {
  const last = tape.length - 1;
  if (m.at < 0)
    return m.phase === "both"
      ? {
          en: `Each input starts with a value and a slope. The slope is 1 for ${mode}, because that is the one we ask about, and 0 for the others.`,
          ja: `どの入力も、値と傾きを持って出発します。傾きは、いま調べたい${mode}だけが1で、ほかは0です。`,
        }
      : { en: "The expression is now a graph. Only the inputs have values so far.", ja: "式がグラフになりました。いま値がわかっているのは入力だけです。" };
  const s = tape[m.at]!;
  const me = nameOf(tape, m.at);
  const work = `${calculation(tape, m.at)} = ${num(s.value)}`;
  if (m.phase === "value")
    return m.at === last
      ? { en: `${work}. That is the output. Next, the trip back starts here with gradient 1.`, ja: `${work} で、これが出力です。次は、ここから勾配1で後ろへ戻ります。` }
      : { en: `Compute ${work}, and remember it for the way back.`, ja: `${work} を計算し、戻るときのために保持しておきます。` };
  if (m.phase === "both") {
    const sum = s.inputs.map((x) => `${num(m.slopes[x.from]!)} × ${factor(x.slope)}`).join(" + ");
    const slope = `${sum} = ${num(m.slopes[m.at]!)}`;
    return done
      ? {
          en: `The output changes ${num(m.slopes[m.at]!)} times as fast as ${mode}. This whole trip gave the slope for ${mode} only. For the other inputs, you have to go again.`,
          ja: `${mode}が変わると、出力はその${num(m.slopes[m.at]!)}倍の速さで変わります。ただし、この1回でわかったのは${mode}についての傾きだけです。ほかの入力については、もう一度やり直す必要があります。`,
        }
      : { en: `The value is ${work}. The slope comes along: ${slope}.`, ja: `値は ${work} です。同時に傾きも求めると、${slope} になります。` };
  }
  const g = m.slopes[m.at]!;
  const sent = s.inputs
    .filter((x) => tape[x.from]!.op !== "const")
    .map((x) => ({ to: nameOf(tape, x.from), sum: `${num(g)} × ${factor(x.slope)} = ${num(g * x.slope)}` }));
  if (done)
    return {
      en: `Done. One trip back gave the gradient for every input: ${variables(tape)
        .map((v) => `${v} gets ${num(m.slopes[tape.findIndex((t) => t.name === v)] ?? 0)}`)
        .join(", ")}.`,
      ja: `終わりです。1回戻るだけで、すべての入力の勾配がわかりました。${variables(tape)
        .map((v) => `${v}は${num(m.slopes[tape.findIndex((t) => t.name === v)] ?? 0)}`)
        .join("、")}です。`,
    };
  return {
    en: `Gradient ${num(g)} arrived at ${me.en}. Multiply it by each local slope and pass it back: ${sent.map((x) => `${x.sum} to ${x.to.en}`).join(", and ")}.`,
    ja: `${me.ja}に勾配${num(g)}が届きました。それぞれの局所的な傾きを掛けて、手前に渡します。${sent.map((x) => `${x.to.ja}へは ${x.sum}`).join("、")} です。`,
  };
}

function Graph({ tape, m }: { tape: Tape; m: Moment }) {
  const { spots, columns, widest } = layout(tape);
  return (
    <Canvas
      height={(w) => (w < 480 ? columns * 88 + 20 : Math.max(200, widest * 104))}
      maxWidth={760}
      label={{ en: "The computation graph of the expression", ja: "式の計算グラフ" }}
    >
      {({ w, h, narrow }) => {
        const at = (i: number): readonly [number, number] => {
          const { along, across } = spots[i]!;
          const k = columns === 1 ? 0.5 : along / (columns - 1);
          return narrow ? [across * w - 22, 34 + along * 88] : [34 + k * (w - 90), across * h - 16];
        };
        const active = m.at >= 0 ? tape[m.at]!.inputs : [];
        return (
          <>
            {tape.flatMap((s, i) =>
              s.inputs.map((x, slot) => {
                const [[x1, y1], [x2, y2]] = [at(x.from), at(i)];
                const on = i === m.at && active.includes(x);
                const back = m.phase === "gradient";
                /** Two uses of the same input would draw one line over the other, so they bend apart. */
                const twin = s.inputs.length === 2 && s.inputs[0]!.from === s.inputs[1]!.from ? (slot ? 16 : -16) : 0;
                const [mx, my] = [(x1 + x2) / 2 + (narrow ? twin : 0), (y1 + y2) / 2 + (narrow ? 0 : twin)];
                return (
                  <g key={`${i}-${slot}`}>
                    <path
                      d={`M${x1} ${y1}Q${mx} ${my} ${x2} ${y2}`}
                      fill="none"
                      style={{ stroke: on ? toneColor(back ? 2 : 1) : "var(--muted)" }}
                      strokeWidth={on ? 4 : 1.5}
                      strokeDasharray={on && back ? "7 4" : undefined}
                    />
                    {on && (
                      <g key={`${m.phase}${m.at}`} style={{ fill: toneColor(back ? 2 : 1), stroke: "var(--text)" }}>
                        <motion.circle
                          r={6}
                          initial={{ cx: back ? x2 : x1, cy: back ? y2 : y1, opacity: 1 }}
                          animate={{ cx: back ? x1 : x2, cy: back ? y1 : y2, opacity: 0 }}
                          transition={{ duration: 0.8, opacity: { delay: 0.7, duration: 0.1 } }}
                        />
                      </g>
                    )}
                  </g>
                );
              }),
            )}
            {tape.map((s, i) => {
              const [x, y] = at(i);
              const slope = m.slopes[i];
              const [tx, ty] = narrow ? [x + R + 25, y - 4] : [x, y + R + 17];
              return (
                <g key={i}>
                  <circle
                    cx={x}
                    cy={y}
                    r={R}
                    style={{ fill: s.op === "var" ? "var(--panel)" : "var(--panel-2)", stroke: i === m.at ? "var(--accent)" : "var(--muted)" }}
                    strokeWidth={i === m.at ? 3.5 : 1.5}
                  />
                  <text x={x} y={y + 5} textAnchor="middle" fontWeight={700} fontStyle={s.op === "var" ? "italic" : undefined}>
                    {s.op === "var" ? s.name : s.op === "const" ? num(s.value) : symbol(s.op)}
                  </text>
                  {m.values[i] && s.op !== "const" && (
                    <text x={tx} y={ty} textAnchor="middle">
                      {num(s.value)}
                    </text>
                  )}
                  {slope !== null && slope !== undefined && s.op !== "const" && <GradientTag x={tx} y={ty + 16} v={slope} />}
                </g>
              );
            })}
          </>
        );
      }}
    </Canvas>
  );
}

export function BuildGraph() {
  const t = useT();
  const [text, setText] = useState<string>(PRESETS[0]);
  const [good, setGood] = useState<string>(PRESETS[0]);
  const [at, setAt] = useState({ a: 2, b: -1, c: 3 });
  const [mode, setMode] = useState("reverse");

  const typed = parse(text);
  const tapeOf = (s: string) => {
    const p = parse(s);
    return p.ok ? record(p.expr, at) : null;
  };
  const tape = tapeOf(good)!;
  const names = variables(tape);
  const moments = mode === "reverse" ? reverseMode(tape) : forwardMode(tape, mode);
  const player = usePlayer(moments.length, 1700);
  const m = moments[player.i]!;
  const tooLong = typed.ok && record(typed.expr, at).length > MAX_STEPS;
  const problem = !typed.ok ? ERRORS[typed.error.kind](typed.error.text) : tooLong ? ERRORS.long("") : null;

  const write = (s: string) => {
    setText(s);
    const next = tapeOf(s);
    if (!next || next.length > MAX_STEPS) return;
    setGood(s);
    if (mode !== "reverse" && !variables(next).includes(mode)) setMode("reverse");
    player.go(0);
  };
  const modes: Record<string, Bi> = { reverse: { en: "Reverse mode", ja: "リバースモード" } };
  for (const v of names) modes[v] = { en: `Forward mode, from ${v}`, ja: `フォワードモード（${v}から）` };
  const broken = tape.some((s) => !Number.isFinite(s.value));

  return (
    <div>
      <div className="ad-presets">
        {PRESETS.map((s) => (
          <button key={s} type="button" className={s === good ? "viz-pill on" : "viz-pill"} onClick={() => write(s)}>
            <code>{s.replace(/\*/g, "×").replace(/ \/ /g, " ÷ ")}</code>
          </button>
        ))}
      </div>
      <label className="ad-field">
        <T en="Or write your own" ja="自分で書く" />
        <input type="text" value={text} spellCheck={false} autoCapitalize="off" aria-invalid={problem !== null} onChange={(e) => write(e.target.value)} />
      </label>
      <Choice label={{ en: "Direction", ja: "向き" }} options={modes} value={mode} onChange={(v) => (setMode(v), player.go(0))} />
      <Graph tape={tape} m={m} />
      <Legend
        items={[
          { tone: 1, name: { en: "Values", ja: "値" } },
          mode === "reverse"
            ? { tone: 2, dashed: true, name: { en: "Gradient of the output", ja: "出力の勾配" } }
            : { tone: 2, name: { en: `Slope with respect to ${mode}`, ja: `${mode}についての傾き` } },
        ]}
      />
      <Readout>
        {problem ? (
          t(problem)
        ) : broken ? (
          <T
            en="This has no value here, such as a division by 0 or the log of a negative number. Move a slider."
            ja="0で割る、マイナスの数のlogを取るなど、ここでは値が出ない計算が含まれています。スライダーを動かしてください。"
          />
        ) : (
          t(story(tape, m, mode, player.i === moments.length - 1))
        )}
      </Readout>
      <PlayerControls player={player} />
      <div className="controls">
        {(["a", "b", "c"] as const)
          .filter((v) => names.includes(v))
          .map((v) => (
            <Slider key={v} label={{ en: v, ja: v }} min={-3} max={3} step={0.5} value={at[v]} onChange={(x) => setAt({ ...at, [v]: x })} />
          ))}
      </div>
    </div>
  );
}
