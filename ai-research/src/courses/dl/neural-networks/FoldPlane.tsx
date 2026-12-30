import { useState, type ReactNode } from "react";
import { motion } from "motion/react";
import { clamp, linspace, range } from "../../../lib/math";
import { T, type Bi } from "../../../i18n";
import { Choice, Handle, Plot, Readout, type Frame } from "../../../components/viz";
import { Example, Heat } from "../shared/Heat";
import { place, side, split, type Space } from "./fold";
import { CORNERS, RULES, type V2 } from "./neuron";

const SPACES: Readonly<Record<Space, Bi>> = {
  input: { en: "1. The input", ja: "1. 入力のまま" },
  weights: { en: "2. After the weights", ja: "2. 重みを掛けたあと" },
  relu: { en: "3. After ReLU", ja: "3. ReLUを通したあと" },
};
const AXES: Readonly<Record<"input" | "hidden", readonly [Bi, Bi]>> = {
  input: [
    { en: "Input 1", ja: "入力1" },
    { en: "Input 2", ja: "入力2" },
  ],
  hidden: [
    { en: "Hidden neuron 1", ja: "隠れニューロン1" },
    { en: "Hidden neuron 2", ja: "隠れニューロン2" },
  ],
};
const [LO, HI] = [-1, 1.6];
const XOR = RULES.xor;
const GRID = linspace(-0.2, 1.2, 8);
const FINE = linspace(-0.2, 1.2, 29);
const spring = { type: "spring", stiffness: 60, damping: 16 } as const;

/** Where the line through `a` and `b` leaves the plot. */
const extend = (a: V2, b: V2): readonly [V2, V2] => {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const k = 10 / Math.hypot(dx, dy);
  return [
    [a[0] - dx * k, a[1] - dy * k],
    [a[0] + dx * k, a[1] + dy * k],
  ];
};

function GridLines({ frame: f, space }: { frame: Frame; space: Space }) {
  const path = (ps: readonly V2[]) => ps.map((p, i) => `${i ? "L" : "M"}${f.x(place(space, p)[0]).toFixed(1)} ${f.y(place(space, p)[1]).toFixed(1)}`).join("");
  return (
    <g style={{ stroke: "var(--muted)", opacity: 0.75 }} fill="none">
      {GRID.flatMap((k) => [
        { id: `v${k}`, d: path(FINE.map((s) => [k, s])) },
        { id: `h${k}`, d: path(FINE.map((s) => [s, k])) },
      ]).map((l) => (
        <motion.path key={l.id} initial={false} animate={{ d: l.d }} transition={spring} strokeWidth={1} />
      ))}
    </g>
  );
}

export function FoldPlane() {
  const [space, setSpace] = useState<Space>("input");
  const [ends, setEnds] = useState<readonly [V2, V2]>([
    [-0.6, 0.5],
    [1.3, 0.5],
  ]);
  const [a, b] = ends;
  const placed = CORNERS.map((c) => place(space, c));
  const { right, flip } = split(a, b, placed, XOR);
  const says = (p: V2) => (side(a, b, place(space, p)) > 0 !== flip ? 1 : 0);
  const move = (i: 0 | 1) => (x: number, y: number) => {
    const to: V2 = [clamp(x, LO, HI), clamp(y, LO, HI)];
    const other = ends[i ? 0 : 1];
    if (Math.hypot(to[0] - other[0], to[1] - other[1]) < 0.3) return;
    setEnds(i ? [a, to] : [to, b]);
  };
  const axes = AXES[space === "input" ? "input" : "hidden"];

  return (
    <div>
      <Choice label={{ en: "Look at", ja: "見る場所" }} options={SPACES} value={space} onChange={setSpace} />
      <div className="dl-two">
        <div>
          <p className="dl-cap">
            <T en="Drag the line here" ja="ここで直線を動かす" />
          </p>
          <Plot
            x={[LO, HI]}
            y={[LO, HI]}
            height={330}
            maxWidth={380}
            xLabel={axes[0]}
            yLabel={axes[1]}
            label={{
              en: "The four XOR points, a grid that shows how the plane moved, and a line you can drag",
              ja: "XORの4つの点、平面の動きを示す格子、ドラッグできる直線",
            }}
          >
            {(f) => {
              const [p, q] = extend(a, b);
              return (
                <>
                  <g clipPath={f.clip}>
                    <GridLines frame={f} space={space} />
                    <line x1={f.x(p[0])} y1={f.y(p[1])} x2={f.x(q[0])} y2={f.y(q[1])} style={{ stroke: "var(--accent)" }} strokeWidth={3} />
                  </g>
                  {placed.map((at, i) => (
                    <motion.g key={i} initial={false} animate={{ x: f.x(at[0]), y: f.y(at[1]) }} transition={spring}>
                      <Example at={[0, 0]} label={XOR[i]!} size={9} />
                    </motion.g>
                  ))}
                  {range(2).map((i) => (
                    <Handle
                      key={i}
                      frame={f}
                      at={ends[i]!}
                      tone={3}
                      step={0.05}
                      onMove={move(i as 0 | 1)}
                      label={i ? { en: "Second end of the line", ja: "直線の2つ目の端" } : { en: "First end of the line", ja: "直線の1つ目の端" }}
                    />
                  ))}
                </>
              );
            }}
          </Plot>
        </div>
        <div>
          <p className="dl-cap">
            <T en="The same line, back on the input plane" ja="同じ線を、入力の平面に戻すと" />
          </p>
          <Plot
            x={[-0.4, 1.4]}
            y={[-0.4, 1.4]}
            height={330}
            maxWidth={380}
            xLabel={AXES.input[0]}
            yLabel={AXES.input[1]}
            label={{ en: "The same line, drawn back on the input plane", ja: "同じ直線を、入力の平面に戻して描いた図" }}
          >
            {(f) => (
              <>
                <Heat frame={f} answer={(x, y) => says([x, y])} cells={90} />
                {CORNERS.map((c, i) => (
                  <Example key={i} at={[f.x(c[0]), f.y(c[1])]} label={XOR[i]!} size={9} />
                ))}
              </>
            )}
          </Plot>
        </div>
      </div>
      <Readout>
        <b>
          <T en={`Your line splits ${right} of 4 points correctly.`} ja={`この直線で正しく分けられた点は、4つのうち${right}つです。`} />
        </b>{" "}
        {STORY[space](right === 4)}
      </Readout>
    </div>
  );
}

const STORY: Readonly<Record<Space, (done: boolean) => ReactNode>> = {
  input: () => (
    <T
      en="The two orange discs sit at opposite corners, so every straight line leaves at least one point on the wrong side."
      ja="オレンジの丸は向かい合う角にあるので、どんな直線を引いても、少なくとも1つの点が間違った側に残ります。"
    />
  ),
  weights: () => (
    <T
      en="The weights slanted and stretched the grid, but its lines are still straight. No line works here either."
      ja="重みによって格子は傾き、伸びましたが、線はまっすぐなままです。そのため、ここでもうまく分けられる直線はありません。"
    />
  ),
  relu: (done) =>
    done ? (
      <T
        en="One straight line here is a bent boundary on the input plane. Look at the second picture."
        ja="ここでのまっすぐな線は、入力の平面では折れ曲がった境界になります。2つ目の図を見てください。"
      />
    ) : (
      <T
        en="ReLU folded every negative part flat onto the axes. Now drag the line so that the blue squares are on one side."
        ja="ReLUによって、マイナスの部分はすべて軸の上に折りたたまれました。青い四角が片側に集まるように、直線をドラッグしてみましょう。"
      />
    ),
};
