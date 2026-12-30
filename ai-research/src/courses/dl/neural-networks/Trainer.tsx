import { useMemo, useRef, useState } from "react";
import { range } from "../../../lib/math";
import { T, type Bi } from "../../../i18n";
import { Canvas, Choice, Plot, Readout, Slider, Stats, percent, toneColor, useTicker, type Frame, type Point as XY } from "../../../components/viz";
import { copyNet, type Act, type Net } from "../shared/net";
import { Example, Heat, ZeroLine } from "../shared/Heat";
import { answer, newNet, points, score, train, type DataId } from "./train";

const DATA: Readonly<Record<DataId, Bi>> = {
  ring: { en: "A ring", ja: "輪" },
  xor: { en: "XOR", ja: "XOR" },
  moons: { en: "Two moons", ja: "2つの三日月" },
};
type Curve = Extract<Act, "none" | "relu" | "tanh">;
const CURVES: Readonly<Record<Curve, Bi>> = {
  relu: { en: "ReLU", ja: "ReLU" },
  tanh: { en: "tanh (S-shaped)", ja: "tanh（S字形）" },
  none: { en: "None", ja: "なし" },
};
const LIMIT = 2.2;
const PER_TICK = 12;
const END = 3000;

type Run = { net: Net; rounds: number; history: readonly XY[] };
const start = (width: number, act: Curve, seed: number, data: DataId): Run => {
  const net = newNet(width, act, seed);
  return { net, rounds: 0, history: [[0, score(net, points(data)).loss]] };
};

/** The line where one hidden neuron's total is 0. That is where its curve bends. */
function Bends({ frame: f, net }: { frame: Frame; net: Net }) {
  const h = net[0]!;
  if (h.act === "none") return null;
  return (
    <g clipPath={f.clip} style={{ stroke: "var(--text)", opacity: 0.55 }} strokeDasharray="5 5" strokeWidth={1.5}>
      {range(h.nOut).map((o) => (
        <ZeroLine key={o} frame={f} a={h.w[o * 2]!} b={h.w[o * 2 + 1]!} c={h.b[o]!} />
      ))}
    </g>
  );
}

/** Every weight as a line: thicker is larger, solid orange is positive, dashed blue is negative. */
function Wires({ net }: { net: Net }) {
  const [h, o] = [net[0]!, net[1]!];
  return (
    <Canvas height={210} maxWidth={420} label={{ en: "The network. Line thickness shows the size of each weight", ja: "ネットワークの図。線の太さは重みの大きさを表す" }}>
      {({ w }) => {
        const xs = [26, w / 2, w - 26];
        const ys = (n: number, i: number) => 105 + (i - (n - 1) / 2) * Math.min(48, 190 / n);
        const wire = (v: number) => ({
          strokeWidth: Math.min(7, 0.4 + Math.abs(v) * 1.1),
          strokeDasharray: v < 0 ? "5 3" : undefined,
          style: { stroke: toneColor(v < 0 ? 1 : 2), opacity: 0.85 },
        });
        return (
          <>
            {range(h.nOut).flatMap((k) => [
              ...[0, 1].map((i) => <line key={`${i}-${k}`} x1={xs[0]} y1={ys(2, i)} x2={xs[1]} y2={ys(h.nOut, k)} {...wire(h.w[k * 2 + i]!)} />),
              <line key={`o-${k}`} x1={xs[1]} y1={ys(h.nOut, k)} x2={xs[2]} y2={105} {...wire(o.w[k]!)} />,
            ])}
            {[[xs[0]!, ys(2, 0)], [xs[0]!, ys(2, 1)], ...range(h.nOut).map((k) => [xs[1]!, ys(h.nOut, k)]), [xs[2]!, 105]].map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r={11} style={{ fill: "var(--panel-2)", stroke: "var(--text)" }} strokeWidth={1.5} />
            ))}
          </>
        );
      }}
    </Canvas>
  );
}

