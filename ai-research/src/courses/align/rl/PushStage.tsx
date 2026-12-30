import { useEffect, useMemo, useRef, useState } from "react";
import { Bars, Choice, Readout, Stats } from "../../../components/viz";
import { T, useLang, type Bi } from "../../../i18n";
import { rng } from "../../../lib/math";
import { Training } from "../../nlp/shared/Training";
import type { Tiny } from "../../nlp/transformer/tiny";
import { unsureThings } from "../shared/policy";
import { cloneModel, sampleAnswer } from "../shared/tinyChat";
import { usePolicy } from "../shared/useBase";
import { answerView, BETAS, firstColors, push, shaped, type Beta } from "./tokens";

type Reward = "good" | "bad";
const REWARDS: Readonly<Record<Reward, Bi>> = { good: { en: "+1, good", ja: "+1（よい）" }, bad: { en: "−1, bad", ja: "−1（悪い）" } };
const BETA_NAMES = Object.fromEntries(BETAS.map((b) => [String(b), { en: `β = ${b}`, ja: `β = ${b}` }])) as Readonly<Record<`${Beta}`, Bi>>;
const pct = (p: number) => (p < 0.001 ? "<0.1%" : `${(p * 100).toFixed(p < 0.1 ? 1 : 0)}%`);

