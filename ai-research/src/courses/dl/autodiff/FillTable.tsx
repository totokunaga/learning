import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { range } from "../../../lib/math";
import { T, type Bi } from "../../../i18n";
import { Canvas, Readout, Slider, Stats, plain, plural, powerOfTen, toneColor, useTicker } from "../../../components/viz";
import { duration, forwardPass, makeLayer, reversePass, type Layer, type Unit } from "./passes";

const UNIT: Readonly<Record<Unit, Bi>> = {
  ms: { en: "ms", ja: "ミリ秒" },
  s: { en: "second", ja: "秒" },
  min: { en: "minute", ja: "分" },
  h: { en: "hour", ja: "時間" },
  days: { en: "day", ja: "日" },
  years: { en: "year", ja: "年" },
};
const time = (count: number): Bi => {
  const { amount, unit } = duration(count);
  const n = amount < 10 ? Number(amount.toPrecision(2)) : Math.round(amount);
  return { en: `${plain(n)} ${unit === "ms" ? "ms" : plural(n, UNIT[unit].en)}`, ja: `${plain(n)}${UNIT[unit].ja}` };
};

/** The table of slopes. `done` passes have run, and each filled one column or one row. */
function Table({ layer, by, done, n, m }: { layer: Layer; by: "column" | "row"; done: number; n: number; m: number }) {
  const cells = useMemo(
    () =>
      (by === "column"
        ? range(n).map((j) => forwardPass(layer, j).map((v, i) => ({ i, j, v, pass: j })))
        : range(m).map((i) => reversePass(layer, i).map((v, j) => ({ i, j, v, pass: i })))
      ).flat(),
    [layer, by, n, m],
  );
  return (
    <Canvas
      height={190}
      maxWidth={420}
      label={
        by === "column"
          ? { en: "Forward mode fills the table column by column", ja: "フォワードモードは表を1列ずつ埋める" }
          : { en: "Reverse mode fills the table row by row", ja: "リバースモードは表を1行ずつ埋める" }
      }
    >
      {({ w }) => {
        const size = Math.min((w - 8) / 12, 27);
        const [left, top] = [(w - size * n) / 2, (190 - size * m) / 2];
        return cells.map((c) => (
          <g key={`${c.i}-${c.j}`}>
            <rect
              x={left + c.j * size + 1}
              y={top + c.i * size + 1}
              width={size - 2}
              height={size - 2}
              rx={4}
              style={{ fill: "var(--panel-2)", stroke: "var(--line)" }}
            />
            <g style={{ fill: toneColor(c.v < 0 ? 2 : 1), stroke: c.pass === done - 1 ? "var(--text)" : "transparent" }}>
              <motion.rect
                x={left + c.j * size + 1}
                y={top + c.i * size + 1}
                width={size - 2}
                height={size - 2}
                rx={4}
                initial={false}
                animate={{ opacity: c.pass < done ? 0.35 + Math.min(0.65, Math.abs(c.v)) : 0 }}
                transition={{ duration: 0.3, delay: c.pass < done ? (by === "column" ? c.i : c.j) * 0.03 : 0 }}
              />
            </g>
          </g>
        ));
      }}
    </Canvas>
  );
}

export function FillTable() {
  const [n, setN] = useState(6);
  const [m, setM] = useState(3);
  const [k, setK] = useState(0);
  const [on, setOn] = useState(false);
  const [power, setPower] = useState(9);
  const layer = useMemo(() => makeLayer(n, m), [n, m]);
  const end = Math.max(n, m);
  useTicker(on, 550, () => (k + 1 >= end && setOn(false), setK(Math.min(end, k + 1))));
  const reset = () => (setK(0), setOn(false));
  const [fd, rd] = [Math.min(k, n), Math.min(k, m)];
  const slow = time(10 ** power);
  const winner = n < m ? "forward" : n > m ? "reverse" : "tie";

  return (
    <div>
      <div className="dl-two">
        <div>
          <p className="dl-cap">
            <T en={`Forward mode: ${fd} of ${n} ${plural(n, "pass", "passes")}`} ja={`フォワードモード：${n}回中${fd}回`} />
          </p>
          <Table layer={layer} by="column" done={fd} n={n} m={m} />
        </div>
        <div>
          <p className="dl-cap">
            <T en={`Reverse mode: ${rd} of ${m} ${plural(m, "pass", "passes")}`} ja={`リバースモード：${m}回中${rd}回`} />
          </p>
          <Table layer={layer} by="row" done={rd} n={n} m={m} />
        </div>
      </div>
      <div className="controls">
        <button type="button" className="btn primary" onClick={() => (k >= end && setK(0), setOn(!on))}>
          {on ? <T en="Pause" ja="一時停止" /> : <T en="Race" ja="競争する" />}
        </button>
        <Slider label={{ en: "Inputs (columns)", ja: "入力の数（列）" }} min={1} max={12} step={1} value={n} onChange={(v) => (setN(v), reset())} />
        <Slider label={{ en: "Outputs (rows)", ja: "出力の数（行）" }} min={1} max={6} step={1} value={m} onChange={(v) => (setM(v), reset())} />
      </div>
      <Readout>
        {k === 0 ? (
          <T
            en="Each cell is one slope. It says how much one output changes with one input. Press Race to fill both tables."
            ja="1つのマスが1つの傾きで、ある入力を変えたときに、ある出力がどれだけ変わるかを表します。「競争する」を押すと、両方の表が埋まっていきます。"
          />
        ) : (
          {
            forward: (
              <T
                en={`Forward mode needs ${n} and reverse mode needs ${m}. With fewer inputs than outputs, forward mode wins.`}
                ja={`フォワードモードは${n}回、リバースモードは${m}回です。入力が出力より少ないときは、フォワードモードの勝ちです。`}
              />
            ),
            reverse: (
              <T
                en={`Forward mode needs ${n} and reverse mode needs ${m}. With fewer outputs than inputs, reverse mode wins.`}
                ja={`フォワードモードは${n}回、リバースモードは${m}回です。出力が入力より少ないときは、リバースモードの勝ちです。`}
              />
            ),
            tie: <T en={`Both need ${n}. The tables are square, so it is a tie.`} ja={`どちらも${n}回です。表が正方形なので、引き分けです。`} />,
          }[winner]
        )}
      </Readout>
      <div className="controls ad-scale">
        <Slider
          label={{ en: "Now one output (the loss) and this many parameters", ja: "では、出力が1つ（損失）で、パラメータがこの数だけあったら" }}
          min={1}
          max={12}
          step={1}
          value={power}
          onChange={setPower}
          format={(v) => powerOfTen(10 ** v)}
        />
      </div>
      <Stats
        items={[
          { name: { en: "Forward mode, at 1 ms a pass", ja: "フォワードモード（1回1ミリ秒の場合）" }, value: <T en={slow.en} ja={slow.ja} /> },
          { name: { en: "Reverse mode, at 1 ms a pass", ja: "リバースモード（1回1ミリ秒の場合）" }, value: <T en="1 ms" ja="1ミリ秒" /> },
        ]}
      />
    </div>
  );
}
