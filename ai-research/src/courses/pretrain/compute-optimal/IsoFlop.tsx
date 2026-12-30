import { useState } from "react";
import { T, useT, type Bi } from "../../../i18n";
import { Choice, Plot, Readout, Stats, toneColor, type Tone } from "../../../components/viz";
import { sci } from "../shared/format";
import { useLadder } from "../shared/useLadder";
import "../shared/pretrain.css";
import { bestOf, BUDGETS, flopsOf, rungsFor } from "./budgets";

type Key = "0" | "1" | "2";
const KEYS: readonly Key[] = ["0", "1", "2"];
const TONES: Readonly<Record<Key, Tone>> = { "0": 3, "1": 2, "2": 1 };

const label = (k: Key): Bi => ({ en: `${sci(flopsOf(BUDGETS[Number(k)]!))} FLOPs`, ja: `${sci(flopsOf(BUDGETS[Number(k)]!))} FLOP` });
const OPTIONS = Object.fromEntries(KEYS.map((k) => [k, label(k)])) as Record<Key, Bi>;

export function IsoFlop() {
  const t = useT();
  const [key, setKey] = useState<Key>("0");
  const { losses, busy, train } = useLadder<Key>();
  const rungs = rungsFor(BUDGETS[Number(key)]!);
  const have = losses[key] ?? [];
  const done = KEYS.filter((k) => (losses[k] ?? []).length === rungs.length);
  const best = have.length === rungs.length ? rungs[bestOf(have)]! : null;

  const optimumOf = (k: Key) => rungsFor(BUDGETS[Number(k)]!)[bestOf(losses[k]!)]!;
  const first = done[0];
  const last = done.at(-1);

  return (
    <div>
      <Choice label={{ en: "Budget", ja: "予算" }} options={OPTIONS} value={key} onChange={setKey} />
      <div className="controls">
        <button type="button" className="btn primary" disabled={busy !== null || have.length === rungs.length} onClick={() => train(key, rungs.map((r) => r.config))}>
          <T en="Train 8 sizes on this budget" ja="この予算で8つの大きさを学習する" />
        </button>
      </div>
      {busy && (
        <div className="pre-bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(busy.share * 100)} aria-label={t({ en: "Training progress", ja: "学習の進み具合" })}>
          <i style={{ width: `${Math.round(busy.share * 100)}%` }} />
        </div>
      )}
      <Plot
        x={[400, 30_000]}
        y={[1.9, 3.3]}
        xScale="log"
        height={280}
        xLabel={{ en: "Parameters N", ja: "パラメータ数 N" }}
        yLabel={{ en: "Validation loss", ja: "検証データの損失" }}
        label={{ en: "Loss of models of eight sizes, each trained with the same compute", ja: "同じ計算量で学習させた8つの大きさのモデルの損失" }}
        series={KEYS.filter((k) => (losses[k] ?? []).length > 1).map((k) => {
          const rs = rungsFor(BUDGETS[Number(k)]!);
          return { id: k, name: label(k), tone: TONES[k], y: losses[k]!.map((v, i) => [rs[i]!.n, v] as const) };
        })}
      >
        {(f) =>
          KEYS.map((k) => {
            const ls = losses[k] ?? [];
            const rs = rungsFor(BUDGETS[Number(k)]!);
            const b = ls.length === rs.length ? bestOf(ls) : -1;
            return (
              <g key={k} style={{ fill: toneColor(TONES[k]), stroke: toneColor(TONES[k]) }}>
                {ls.map((v, i) => (
                  <circle key={i} cx={f.x(rs[i]!.n)} cy={f.y(v)} r={i === b ? 7 : 4} fill={i === b ? "none" : undefined} strokeWidth={i === b ? 3 : 0} />
                ))}
              </g>
            );
          })
        }
      </Plot>
      <p className="pre-note">{t({ en: "A ring marks the lowest loss of each budget.", ja: "輪は、各予算でいちばん低い損失を示します。" })}</p>
      <Stats
        items={[
          { name: { en: "Best size, in parameters", ja: "いちばんよい大きさ（パラメータ数）" }, value: best ? best.n.toLocaleString("en") : "–" },
          { name: { en: "Examples it read", ja: "読んだ例の数" }, value: best ? best.d.toLocaleString("en") : "–" },
          { name: { en: "Examples per parameter", ja: "パラメータ1つあたりの例" }, value: best ? (best.d / best.n).toFixed(1) : "–" },
        ]}
      />
      <Readout>
        {have.length === 0 ? (
          <T
            en="Press the button. Your browser trains eight models with the same number of FLOPs: a model twice as large gets half as many steps."
            ja="ボタンを押すと、ブラウザの中で、同じFLOP数を使う8つのモデルを学習させます。2倍の大きさのモデルは、半分のステップしか学習できません。"
          />
        ) : !best ? (
          <T en={`Training. ${have.length} of ${rungs.length} sizes done.`} ja={`学習中です。${rungs.length}つのうち${have.length}つが終わりました。`} />
        ) : first && last && first !== last ? (
          <T
            en={`The budget grew ${BUDGETS[Number(last)]! / BUDGETS[Number(first)]!} times. The best model grew from ${optimumOf(first).n.toLocaleString("en")} to ${optimumOf(last).n.toLocaleString("en")} parameters, ${(optimumOf(last).n / optimumOf(first).n).toFixed(1)} times, and the examples it read grew ${(optimumOf(last).d / optimumOf(first).d).toFixed(1)} times. Both grew, so the extra compute went to both.`}
            ja={`予算は${BUDGETS[Number(last)]! / BUDGETS[Number(first)]!}倍になりました。いちばんよいモデルは${optimumOf(first).n.toLocaleString("en")}パラメータから${optimumOf(last).n.toLocaleString("en")}パラメータへと${(optimumOf(last).n / optimumOf(first).n).toFixed(1)}倍になり、読んだ例の数は${(optimumOf(last).d / optimumOf(first).d).toFixed(1)}倍になりました。両方が増えたので、増えた計算量は両方に振り分けられたことになります。`}
          />
        ) : (
          <T
            en="The curve dips in the middle. On the left, a small model reads plenty of examples but has learned all it can hold. On the right, a large model is still improving when the budget runs out. Now train a larger budget."
            ja="曲線は真ん中でくぼみます。左側の小さなモデルは、例をたくさん読んでも、覚えられることはもう覚えてしまっています。右側の大きなモデルは、予算が尽きた時点でまだ伸びている途中です。次は、もっと大きな予算で学習させましょう。"
          />
        )}
      </Readout>
    </div>
  );
}
