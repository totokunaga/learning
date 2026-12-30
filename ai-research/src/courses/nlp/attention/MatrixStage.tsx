import { useState } from "react";
import { T, useLang, useT, type Bi } from "../../../i18n";
import { Choice, MatrixGrid, Readout, percent } from "../../../components/viz";
import { Sentence } from "../shared/Sentence";
import { asks, rowsThatChange, runHead, wordsOf, type HeadName, type Mood } from "./sentence";

const NAMES: Readonly<Record<HeadName, Bi>> = { who: { en: "head 1, who is it?", ja: "ヘッド1「だれ？」" }, how: { en: "head 2, how are they?", ja: "ヘッド2「どんな様子？」" } };
const MASKS: Readonly<Record<"off" | "on", Bi>> = { off: { en: "off", ja: "なし" }, on: { en: "on", ja: "あり" } };
const MOODS: Readonly<Record<Mood, Bi>> = { hungry: { en: "hungry", ja: "空腹だ" }, happy: { en: "happy", ja: "上機嫌だ" } };
const STEPS: readonly Bi[] = [
  { en: "query · key", ja: "クエリ · キー" },
  { en: "divided by √4", ja: "√4で割る" },
  { en: "after the mask", ja: "マスクのあと" },
  { en: "softmax", ja: "ソフトマックス" },
];
const number = (v: number) => (v === -Infinity ? "−∞" : Number.isInteger(v) ? String(v) : v.toFixed(2).replace("0.", "."));

export function MatrixStage() {
  const lang = useLang();
  const t = useT();
  const [head, setHead] = useState<HeadName>("who");
  const [mask, setMask] = useState<"off" | "on">("off");
  const [mood, setMood] = useState<Mood>("hungry");
  const [row, setRow] = useState(4);
  const words = wordsOf(mood, lang);
  const run = runHead(head, mood, lang, mask === "on");
  const changes = rowsThatChange(head, lang, mask === "on");
  const weights = run.weights[row]!;
  const top = weights.indexOf(Math.max(...weights));
  const [who, how] = run.out[row]!;
  const early = changes.slice(0, -1).filter(Boolean).length;
  /** Without the mask, a word that asks nothing spreads its weights evenly over every word. */
  const mix: Bi = asks(head, lang, row)
    ? { en: `"${words[row]}" takes ${percent(weights[top]!)} of its mix from "${words[top]}".`, ja: `「${words[row]}」は、${percent(weights[top]!)}を「${words[top]}」から受け取り、` }
    : { en: `"${words[row]}" asks nothing in this head, so its weights are even, ${percent(weights[0]!)} from every word.`, ja: `「${words[row]}」はこのヘッドでは何もたずねないので、重みは均等で、どの単語からも${percent(weights[0]!)}ずつ受け取ります。` };

  return (
    <div className="at-fit">
      <div className="at-options">
        <Choice label={{ en: "Head", ja: "ヘッド" }} options={NAMES} value={head} onChange={setHead} />
        <Choice label={{ en: "Causal mask", ja: "因果マスク" }} options={MASKS} value={mask} onChange={setMask} />
        <Choice label={{ en: "Last word", ja: "最後の単語" }} options={MOODS} value={mood} onChange={setMood} />
      </div>
      <Sentence
        words={words}
        look={(i) => (i === row ? "ask" : weights[i]! > 0.3 ? "key" : mask === "on" && i > row ? "off" : "")}
        arcs={weights.flatMap((w, i) => (w > 0.05 && i !== row ? [{ from: row, to: i, tone: 2 as const, weight: w }] : []))}
        onWord={setRow}
        label={(i) => t({ en: `Show what ${words[i]} looks at`, ja: `「${words[i]}」が何を見ているかを表示する` })}
      />
      <p className="nl-cap">
        <T en={`How "${words[row]}" gets its weights`} ja={`「${words[row]}」の重みが決まるまで`} />
      </p>
      <MatrixGrid label={{ en: "The steps from scores to weights for one word", ja: "1つの単語について、スコアから重みになるまで" }} data={[run.scores[row]!, run.scaled[row]!, run.masked[row]!, weights]} rows={STEPS.map((s) => t(s))} cols={words} max={9} kind="div" format={number} active={(r, c) => r === 3 && c === top && weights[top]! > 0.3} />
      <p className="nl-cap at-gap">
        <T en="The weights of every word. Click a row." ja="すべての単語の重み。行をクリックできます。" />
      </p>
      <MatrixGrid
        label={{ en: "Attention weights. Each row is the word that asks, each column the word it looks at", ja: "アテンションの重み。行がたずねる単語、列が見られる単語" }}
        data={run.weights}
        rows={words.map((w, i) => (
          <span key={i} className="at-row">
            {changes[i] && <span className="at-changed">◆</span>}
            {w}
          </span>
        ))}
        cols={words}
        max={1}
        format={(v) => (v === 0 ? "·" : number(v))}
        active={(r) => r === row}
        onCell={(r) => setRow(r)}
      />
      <p className="nl-note">
        <span className="at-changed">◆</span> <T en="The output of this row changes when only the last word changes." ja="最後の単語だけを変えたときに、出力が変わる行です。" />
      </p>
      <Readout>
        {mask === "on" ? (
          head === "how" && row < words.length - 1 && asks("how", lang, row) && Math.max(...weights) < 0.6 ? (
            <T
              en={`"${words[row]}" is looking for a state such as "${words.at(-1)}", but that word comes later and is hidden. So its weights are even, and it gets no information. Only the last row still depends on the last word.`}
              ja={`「${words[row]}」は「${words.at(-1)}」のような様子を探していますが、その単語はあとに出てくるので隠されています。そのため重みは均等になり、何の情報も得られません。最後の単語に左右されるのは、最後の行だけになりました。`}
            />
          ) : (
            <T
              en={`"${words[row]}" can see itself and the words before it. No row before the last can depend on the last word, so the model cannot peek at a word it is supposed to predict.`}
              ja={`「${words[row]}」が見られるのは、自分と、その前にある単語だけです。最後の行より前の行は、最後の単語に左右されることがありません。そのため、モデルは、これから予測する単語をのぞき見できません。`}
            />
          )
        ) : head === "who" ? (
          <T
            en={`${mix.en} Its output is ${who!.toFixed(2)} for "who". Verbs and pronouns ask in this head, and the noun answers.`}
            ja={`${mix.ja}「だれ」の値は${who!.toFixed(2)}になりました。このヘッドでは、動詞と代名詞がたずね、名詞が答えます。`}
          />
        ) : (
          <T
            en={`${mix.en} Its output is ${how!.toFixed(2)} for "feeling". Without a mask, ${early} earlier words already depend on the last word.`}
            ja={`${mix.ja}「気分」の値は${how!.toFixed(2)}になりました。マスクがないので、最後の単語より前にある${early}つの単語も、すでに最後の単語に左右されています。`}
          />
        )}
      </Readout>
    </div>
  );
}
