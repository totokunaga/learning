import { useState } from "react";
import { T, type Bi } from "../../../i18n";
import { Choice, Plot, Readout, toneColor, useTicker } from "../../../components/viz";
import { EVERY, GRID, HELD_OUT, STEPS, run, type Bug, type Frame } from "./bugs";

const NAMES: Readonly<Record<Bug, Bi>> = {
  none: { en: "None", ja: "なし" },
  zeroGrad: { en: "Gradients never cleared", ja: "勾配を消さない" },
  shape: { en: "Shapes do not match", ja: "形が合っていない" },
  rate: { en: "Learning rate too high", ja: "学習率が高すぎる" },
  evalMode: { en: "Still in train mode", ja: "学習モードのまま" },
};

/** The program. A line with a `bug` changes to `broken`, or goes away when there is no `broken`. */
const PROGRAM: readonly { code: string; bug?: Bug; broken?: { code: string } }[] = [
  { code: "y = y.unsqueeze(1)  # (N,) to (N, 1)", bug: "shape" },
  { code: "optimizer = SGD(model.parameters(), lr=0.05)", bug: "rate", broken: { code: "optimizer = SGD(model.parameters(), lr=1.0)" } },
  { code: "for xb, yb in batches:" },
  { code: "    optimizer.zero_grad()", bug: "zeroGrad" },
  { code: "    loss = loss_fn(model(xb), yb)" },
  { code: "    loss.backward()" },
  { code: "    optimizer.step()" },
  { code: "model.eval()", bug: "evalMode" },
  { code: "print(loss_fn(model(x_val), y_val))" },
];

function Program({ bug }: { bug: Bug }) {
  const lines = PROGRAM.flatMap((l) =>
    l.bug !== bug ? [{ sign: " ", code: l.code }] : [{ sign: "-", code: l.code }, ...(l.broken ? [{ sign: "+", code: l.broken.code }] : [])],
  );
  return (
    <pre className="pt-code" tabIndex={0}>
      {lines.map((l) => (
        <span key={l.sign + l.code} className={l.sign === "-" ? "cut" : l.sign === "+" ? "add" : undefined}>
          {l.sign} <code>{l.code}</code>
        </span>
      ))}
    </pre>
  );
}

/** Off the top of the chart still draws as a line that leaves it. */
const TOP = 1e6;
const line = (frames: readonly Frame[]) => frames.filter((f) => Number.isFinite(f.printed)).map((f) => [f.step, Math.min(TOP, f.printed)] as const);
const number = (v: number) => (Number.isNaN(v) ? "nan" : v < 1000 ? v.toFixed(2) : v.toExponential(1));

const RIGHT = run("none");

function Verdict({ bug, frame }: { bug: Bug; frame: Frame }) {
  const last = number(frame.printed);
  switch (bug) {
    case "none":
      return (
        <T
          en={`The program is correct. The printed loss falls to ${last}, and the curve follows the points. Some of the wobble comes from dropout and from small batches.`}
          ja={`正しいプログラムです。表示される損失は${last}まで下がり、曲線は点に沿っています。損失が少し揺れるのは、ドロップアウトと小さなバッチのためです。`}
        />
      );
    case "zeroGrad":
      return (
        <T
          en={`The loss climbs to ${last}. Every step uses the sum of all gradients since the start, so the model keeps speeding up, shoots past the answer, and never comes back.`}
          ja={`損失は${last}まで膨れ上がりました。どのステップでも、最初からの勾配をすべて足したものを使ってしまいます。そのため、モデルは勢いを増し続けて答えを通り過ぎ、戻ってきません。`}
        />
      );
    case "shape":
      return (
        <T
          en={`The loss stops near ${last}, and the curve is almost flat. Every answer was compared with every target, so the best the model can do is say the average target for every x. PyTorch shows a warning here, but it does not stop.`}
          ja={`損失は${last}あたりで止まり、曲線はほぼ平らです。どの答えもすべての正解と比べられたので、どのxに対しても正解の平均を答えるのが最善になってしまったのです。PyTorchは警告を出しますが、止まってはくれません。`}
        />
      );
    case "rate":
      return (
        <T
          en="Each step jumped over the valley and landed higher up. Soon the numbers were too large for float32, so the loss became nan, which means not a number. It never recovers."
          ja="1ステップごとに谷を飛び越え、前より高い所に着地しました。すぐに数がfloat32に収まらなくなり、損失は「数ではない」という意味のnanになりました。こうなると、もう元には戻りません。"
        />
      );
    case "evalMode":
      return (
        <T
          en={`Training went well, and the weights are the same as in the correct program. But dropout is still removing random neurons during the test, so the curve is jagged and the loss is ${last}. In eval mode it would be ${number(RIGHT.at(-1)!.printed)}.`}
          ja={`学習はうまくいっていて、重みは正しいプログラムと同じです。しかし、テスト中もドロップアウトがニューロンをランダムに消しているので、曲線がぎざぎざになり、損失は${last}です。評価モードなら${number(RIGHT.at(-1)!.printed)}になります。`}
        />
      );
  }
}

