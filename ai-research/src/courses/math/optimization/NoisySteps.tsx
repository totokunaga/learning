import { useMemo, useState } from "react";
import { T, useT, type Bi } from "../../../i18n";
import { Choice, PlayerControls, Plot, Readout, Stats, plain, toneColor, usePlayer, type Point } from "../../../components/viz";
import { sampleGrid } from "../shared/contour";
import { ContourLayer, SquareMap } from "../shared/SquareMap";
import { BATCHES, BEST, EXAMPLES, lossOf, PASSES, train, type BatchSize } from "./noisy";
import "./Lesson.css";

const SIZES: Readonly<Record<`${BatchSize}`, Bi>> = {
  "1": { en: "1 example", ja: "1個" },
  "8": { en: "8 examples", ja: "8個" },
  "64": { en: "All 64", ja: "64個すべて" },
};
const A = [-1.4, 2.2] as const;
const B = [-0.5, 2.6] as const;
const GRID = sampleGrid((a, b) => lossOf([a, b]), A, B, 40);
const LEVELS = [0.14, 0.25, 0.45, 0.8, 1.3, 2, 3, 4.2, 5.6] as const;
const TOTAL = EXAMPLES.length * PASSES;
const two = (v: number) => plain(Number(v.toFixed(2)));

export function NoisySteps() {
  const t = useT();
  const [pick, setPick] = useState<`${BatchSize}`>("64");
  const [seed, setSeed] = useState(1);
  const size = Number(pick) as BatchSize;
  const moves = useMemo(() => train(size, seed), [size, seed]);
  /** One frame takes as long as reading its examples, so every batch size plays at the same reading speed. */
  const player = usePlayer(moves.length, 55 * size);
  const now = moves[player.i]!;
  const last = player.i === moves.length - 1;
  const inBatch = new Set(now.batch);
  const finals = useMemo(() => BATCHES.map((b) => train(b, seed).at(-1)!.loss), [seed]);
  const [seen, setSeen] = useState<ReadonlySet<BatchSize>>(new Set());
  if (last && !seen.has(size)) setSeen(new Set([...seen, size]));

  return (
    <div>
      <Choice
        label={{ en: "Examples per step", ja: "1ステップで使う例の数" }}
        options={SIZES}
        value={pick}
        onChange={(v) => {
          setPick(v);
          player.go(0);
        }}
      />
      <div className="mx-duo">
        <div>
          <div className="mx-panel-title">{t({ en: "The data and the model's line", ja: "データと、モデルの直線" })}</div>
          <Plot
            x={[-0.8, 2]}
            y={[-1.2, 3.6]}
            height={300}
            xLabel={{ en: "Input x", ja: "入力 x" }}
            yLabel={{ en: "Output y", ja: "出力 y" }}
            label={{ en: "64 examples and the line y = ax + b", ja: "64個の例と、直線 y = ax + b" }}
          >
            {(f) => (
              <>
                {EXAMPLES.map(([x, y], i) => (
                  <circle key={i} cx={f.x(x)} cy={f.y(y)} r={inBatch.has(i) ? 5.5 : 3} style={{ fill: inBatch.has(i) ? toneColor(2) : "var(--muted)" }} opacity={inBatch.has(i) ? 1 : 0.6} />
                ))}
                <path className="viz-line" clipPath={f.clip} style={{ stroke: toneColor(2), strokeWidth: 3 }} d={f.path((x) => now.line[0] * x + now.line[1])} />
              </>
            )}
          </Plot>
        </div>
        <div>
          <div className="mx-panel-title">{t({ en: "The loss for every a and b. The cross is the lowest point", ja: "aとbの組み合わせごとの損失（十字がいちばん低い場所）" })}</div>
          <SquareMap
            x={A}
            y={B}
            xLabel={{ en: "a, the slope of the line", ja: "a（直線の傾き）" }}
            yLabel={{ en: "b, the height at x = 0", ja: "b（x = 0 での高さ）" }}
            label={{ en: "Contour map of the loss with the path of the steps", ja: "損失の等高線と、歩いた経路" }}
          >
            {(f) => (
              <>
                <ContourLayer frame={f} grid={GRID} levels={LEVELS} />
                <path className="opt-goal" d={`M${f.x(BEST[0]) - 7} ${f.y(BEST[1])}h14M${f.x(BEST[0])} ${f.y(BEST[1]) - 7}v14`} />
                <g clipPath={f.clip}>
                  <path className="viz-line" style={{ stroke: toneColor(2), strokeWidth: 2 }} d={f.path(moves.slice(0, player.i + 1).map((m): Point => m.line))} />
                  {size > 1 && moves.slice(0, player.i + 1).map((m, i) => <circle key={i} cx={f.x(m.line[0])} cy={f.y(m.line[1])} r={3.5} style={{ fill: toneColor(2) }} />)}
                  <circle cx={f.x(now.line[0])} cy={f.y(now.line[1])} r={7} style={{ fill: toneColor(2), stroke: "var(--text)" }} strokeWidth={2} />
                </g>
              </>
            )}
          </SquareMap>
        </div>
      </div>
      <PlayerControls player={player} />
      <Stats
        items={[
          { name: { en: "Examples read", ja: "読んだ例の数" }, value: `${now.read} / ${TOTAL}` },
          { name: { en: "Steps taken", ja: "進んだステップ数" }, value: player.i },
          { name: { en: "Loss on all the data", ja: "全データでの損失" }, value: two(now.loss) },
        ]}
      />
      <div className="opt-final">
        <span>{t({ en: `Loss after reading ${TOTAL} examples:`, ja: `${TOTAL}個読んだ時点での損失：` })}</span>
        {BATCHES.map((b, i) => (
          <span key={b} className={b === size ? "on" : undefined}>
            {t(SIZES[`${b}`])} <b>{seen.has(b) ? two(finals[i]!) : "?"}</b>
          </span>
        ))}
        <button
          type="button"
          className="btn"
          onClick={() => {
            setSeed(seed + 1);
            setSeen(new Set());
            player.go(0);
          }}
        >
          <T en="Shuffle the data again" ja="データを並べ直す" />
        </button>
      </div>
      <Readout>
        {
          {
            1: (
              <T
                en="Each step looks at one example, so it often goes the wrong way. But it takes 128 steps in the time of 2 full ones, and the average direction is right. Near the bottom it keeps shaking and does not settle."
                ja="1ステップで1個の例しか見ないので、間違った向きに進むこともよくあります。しかし、全データを使う2ステップ分の時間で128ステップ進めるうえ、平均すれば正しい向きです。ただし、底の近くでは揺れ続け、なかなか落ち着きません。"
              />
            ),
            8: (
              <T
                en="8 examples give a much steadier direction than 1. It takes 16 steps for the same amount of reading. Sizes in between like this are the usual choice, because the chips used for training compute many examples at once."
                ja="8個の例を使うと、1個のときよりずっと安定した向きに進めます。読む量が同じなら、進めるのは16ステップです。学習に使うチップは多くの例を一度に計算できるので、実際には、このような中間の大きさがよく使われます。"
              />
            ),
            64: (
              <T
                en="Every step uses all the data, so the direction is exact. But each step costs 64 examples. After reading the data twice, it has moved only 2 times."
                ja="毎回すべてのデータを使うので、向きは正確です。しかし、1ステップごとに64個の例を読む必要があります。そのため、データを2回読み終えても、2ステップしか進めません。"
              />
            ),
          }[size]
        }
      </Readout>
    </div>
  );
}
