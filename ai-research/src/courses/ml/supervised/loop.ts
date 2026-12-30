import type { CodeStep, Point } from "../../../components/viz";
import { gradient, loss, predict, step, type Line } from "./line";

export const PROGRAM = {
  code: `
data = [(2, 53), (3, 69), (5, 81)]
w, b = 0.0, 0.0
rate = 0.05

for step in range(2000):
    dw, db, loss = 0.0, 0.0, 0.0
    for x, y in data:
        error = w * x + b - y
        loss += error**2 / len(data)
        dw += 2 * error * x / len(data)
        db += 2 * error / len(data)
    w -= rate * dw
    b -= rate * db

print(round(w, 2), round(b, 2), round(loss, 2))
`,
} as const;

/** The same numbers as in the code. They are three of the eruptions, rounded. */
const DATA: readonly Point[] = [[2, 53], [3, 69], [5, 81]];
const RATE = 0.05;

export function runLoop(steps: number): { line: Line; loss: number } {
  let line: Line = { w: 0, b: 0 };
  let last = loss(line, DATA);
  for (let s = 0; s < steps; s++) {
    last = loss(line, DATA);
    line = step(line, DATA, RATE);
  }
  return { line, loss: last };
}

const n = (v: number, digits = 1) => v.toFixed(digits).replace("-", "−");
const zero: Line = { w: 0, b: 0 };
const first = { errors: DATA.map(([x, y]) => predict(zero, x) - y), loss: loss(zero, DATA), ...gradient(zero, DATA) };
const [one, two, end] = [runLoop(1), runLoop(2), runLoop(2000)];

export const STEPS: readonly CodeStep[] = [
  {
    lines: [1, 1],
    note: { en: "Three examples. In each pair, the feature comes first and the label second.", ja: "例は3つです。それぞれの組は、特徴量、ラベルの順に並んでいます。" },
  },
  {
    lines: [2, 3],
    note: { en: "The two parameters start at 0, so the first model predicts a wait of 0 minutes for everything.", ja: "2つのパラメータは0から始まります。そのため、最初のモデルは、何に対しても「0分待つ」と予測します。" },
  },
  {
    lines: [7, 9],
    note: {
      en: `Predict and measure. The three errors are ${first.errors.map((e) => n(e, 0)).join(", ")}, and the loss is ${n(first.loss)}. Every prediction is too low.`,
      ja: `予測して、間違いの大きさを測ります。3つの誤差は ${first.errors.map((e) => n(e, 0)).join("、")} で、損失は ${n(first.loss)} です。予測はどれも小さすぎます。`,
    },
  },
  {
    lines: [10, 11],
    note: {
      en: `Find the slope of the loss in each direction. dw is ${n(first.dw)} and db is ${n(first.db)}. Both are negative, so raising w and b lowers the loss.`,
      ja: `損失の傾きを、それぞれの方向について求めます。dwは ${n(first.dw)}、dbは ${n(first.db)} です。どちらもマイナスなので、wとbを増やせば損失が下がります。`,
    },
  },
  {
    lines: [12, 13],
    note: {
      en: `Step against the gradient. Now w is ${n(one.line.w)} and b is ${n(one.line.b)}. The next time around, the loss is ${n(two.loss)} instead of ${n(first.loss)}.`,
      ja: `勾配と反対の向きへ1ステップ進めます。wは ${n(one.line.w)}、bは ${n(one.line.b)} になりました。次の周では、損失が ${n(first.loss)} から ${n(two.loss)} に下がります。`,
    },
  },
  {
    lines: [5, 6],
    note: { en: "Go back to the top and do it all again, 2,000 times. This is the whole training loop.", ja: "先頭に戻り、同じことを2,000回繰り返します。学習ループは、これですべてです。" },
  },
  {
    lines: [15, 15],
    note: {
      en: `It prints ${n(end.line.w, 2)} ${n(end.line.b, 2)} ${n(end.loss, 2)}. The rule it found is: wait = ${n(end.line.w, 2)} × length + ${n(end.line.b, 2)}.`,
      ja: `${n(end.line.w, 2)} ${n(end.line.b, 2)} ${n(end.loss, 2)} と表示されます。見つかった規則は「待ち時間 = ${n(end.line.w, 2)} × 噴出の長さ + ${n(end.line.b, 2)}」です。`,
    },
  },
];
