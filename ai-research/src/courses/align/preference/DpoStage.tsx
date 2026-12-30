import { useEffect, useMemo, useRef, useState } from "react";
import { Choice, Plot, Readout, Stats, Tex } from "../../../components/viz";
import { T, useLang, type Bi } from "../../../i18n";
import { Training } from "../../nlp/shared/Training";
import type { Tiny } from "../../nlp/transformer/tiny";
import { unsureThings } from "../shared/policy";
import { cloneModel, nextProbs } from "../shared/tinyChat";
import { usePolicy } from "../shared/useBase";
import { END } from "../shared/world";
import { BETAS, dpoCurve, dpoState, dpoStep, type Beta } from "./dpo";
import { chanceRight } from "./grpo";

type Key = `b${Beta}`;
const BETA_NAMES = Object.fromEntries(BETAS.map((b) => [`b${b}`, { en: `β = ${b}`, ja: `β = ${b}` }])) as Readonly<Record<Key, Bi>>;
const pct = (p: number) => `${Math.round(p * 100)}%`;

export function DpoStage() {
  const lang = useLang();
  const { base, model: trained, progress } = usePolicy(lang);
  const ref = trained?.model ?? null;
  const policy = useRef<Tiny | null>(null);
  const [version, setVersion] = useState(0);
  const [steps, setSteps] = useState(0);
  const [thingIndex, setThingIndex] = useState("0");
  const [key, setKey] = useState<Key>("b0.5");
  const beta = Number(key.slice(1)) as Beta;
  const reset = () => {
    policy.current = ref ? cloneModel(ref) : null;
    setSteps(0);
    setVersion((v) => v + 1);
  };
  useEffect(reset, [ref]);
  const things = useMemo(() => (ref && base ? unsureThings(ref, base.world, 3) : []), [ref, base]);
  const pair = useMemo(() => {
    if (!base || !ref || !things.length) return null;
    const { world } = base;
    const thing = things[Number(thingIndex)]!;
    const color = world.colors.find(([t]) => t === thing)![1];
    const prompt = world.ask(world.say.question(thing));
    const p = nextProbs(ref, prompt);
    // The rejected answer uses the wrong color the reference model likes most.
    const wrong = [...new Set(world.colors.map(([, c]) => c))].filter((c) => c !== color).sort((a, b) => p[world.id(b)]! - p[world.id(a)]!)[0]!;
    const answer = (c: string) => [...world.say.answer(c), END].map(world.id);
    return { thing, color, wrong, prompt, chosen: answer(color), rejected: answer(wrong) };
  }, [base, ref, things, thingIndex]);
  const state = useMemo(() => (policy.current && ref && pair ? dpoState(policy.current, ref, pair.prompt, pair.chosen, pair.rejected, beta) : null), [version, pair, beta, ref]);
  if (!base || !ref || !pair || !state || !policy.current) return <Training progress={progress} />;

  const { world } = base;
  const join = (ids: readonly number[]) => ids.map((i) => world.words[i]!).join(lang === "ja" ? "" : " ");
  const options = Object.fromEntries(things.map((t, i) => [String(i), { en: t, ja: t }]));
  const [right0, right] = [chanceRight(ref, world, pair.thing), chanceRight(policy.current, world, pair.thing)];
  const step = () => {
    dpoStep(policy.current!, ref, pair.prompt, pair.chosen, pair.rejected, beta);
    setSteps(steps + 1);
    setVersion((v) => v + 1);
  };

  return (
    <div>
      <Choice
        label={{ en: "Question", ja: "質問" }}
        options={options}
        value={thingIndex}
        onChange={(v) => {
          setThingIndex(v);
          reset();
        }}
      />
      <Choice label={{ en: "β", ja: "β" }} options={BETA_NAMES} value={key} onChange={setKey} />
      <div className="pr-pair">
        {(
          [
            ["chosen", pair.chosen, state.dw, state.rewards[0]],
            ["rejected", pair.rejected, state.dl, state.rewards[1]],
          ] as const
        ).map(([kind, ids, d, r]) => (
          <div key={kind} className={`pr-side ${kind}`}>
            <span className="pr-tag">{kind === "chosen" ? <T en="chosen ✓" ja="選ばれた ✓" /> : <T en="rejected ✗" ja="選ばれなかった ✗" />}</span>
            <span className="pr-text">{join(ids)}</span>
            <span className="pr-num">
              <Tex tex="\log \pi - \log \pi_{\text{ref}} =" /> <b>{d.toFixed(2)}</b>
            </span>
            <span className="pr-num">
              <T en="implicit reward" ja="暗黙の報酬" /> β·(…) = <b>{r.toFixed(2)}</b>
            </span>
          </div>
        ))}
      </div>
      <div className="controls">
        <button type="button" className="btn primary" onClick={step}>
          <T en="Take a DPO step" ja="DPOで1ステップ進める" />
        </button>
        <button type="button" className="btn" onClick={reset}>
          <T en="Reset" ja="元に戻す" />
        </button>
      </div>
      <Plot
        x={[-2, 8]}
        y={[0, 2.5]}
        height={200}
        xLabel={{ en: "margin: chosen's change − rejected's", ja: "差（選ばれた側 − 選ばれなかった側）" }}
        yLabel={{ en: "DPO loss", ja: "DPOの損失" }}
        label={{ en: "The DPO loss as a function of the margin, with this pair's current margin marked", ja: "差に対するDPOの損失と、この組の今の差" }}
        series={[{ id: "loss", name: { en: `loss at β = ${beta}`, ja: `β = ${beta}での損失` }, tone: 1, y: (m) => dpoCurve(m, beta) }]}
      >
        {(f) => (
          <g className="pr-dot">
            <circle cx={f.x(Math.max(-2, Math.min(8, state.margin)))} cy={f.y(state.loss)} r={6} />
          </g>
        )}
      </Plot>
      <Stats
        items={[
          { name: { en: "margin", ja: "差" }, value: state.margin.toFixed(2) },
          { name: { en: "loss", ja: "損失" }, value: state.loss.toFixed(3) },
          { name: { en: "how hard it pushes, σ(−β·margin)", ja: "押す強さ σ(−β·差)" }, value: state.weight.toFixed(2) },
          { name: { en: `chance of "${pair.color}" first`, ja: `最初が「${pair.color}」になる確率` }, value: `${pct(right)} (${pct(right0)})` },
        ]}
      />
      <Readout>
        {steps === 0 ? (
          <T
            en={`The policy starts as the reference, so both changes are 0, the margin is 0, and the loss is log 2 ≈ 0.69. The labeled pair says "${pair.color}" beats "${pair.wrong}". Take a step.`}
            ja={`方策は参照モデルと同じところから始まるので、どちらの変化も0、差も0で、損失はlog 2 ≈ 0.69です。ラベルつきの組では、「${pair.color}」が「${pair.wrong}」に勝ったことになっています。1ステップ進めましょう。`}
          />
        ) : state.dw < 0 ? (
          <T
            en={`The margin is ${state.margin.toFixed(2)}, but the chosen answer itself became less likely (${state.dw.toFixed(2)}). DPO only asks that it beat the rejected one. Pal and others (2024) showed this can happen with the real loss too.`}
            ja={`差は${state.margin.toFixed(2)}ですが、選ばれた答えそのものは起こりにくくなっています（${state.dw.toFixed(2)}）。DPOが求めるのは、選ばれなかった答えに勝つことだけだからです。Palら（2024年）は、本物の損失でもこれが起こりうることを示しました。`}
          />
        ) : (
          <T
            en={`After ${steps} steps, the chosen answer moved ${state.dw.toFixed(2)} and the rejected one ${state.dl.toFixed(2)}, so most of the margin came from pushing "${pair.wrong}" down. The loss fell to ${state.loss.toFixed(2)}, and each new step pushes with weight ${state.weight.toFixed(2)}, fading as the margin grows. No reward model was used.`}
            ja={`${steps}ステップのあと、選ばれた答えは${state.dw.toFixed(2)}、選ばれなかった答えは${state.dl.toFixed(2)}動きました。差の大部分は、「${pair.wrong}」を押し下げたことから来ています。損失は${state.loss.toFixed(2)}まで下がり、次のステップが押す強さは${state.weight.toFixed(2)}で、差が広がるほど弱まります。報酬モデルは使っていません。`}
          />
        )}
      </Readout>
    </div>
  );
}