export function PushStage() {
  const lang = useLang();
  const { base, model: trained, progress } = usePolicy(lang);
  const ref = trained?.model ?? null;
  const policy = useRef<Tiny | null>(null);
  const [version, setVersion] = useState(0);
  const [thingIndex, setThingIndex] = useState("0");
  const [answer, setAnswer] = useState<number[] | null>(null);
  const [draws, setDraws] = useState(0);
  const [reward, setReward] = useState<Reward>("good");
  const [beta, setBeta] = useState<`${Beta}`>("0");
  const [pushes, setPushes] = useState(0);
  const [last, setLast] = useState<number | null>(null);

  const things = useMemo(() => (ref && base ? unsureThings(ref, base.world, 3) : []), [ref, base]);
  const reset = () => {
    policy.current = ref ? cloneModel(ref) : null;
    setPushes(0);
    setLast(null);
    setVersion((v) => v + 1);
  };
  useEffect(reset, [ref]);
  const prompt = useMemo(() => (base && things.length ? base.world.ask(base.world.say.question(things[Number(thingIndex)]!)) : []), [base, things, thingIndex]);
  // `version` changes whenever the policy's weights do.
  const view = useMemo(() => (policy.current && ref && base && answer ? answerView(policy.current, ref, base.world, prompt, answer) : null), [version, answer, prompt, ref, base]);
  const colors = useMemo(() => (policy.current && base && prompt.length ? firstColors(policy.current, base.world, prompt) : []), [version, prompt, base]);
  if (!base || !ref || !policy.current || !things.length) return <Training progress={progress} />;

  const { world } = base;
  const join = (ws: readonly string[]) => ws.join(lang === "ja" ? "" : " ");
  const draw = () => {
    const s = sampleAnswer(policy.current!, world, prompt, rng(500 + draws));
    setDraws(draws + 1);
    setAnswer(s.ids);
  };
  const r = reward === "good" ? 1 : -1;
  const b = Number(beta) as Beta;
  const options = Object.fromEntries(things.map((t, i) => [String(i), { en: t, ja: t }]));
  const top = [...colors].sort((x, y) => y.p - x.p).slice(0, 5);

  return (
    <div>
      <Choice
        label={{ en: "Question", ja: "質問" }}
        options={options}
        value={thingIndex}
        onChange={(v) => {
          setThingIndex(v);
          setAnswer(null);
          setLast(null);
        }}
      />
      <div className="controls">
        <button type="button" className="btn" onClick={draw}>
          <T en="Sample an answer" ja="答えをサンプリングする" />
        </button>
        <button type="button" className="btn" onClick={reset}>
          <T en="Reset the policy" ja="方策を元に戻す" />
        </button>
      </div>
      <div className="rl-sample">
        <span className="rl-q">
          <code>{"<|user|>"}</code> {join(world.say.question(things[Number(thingIndex)]!))} <code>{"<|assistant|>"}</code>
        </span>
        {view ? (
          <span className="rl-words">
            {view.words.map((w, i) => (
              <span key={i} className={w.startsWith("<|") ? "rl-word special" : "rl-word"}>
                <b>{w}</b>
                <small>
                  {pct(view.now[i]!)}
                  {pushes > 0 && <> ← {pct(view.before[i]!)}</>}
                </small>
              </span>
            ))}
          </span>
        ) : (
          <span className="rl-none">
            <T en="No answer yet. Sample one." ja="まだ答えがありません。サンプリングしましょう。" />
          </span>
        )}
      </div>
      <Choice label={{ en: "Your reward", ja: "あなたがつける報酬" }} options={REWARDS} value={reward} onChange={setReward} />
      <Choice label={{ en: "KL penalty", ja: "KLペナルティ" }} options={BETA_NAMES} value={beta} onChange={setBeta} />
      <div className="controls">
        <button
          type="button"
          className="btn primary"
          disabled={!answer}
          onClick={() => {
            setLast(push(policy.current!, ref, prompt, answer!, r, b));
            setPushes(pushes + 1);
            setVersion((v) => v + 1);
          }}
        >
          <T en="Push one update" ja="1回更新する" />
        </button>
      </div>
      <p className="rl-cap">
        <T en="The policy's chance of each color as the first word of the answer:" ja="答えの最初の単語が各色になる、方策の確率：" />
      </p>
      <Bars bars={top.map((c) => ({ id: c.color, name: c.color, value: c.p, tone: answer && world.words[answer[0]!] === c.color ? 1 : 2 }))} max={1} format={pct} />
      <Stats
        items={[
          { name: { en: "chance of this whole answer (at the start)", ja: "この答え全体の確率（最初の値）" }, value: view ? `${pct(view.whole)} (${pct(view.wholeBefore)})` : "−" },
          { name: { en: "log π − log π_ref of it", ja: "その log π − log π_ref" }, value: view ? view.ratio.toFixed(2) : "−" },
          { name: { en: "step multiplier, r − β·that", ja: "更新に掛ける数 r − β·それ" }, value: view ? shaped(r, b, view.ratio).toFixed(2) : "−" },
          { name: { en: "KL from the reference, first word", ja: "参照モデルからのKL（最初の単語）" }, value: view ? view.drift.toFixed(2) : "−" },
        ]}
      />
      <Readout>
        {!view ? (
          <T
            en="The policy starts as a copy of the reference model, a chat model after a little SFT. Sample an answer to see the words it drew and the chance it gave each one."
            ja="方策は、少しだけSFTをしたチャットモデルである参照モデルのコピーから始まります。答えをサンプリングして、選ばれた単語と、それぞれにつけた確率を見てみましょう。"
          />
        ) : pushes === 0 || last === null ? (
          <T
            en={`The policy drew "${join(view.words)}", with a chance of ${pct(view.whole)} for the whole answer, the product of the words' chances. Choose a reward and push one update.`}
            ja={`方策は「${join(view.words)}」を選びました。答え全体の確率は${pct(view.whole)}で、これは各単語の確率の積です。報酬を選んで、1回更新しましょう。`}
          />
        ) : b > 0 && Math.abs(last) < 0.2 ? (
          <T
            en={`After ${pushes} updates the answer has moved ${view.ratio.toFixed(2)} in log-probability from the reference, so the KL penalty nearly cancels your reward. The multiplier is only ${last.toFixed(2)}, and the answer stays at ${pct(view.whole)}.`}
            ja={`${pushes}回の更新で、この答えの対数確率は参照モデルから${view.ratio.toFixed(2)}だけ動きました。そのため、KLペナルティがあなたの報酬をほぼ打ち消し、掛ける数は${last.toFixed(2)}しかありません。答えの確率は${pct(view.whole)}にとどまります。`}
          />
        ) : last > 0 ? (
          <T
            en={`Each update raised the log-probability of every word in the answer, so "${join(view.words)}" went from ${pct(view.wholeBefore)} to ${pct(view.whole)}. The other colors lost what it gained, and the policy is now ${view.drift.toFixed(2)} nats of KL away from the reference.`}
            ja={`更新のたびに、答えのすべての単語の対数確率が上がり、「${join(view.words)}」は${pct(view.wholeBefore)}から${pct(view.whole)}になりました。ほかの色は、その分だけ確率を失っています。方策は今、参照モデルからKLで${view.drift.toFixed(2)}ナット離れています。`}
          />
        ) : (
          <T
            en={`A negative multiplier pushes the other way. "${join(view.words)}" went from ${pct(view.wholeBefore)} to ${pct(view.whole)}, and the other colors took its share. Sample again to see what the policy says now.`}
            ja={`掛ける数がマイナスだと、逆向きに押されます。「${join(view.words)}」は${pct(view.wholeBefore)}から${pct(view.whole)}になり、ほかの色がその分を受け取りました。もう一度サンプリングして、方策が今どう答えるかを見てみましょう。`}
          />
        )}
      </Readout>
    </div>
  );
}