export function BugLab() {
  const [bug, setBug] = useState<Bug>("none");
  const [frames, setFrames] = useState(RIGHT);
  const [at, setAt] = useState(0);
  const [on, setOn] = useState(false);
  const last = frames.length - 1;
  const done = at === last;
  useTicker(on && !done, 60, () => setAt(at + 1));
  const frame = frames[at]!;
  const start = (b: Bug) => {
    setBug(b);
    setFrames(run(b));
    setAt(0);
    setOn(true);
  };
  const current = {
    id: "now",
    tone: 2,
    name: bug === "none" ? { en: "This program", ja: "このプログラム" } : { en: "With the bug", ja: "バグあり" },
    y: line(frames.slice(0, at + 1)),
  } as const;
  const correct = { id: "right", tone: 1, dashed: true, name: { en: "The correct program", ja: "正しいプログラム" }, y: line(RIGHT) } as const;

  return (
    <div>
      <Choice label={{ en: "Bug", ja: "バグ" }} options={NAMES} value={bug} onChange={start} />
      <Program bug={bug} />
      <div className="dl-two top">
        <Plot
          x={[0, STEPS]}
          y={[0.01, 100]}
          yScale="log"
          height={250}
          xLabel={{ en: "Training steps", ja: "学習のステップ数" }}
          yLabel={{ en: "Loss that the program prints", ja: "プログラムが表示する損失" }}
          label={{ en: "The loss during training, next to the correct program", ja: "学習中の損失と、正しいプログラムの損失" }}
          series={bug === "none" ? [current] : [correct, current]}
        />
        <Plot
          x={[-3.1, 3.1]}
          y={[-2, 2]}
          height={250}
          xLabel={{ en: "x", ja: "x" }}
          yLabel={{ en: "What the model answers", ja: "モデルの答え" }}
          label={{ en: "Held-out points and the model's curve", ja: "学習に使っていない点と、モデルの曲線" }}
        >
          {(f) => (
            <g clipPath={f.clip}>
              {HELD_OUT.map(([x, y]) => (
                <circle key={x} cx={f.x(x)} cy={f.y(y)} r={3} fill="none" style={{ stroke: "var(--muted)" }} strokeWidth={1.5} />
              ))}
              {!frame.answers.every(Number.isFinite) && (
                <text x={f.x(0)} y={f.y(1.5)} textAnchor="middle" fontSize={22} fontWeight={700} style={{ fill: "var(--text)" }}>
                  {number(frame.printed)}
                </text>
              )}
              {frame.answers.every(Number.isFinite) && (
                <path
                  d={f.path(GRID.map((x, i) => [x, Math.min(50, Math.max(-50, frame.answers[i]!))] as const))}
                  fill="none"
                  style={{ stroke: toneColor(2) }}
                  strokeWidth={2.5}
                />
              )}
            </g>
          )}
        </Plot>
      </div>
      <div className="controls">
        <button type="button" className="btn primary" onClick={() => (done ? start(bug) : setOn(!on))}>
          {done ? <T en="Train again" ja="もう一度学習する" /> : on ? <T en="Pause" ja="一時停止" /> : <T en="Train" ja="学習する" />}
        </button>
        <span className="viz-player-count">
          <T en={`Step ${at * EVERY}, loss ${number(frame.printed)}`} ja={`${at * EVERY}ステップ目、損失${number(frame.printed)}`} />
        </span>
      </div>
      <Readout>
        {done ? (
          <Verdict bug={bug} frame={frame} />
        ) : at === 0 ? (
          <T en="Not trained yet. The circles are points that the training never sees." ja="まだ学習していません。丸は、学習には使わない点です。" />
        ) : (
          <T en={`Training. The program prints a loss of ${number(frame.printed)}.`} ja={`学習中です。プログラムが表示する損失は${number(frame.printed)}です。`} />
        )}
      </Readout>
    </div>
  );
}