export function Trainer() {
  const [data, setData] = useState<DataId>("ring");
  const [act, setAct] = useState<Curve>("relu");
  const [width, setWidth] = useState(2);
  const seed = useRef(1);
  const [run, setRun] = useState<Run>(() => start(2, "relu", 1, "ring"));
  const [on, setOn] = useState(false);
  const cloud = useMemo(() => points(data), [data]);
  const now = score(run.net, cloud);
  const done = run.rounds >= END;

  const restart = (d: DataId, a: Curve, w: number) => {
    setData(d);
    setAct(a);
    setWidth(w);
    setOn(false);
    setRun(start(w, a, seed.current, d));
  };
  useTicker(on && !done, 60, () => {
    const net = copyNet(run.net);
    train(net, cloud, PER_TICK);
    const rounds = run.rounds + PER_TICK;
    setRun({ net, rounds, history: [...run.history, [rounds, score(net, cloud).loss]] });
  });

  return (
    <div>
      <Choice label={{ en: "Points", ja: "点の並び" }} options={DATA} value={data} onChange={(d) => restart(d, act, width)} />
      <Choice label={{ en: "Activation function", ja: "活性化関数" }} options={CURVES} value={act} onChange={(a) => restart(data, a, width)} />
      <div className="dl-two">
        <Plot
          x={[-LIMIT, LIMIT]}
          y={[-LIMIT, LIMIT]}
          height={330}
          maxWidth={380}
          xLabel={{ en: "Input 1", ja: "入力1" }}
          yLabel={{ en: "Input 2", ja: "入力2" }}
          label={{ en: "The points, shaded by the network's answer", ja: "ネットワークの答えで色分けした平面と点" }}
        >
          {(f) => (
            <>
              <Heat frame={f} answer={(x, y) => answer(run.net, [x, y])} cells={30} />
              <Bends frame={f} net={run.net} />
              {cloud.map((p, i) => (
                <Example key={i} at={[f.x(p.x[0]), f.y(p.x[1])]} label={p.label} size={4.5} />
              ))}
            </>
          )}
        </Plot>
        <div>
          <Wires net={run.net} />
          <Plot
            x={[0, END]}
            y={[0, 1]}
            height={130}
            maxWidth={420}
            xLabel={{ en: "Steps of gradient descent", ja: "勾配降下法のステップ数" }}
            yLabel={{ en: "Loss", ja: "損失" }}
            label={{ en: "Loss over training", ja: "学習中の損失の変化" }}
            series={[{ id: "loss", tone: 3, name: { en: "Loss", ja: "損失" }, y: run.history }]}
          />
        </div>
      </div>
      <div className="controls">
        <button type="button" className="btn primary" disabled={done} onClick={() => setOn(!on)}>
          {on && !done ? <T en="Pause" ja="一時停止" /> : <T en="Train" ja="学習する" />}
        </button>
        <button
          type="button"
          className="btn"
          onClick={() => {
            seed.current++;
            restart(data, act, width);
          }}
        >
          <T en="New random start" ja="別の乱数でやり直す" />
        </button>
        <Slider label={{ en: "Hidden neurons", ja: "隠れ層のニューロン数" }} min={1} max={8} step={1} value={width} onChange={(w) => restart(data, act, w)} />
      </div>
      <Stats
        items={[
          { name: { en: "Steps", ja: "ステップ" }, value: run.rounds.toLocaleString("en-US") },
          { name: { en: "Loss", ja: "損失" }, value: now.loss.toFixed(3) },
          { name: { en: "Points it gets right", ja: "正しく分けた点" }, value: percent(now.accuracy) },
        ]}
      />
      <Readout>
        {run.rounds === 0 ? (
          <T
            en="The weights are random, so the colors mean nothing yet. Press Train."
            ja="重みはまだランダムなので、色分けに意味はありません。「学習する」を押しましょう。"
          />
        ) : act === "none" ? (
          <T
            en="With no curve, the hidden neurons add nothing. The boundary is one straight line, whatever the width."
            ja="曲線がないと、隠れ層のニューロンは役に立ちません。いくつ増やしても、境界は1本の直線のままです。"
          />
        ) : now.accuracy > 0.985 ? (
          <>
            <T
              en={`Solved with ${width} hidden ${width === 1 ? "neuron" : "neurons"}. Each dashed line is one neuron's line. `}
              ja={`隠れ層のニューロン${width}個で解けました。点線は、1つ1つのニューロンが引いた線です。`}
            />
            {act === "relu" ? (
              <T
                en="ReLU has a sharp corner, so the boundary turns where it crosses a dashed line."
                ja="ReLUには角があるので、境界は点線と交わるところで折れ曲がります。"
              />
            ) : (
              <T en="The S-shaped curve bends gently, so the boundary is round." ja="S字形の曲線はなめらかに曲がるので、境界も丸くなります。" />
            )}
          </>
        ) : done ? (
          <T
            en={`It stopped getting better with ${width} hidden ${width === 1 ? "neuron" : "neurons"}. Add neurons, or try a new random start.`}
            ja={`隠れ層のニューロン${width}個では、これ以上よくなりませんでした。ニューロンを増やすか、別の乱数でやり直してみましょう。`}
          />
        ) : (
          <T
            en="Each step moves every weight a little. Watch the dashed lines turn and shift, and the shading change with them."
            ja="1ステップごとに、すべての重みが少しずつ動きます。点線が向きと位置を変え、それにつれて色分けも変わっていく様子を見てください。"
          />
        )}
      </Readout>
    </div>
  );
}
