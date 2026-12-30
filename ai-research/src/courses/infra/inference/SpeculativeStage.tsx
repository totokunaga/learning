import { useState } from "react";
import { motion } from "motion/react";
import { rng } from "../../../lib/math";
import { T, type Bi } from "../../../i18n";
import { Bars, Choice, Readout, Slider, Stats, percent, plural } from "../../../components/viz";
import { DRAFTS, TARGET, VOCAB, acceptance, expectedTokens, runMany, step, type DraftId, type Run, type Step } from "./speculative";

const DRAFT_NAMES: Readonly<Record<DraftId, Bi>> = {
  good: { en: "Close to the target", ja: "ターゲットに近い" },
  poor: { en: "Far from the target", ja: "ターゲットから遠い" },
};
const RUNS = 20_000;
const START = 0;
const ORDINAL = ["first", "second", "third", "fourth", "fifth", "sixth"] as const;

export function SpeculativeStage() {
  const [k, setK] = useState(4);
  const [draft, setDraft] = useState<DraftId>("good");
  const [text, setText] = useState<number[]>([START]);
  const [last, setLast] = useState<Step | null>(null);
  const [seed, setSeed] = useState(1);
  const [run, setRun] = useState<Run | null>(null);
  const q = DRAFTS[draft];
  const prev = text.at(-1)!;
  const kept = last ? text.length - last.output.length : text.length;

  const once = () => {
    const s = step(prev, k, q, rng(seed));
    setSeed(seed + 1);
    setLast(s);
    setText([...text, ...s.output].slice(-40));
  };
  const reset = () => {
    setText([START]);
    setLast(null);
  };
  const many = () => {
    setRun(runMany(START, k, q, RUNS, rng(1000 + seed)));
    setSeed(seed + 1);
  };

  return (
    <div>
      <div className="ix-two">
        <Slider
          label={{ en: "Tokens the draft proposes, k", ja: "ドラフトが提案するトークン数 k" }}
          value={k}
          min={1}
          max={6}
          step={1}
          onChange={(v) => {
            setK(v);
            setRun(null);
          }}
        />
        <Choice
          label={{ en: "Draft model", ja: "ドラフトモデル" }}
          options={DRAFT_NAMES}
          value={draft}
          onChange={(v) => {
            setDraft(v);
            setRun(null);
          }}
        />
      </div>
      <p className="infer-text" aria-live="polite">
        {text.map((tok, i) => {
          const fresh = last && i >= kept;
          const own = fresh && i === text.length - 1;
          return (
            <motion.span
              key={`${i}-${tok}`}
              initial={fresh ? { opacity: 0, y: 6 } : false}
              animate={{ opacity: 1, y: 0 }}
              className={own ? "infer-tok own" : fresh ? "infer-tok drafted" : "infer-tok"}
            >
              {VOCAB[tok]}
            </motion.span>
          );
        })}
      </p>
      <p className="ix-note">
        <T
          en="Framed tokens came from the last step: thin frames are draft tokens the target accepted, and the bold one is the token the target picked itself."
          ja="枠のついたトークンは、直前のステップで出たものです。細い枠はターゲットが受け入れたドラフトのトークン、太字のものはターゲットが自分で選んだトークンです。"
        />
      </p>
      <div className="controls">
        <button type="button" className="btn primary" onClick={once}>
          <T en="Draft and check" ja="提案して確かめる" />
        </button>
        <button type="button" className="btn" onClick={reset} disabled={text.length === 1}>
          <T en="Start over" ja="最初から" />
        </button>
        <button type="button" className="btn" onClick={many}>
          <T en={`Run ${RUNS.toLocaleString("en")} steps`} ja={`${RUNS.toLocaleString("en")}回実行する`} />
        </button>
      </div>
      {last && (
        <div className="ix-scroll">
          <table className="ix-table">
            <thead>
              <tr>
                <th>
                  <T en="Draft's token" ja="ドラフトのトークン" />
                </th>
                <th>q</th>
                <th>p</th>
                <th>
                  <T en="Accept chance" ja="受け入れる確率" />
                </th>
                <th>
                  <T en="Random u" ja="乱数 u" />
                </th>
                <th>
                  <T en="Result" ja="結果" />
                </th>
              </tr>
            </thead>
            <tbody>
              {last.proposals.map((p, i) => (
                <tr key={i}>
                  <th>{VOCAB[p.token]}</th>
                  <td>{p.q.toFixed(2)}</td>
                  <td>{p.p.toFixed(2)}</td>
                  <td>{Math.min(1, p.p / p.q).toFixed(2)}</td>
                  <td>{p.u.toFixed(2)}</td>
                  <td>
                    <span className={p.accepted ? "ix-verdict good" : "ix-verdict bad"}>{p.accepted ? <T en="accepted" ja="受け入れ" /> : <T en="rejected" ja="却下" />}</span>
                  </td>
                </tr>
              ))}
              <tr>
                <th>{VOCAB[last.extra]}</th>
                <td colSpan={5}>
                  {last.extraFrom === "leftover" ? (
                    <T en="The target's replacement, from max(0, p − q)" ja="ターゲットが選んだ代わりのトークン（max(0, p − q) から）" />
                  ) : (
                    <T en="All accepted, so the target adds one token of its own" ja="すべて受け入れたので、ターゲットが自分のトークンを1つ加える" />
                  )}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      )}
      <Stats
        items={[
          { name: { en: `Chance the next draft token is accepted, after "${VOCAB[prev]}"`, ja: `「${VOCAB[prev]}」のあと、次の提案が受け入れられる確率` }, value: percent(acceptance(TARGET[prev]!, q[prev]!)) },
          { name: { en: `Tokens per target pass, expected from "${VOCAB[START]}"`, ja: `「${VOCAB[START]}」から始めたときの、ターゲット1回あたりの期待トークン数` }, value: expectedTokens(START, k, q).toFixed(2) },
          ...(run ? [{ name: { en: `Measured over ${RUNS.toLocaleString("en")} steps`, ja: `${RUNS.toLocaleString("en")}回での実測` }, value: run.meanTokens.toFixed(2) }] : []),
        ]}
      />
      {run && (
        <div className="ix-two">
          <div>
            <p className="ix-cap">
              <T en={`The target's p(next | "${VOCAB[START]}")`} ja={`ターゲットの p(次 | 「${VOCAB[START]}」)`} />
            </p>
            <Bars bars={VOCAB.map((w, i) => ({ id: w, name: w, value: TARGET[START]![i]!, tone: 1 }))} max={0.6} format={(v) => v.toFixed(2)} />
          </div>
          <div>
            <p className="ix-cap">
              <T en="Share of runs whose first token was each word" ja="最初のトークンが各単語になった割合" />
            </p>
            <Bars bars={VOCAB.map((w, i) => ({ id: w, name: w, value: run.firstCounts[i]! / run.passes, tone: 2 }))} max={0.6} format={(v) => v.toFixed(2)} />
          </div>
        </div>
      )}
      <Readout>
        {run ? (
          <T
            en={`Over ${RUNS.toLocaleString("en")} steps, the first token out matches the target's probabilities to within sampling noise, even though the draft proposed it. Each pass of the target produced ${run.meanTokens.toFixed(2)} tokens on average instead of 1.`}
            ja={`最初のトークンを提案したのはドラフトですが、${RUNS.toLocaleString("en")}回の実行で見ると、その出方はサンプリングのばらつきの範囲でターゲットの確率と一致しています。また、ターゲットの1回の計算から、ふつうなら1トークンのところ、平均${run.meanTokens.toFixed(2)}トークンが出ました。`}
          />
        ) : last && last.extraFrom === "target" ? (
          <T
            en={`The target checked ${last.drafted.length === 1 ? "the draft's token" : last.drafted.length === 2 ? "both draft tokens" : `all ${last.drafted.length} draft tokens`} in one pass and accepted ${last.drafted.length === 1 ? "it" : "every one"}, then added one token of its own: ${last.output.length} new tokens for one pass of the large model.`}
            ja={`ターゲットは1回の計算で、ドラフトのトークン${last.drafted.length === 1 ? "1個を確かめ、受け入れました" : `${last.drafted.length}個をまとめて確かめ、すべて受け入れました`}。さらに自分のトークンを1つ加えたので、大きなモデルの1回の計算で${last.output.length}個の新しいトークンが得られました。`}
          />
        ) : last ? (
          <T
            en={`The target checked ${last.drafted.length === 1 ? "the draft's token" : last.drafted.length === 2 ? "both draft tokens" : `all ${last.drafted.length} draft tokens`} in one pass. ${last.proposals.length === 1 ? (last.drafted.length === 1 ? "It rejected it" : "It rejected the first one") : `It accepted the first ${last.proposals.length === 2 ? "one" : last.proposals.length - 1} and rejected the ${ORDINAL[last.proposals.length - 1]}`}${last.drafted.length > last.proposals.length ? `, so the ${last.drafted.length - last.proposals.length} after it ${plural(last.drafted.length - last.proposals.length, "was", "were")} thrown away` : ""}. In place of the rejected token it drew one of its own: ${last.output.length} new ${plural(last.output.length, "token")} for one pass of the large model.`}
            ja={`ターゲットは1回の計算で、ドラフトのトークン${last.drafted.length === 1 ? "1個を確かめ" : `${last.drafted.length}個をまとめて確かめ`}ました。${last.proposals.length === 1 ? (last.drafted.length === 1 ? "そして、それを却下しました。" : "そして1個目を却下しました。") : `そして最初の${last.proposals.length - 1}個を受け入れ、${last.proposals.length}個目を却下しました。`}${last.drafted.length > last.proposals.length ? `そのあとの${last.drafted.length - last.proposals.length}個は捨てました。` : ""}却下したトークンの代わりに自分のトークンを1つ選んだので、大きなモデルの1回の計算で${last.output.length}個の新しいトークンが得られました。`}
          />
        ) : (
          <T
            en={`The text starts with "${VOCAB[START]}". Press Draft and check. The draft proposes ${k} ${plural(k, "token")}, and the target decides which to accept.`}
            ja={`文は「${VOCAB[START]}」から始まります。「提案して確かめる」を押すと、ドラフトが${k}個のトークンを提案し、ターゲットがどれを受け入れるかを決めます。`}
          />
        )}
      </Readout>
    </div>
  );
}
