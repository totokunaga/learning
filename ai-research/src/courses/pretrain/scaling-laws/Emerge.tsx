import { useState } from "react";
import { T, useT, type Bi } from "../../../i18n";
import { Choice, Plot, Readout, Stats, plural, toneColor } from "../../../components/viz";
import { sci } from "../shared/format";
import "../shared/pretrain.css";
import { crossing, expected, measured, SIZES, type Metric } from "./emergence";

const LENGTH = { "1": { en: "1 token", ja: "1トークン" }, "3": { en: "3", ja: "3" }, "10": { en: "10", ja: "10" }, "30": { en: "30", ja: "30" } } as const;
const METRIC = { exact: { en: "Exact match", ja: "完全一致" }, tokens: { en: "Share of tokens right", ja: "正しいトークンの割合" } } as const;
const QUESTIONS = { "100": { en: "100 questions", ja: "100問" }, "10000": { en: "10,000", ja: "10,000問" } } as const;
const VIEW = { linear: { en: "Linear", ja: "線形" }, log: { en: "Log", ja: "対数" } } as const;
const FLOOR = 1e-4;

const passes = (n: number | null): Bi =>
  n === null ? { en: "not within 10¹²", ja: "10¹²までには超えない" } : n <= SIZES[0]! ? { en: "already at 10⁷", ja: "10⁷ですでに超えている" } : { en: `at ${sci(n)}`, ja: `${sci(n)}で` };

export function Emerge() {
  const t = useT();
  const [length, setLength] = useState<keyof typeof LENGTH>("10");
  const [metric, setMetric] = useState<Metric>("exact");
  const [questions, setQuestions] = useState<keyof typeof QUESTIONS>("100");
  const [view, setView] = useState<keyof typeof VIEW>("linear");
  const k = Number(length);
  const n = Number(questions);
  const dots = measured(metric, k, n);
  const log = view === "log";
  const zeros = dots.filter(([, s]) => s === 0).length;
  const half = crossing(metric, k, 0.5);
  const tenth = crossing(metric, k, 0.1);

  return (
    <div>
      <Choice label={{ en: "Answer length", ja: "答えの長さ" }} options={LENGTH} value={length} onChange={setLength} />
      <Choice label={{ en: "Score", ja: "採点" }} options={METRIC} value={metric} onChange={setMetric} />
      <Choice label={{ en: "Test size", ja: "テストの大きさ" }} options={QUESTIONS} value={questions} onChange={setQuestions} />
      <Choice label={{ en: "Score axis", ja: "得点の目盛り" }} options={VIEW} value={view} onChange={setView} />
      <Plot
        x={[1e7, 1e12]}
        y={log ? [FLOOR, 1] : [0, 1]}
        xScale="log"
        yScale={log ? "log" : "linear"}
        height={280}
        xLabel={{ en: "Parameters", ja: "パラメータ数" }}
        yLabel={{ en: "Score (made-up models)", ja: "得点（架空のモデル）" }}
        label={{ en: "Test score of eleven made-up models of growing size", ja: "大きさの違う11個の架空のモデルの、テストの得点" }}
        series={[{ id: "expected", name: { en: "expected score", ja: "期待される得点" }, tone: 1, y: (x: number) => Math.max(FLOOR / 2, expected(metric, x, k)) }]}
      >
        {(f) => (
          <g style={{ fill: toneColor(2), stroke: toneColor(2) }}>
            {dots.map(([x, s]) =>
              s === 0 && log ? (
                <path key={x} d={`M${f.x(x) - 6} ${f.bottom - 10}h12l-6 10z`} fill="none" strokeWidth={2} />
              ) : (
                <circle key={x} cx={f.x(x)} cy={f.y(Math.max(s, FLOOR))} r={5} />
              ),
            )}
          </g>
        )}
      </Plot>
      <div className="pre-key">
        <span>
          <i className="dot" style={{ background: toneColor(2), borderColor: toneColor(2) }} />
          {t({ en: `measured on ${n.toLocaleString("en")} questions`, ja: `${n.toLocaleString("en")}問で測った得点` })}
        </span>
        {log && (
          <span>
            <b style={{ color: toneColor(2) }}>▽</b>
            {t({ en: "scored 0, which a log axis cannot show", ja: "得点0（対数目盛りでは描けない）" })}
          </span>
        )}
      </div>
      <Stats
        items={[
          { name: { en: "Score passes 10%", ja: "得点が10%を超える" }, value: t(passes(tenth)) },
          { name: { en: "Score passes 50%", ja: "得点が50%を超える" }, value: t(passes(half)) },
          { name: { en: "Models that scored 0", ja: "得点0のモデル" }, value: `${zeros} / ${dots.length}` },
        ]}
      />
      <Readout>
        {k === 1 ? (
          <T
            en="With one-token answers, exact match and the share of tokens right are the same score, and it rises smoothly with size. Make the answers longer."
            ja="答えが1トークンなら、完全一致と正しいトークンの割合は同じ得点で、大きさとともになめらかに上がります。答えを長くしてみましょう。"
          />
        ) : metric === "tokens" ? (
          <T
            en="Scored token by token, the same models improve smoothly from the smallest to the largest. Nothing emerges. Only the scoring changed."
            ja="トークンごとに採点すると、同じモデルが、いちばん小さいものからいちばん大きいものまで、なめらかに伸びていきます。何も突然には現れません。変えたのは採点のしかただけです。"
          />
        ) : log ? (
          zeros > 0 ? (
            <T
              en={`On a log axis the exact-match score climbs smoothly. But ${zeros} small ${plural(zeros, "model")} got not one question right, so ${plural(zeros, "it reads", "they read")} as 0, which looks like no ability at all. A larger test would see ${plural(zeros, "its tiny score", "their tiny scores")}.`}
              ja={`対数目盛りにすると、完全一致の得点はなめらかに上がっていきます。ところが、小さなモデルのうち${zeros}個は1問も正解できなかったので得点が0になり、能力がまったくないように見えます。テストを大きくすれば、そのわずかな得点も見えます。`}
            />
          ) : (
            <T en="On a log axis, and with a test large enough to see small scores, the exact-match score climbs smoothly. The jump was in the axis." ja="対数目盛りにして、小さな得点も見えるほどテストを大きくすると、完全一致の得点はなめらかに上がっていきます。急な変化に見えたのは、目盛りのせいでした。" />
          )
        ) : (
          <T
            en={`Scored by exact match, the models look like they cannot do the task, and then suddenly can. The score goes from 10% to 50% within a factor of about ${tenth && half ? Math.max(1, Math.round(half / tenth)) : "–"} in size. Yet the chance of each token being right rises smoothly the whole way.`}
            ja={`完全一致で採点すると、モデルははじめ課題がまったくできず、あるとき突然できるようになったように見えます。得点が10%から50%になるまでに、大きさは約${tenth && half ? Math.max(1, Math.round(half / tenth)) : "–"}倍しか変わりません。それでも、トークン1つが正しい確率は、ずっとなめらかに上がっています。`}
          />
        )}
      </Readout>
    </div>
  );
}
