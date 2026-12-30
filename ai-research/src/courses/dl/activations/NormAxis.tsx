import { useState } from "react";
import { T, useT, type Bi } from "../../../i18n";
import { Choice, MatrixGrid, Readout } from "../../../components/viz";
import { num } from "../shared/GradientTag";
import { ODD, RAW, groupOf, normalize, statsOf, withOdd, type NormKind } from "./norm";

const KINDS: Readonly<Record<NormKind, Bi>> = {
  batch: { en: "Batch norm", ja: "バッチ正規化" },
  layer: { en: "Layer norm", ja: "レイヤー正規化" },
  rms: { en: "RMSNorm", ja: "RMSNorm" },
};

export function NormAxis() {
  const t = useT();
  const [kind, setKind] = useState<NormKind>("batch");
  const [odd, setOdd] = useState(false);
  const [[r, c], setCell] = useState<readonly [number, number]>([0, 1]);
  const raw = odd ? withOdd(RAW) : RAW;
  const out = normalize(raw, kind);
  const { middle, size } = statsOf(raw, kind, r, c);
  const inGroup = (i: number, j: number) => (kind === "batch" ? j === c : i === r);
  const before = normalize(RAW, kind);
  const changed = out.flatMap((row, i) => row.map((v, j) => Math.abs(v - before[i]![j]!) > 0.005 && i !== ODD)).filter(Boolean).length;
  const rows = RAW.map((_, i) => t({ en: `Example ${i + 1}`, ja: `例${i + 1}` }));
  const cols = RAW[0]!.map((_, j) => t({ en: `n${j + 1}`, ja: `n${j + 1}` }));

  return (
    <div>
      <Choice label={{ en: "Method", ja: "方法" }} options={KINDS} value={kind} onChange={setKind} />
      <div className="dl-two top">
        <div>
          <p className="dl-cap">
            <T en="Before. Pick a cell." ja="正規化の前。マスを選びましょう。" />
          </p>
          <MatrixGrid
            data={raw}
            rows={rows}
            cols={cols}
            max={3}
            kind="div"
            format={num}
            label={{ en: "Values before normalization", ja: "正規化する前の値" }}
            active={inGroup}
            onCell={(i, j) => setCell([i, j])}
          />
        </div>
        <div>
          <p className="dl-cap">
            <T en="After" ja="正規化のあと" />
          </p>
          <MatrixGrid
            data={out}
            rows={rows}
            cols={cols}
            max={2}
            kind="div"
            format={num}
            label={{ en: "Values after normalization", ja: "正規化したあとの値" }}
            active={(i, j) => i === r && j === c}
          />
        </div>
      </div>
      <div className="controls">
        <button type="button" className="btn primary" aria-pressed={odd} onClick={() => setOdd(!odd)}>
          {odd ? (
            <T en={`Put example ${ODD + 1} back`} ja={`例${ODD + 1}を元に戻す`} />
          ) : (
            <T en={`Make example ${ODD + 1} ten times larger`} ja={`例${ODD + 1}を10倍にする`} />
          )}
        </button>
      </div>
      <Readout>
        <T
          en={`${num(raw[r]![c]!)} is compared with the ${groupOf(raw, kind, r, c).length} outlined numbers. ${kind === "rms" ? `Their typical size is ${num(size)}, so it becomes ${num(raw[r]![c]!)} ÷ ${num(size)} = ${num(out[r]![c]!)}.` : `Their mean is ${num(middle)} and their standard deviation is ${num(size)}, so it becomes ${num(out[r]![c]!)}.`} `}
          ja={`${num(raw[r]![c]!)}を、枠で囲んだ${groupOf(raw, kind, r, c).length}個の数と比べます。${kind === "rms" ? `それらの二乗平均平方根（RMS）は${num(size)}なので、${num(raw[r]![c]!)} ÷ ${num(size)} = ${num(out[r]![c]!)} になります。` : `それらの平均は${num(middle)}、標準偏差は${num(size)}なので、結果は${num(out[r]![c]!)}になります。`}`}
        />
        {odd && (
          <b>
            {changed ? (
              <T
                en={`One odd example changed ${changed} of the 15 results that belong to the other examples.`}
                ja={`極端な例が1つあるだけで、ほかの例の結果15個のうち${changed}個が変わりました。`}
              />
            ) : (
              <T en="The other examples did not change at all." ja="ほかの例の結果は、まったく変わっていません。" />
            )}
          </b>
        )}
      </Readout>
    </div>
  );
}
