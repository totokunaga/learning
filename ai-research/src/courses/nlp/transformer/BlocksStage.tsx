import { useMemo, useState } from "react";
import { T, useLang, useT, type Bi } from "../../../i18n";
import { Readout, Training, heatColor, percent, plural, toneColor, useTraining } from "../../../components/viz";
import { softmax } from "../../../lib/math";
import { NEW_PAIR } from "../language-models/places";
import { type Node, Tape } from "../shared/grad";
import { Sentence } from "../shared/Sentence";
import { startTraining, STEPS } from "./train";
import { guess, keepsAnswer, run, type Stop } from "./tiny";

const TEXT: Bi<readonly string[]> = { en: [...NEW_PAIR.en, "sees", "the"], ja: NEW_PAIR.ja };
const nameOf = (s: Stop): Bi =>
  s.part === "embed" ? { en: "token + position", ja: "トークン＋位置" } : s.part === "attention" ? { en: `block ${s.block}, attention`, ja: `ブロック${s.block}のアテンション` } : { en: `block ${s.block}, MLP`, ja: `ブロック${s.block}のMLP` };

function Strip({ values, max }: { values: ArrayLike<number>; max: number }) {
  return (
    <span className="tf-strip" aria-hidden>
      {Array.from(values, (v, i) => (
        <span key={i} style={{ background: heatColor(v, max) }} />
      ))}
    </span>
  );
}

export function BlocksStage() {
  const lang = useLang();
  const t = useT();
  const { model: trained, progress } = useTraining(`tiny-${lang}`, () => startTraining(lang), STEPS);
  const words = TEXT[lang];
  const [at, setAt] = useState<number | null>(null);
  const [cut, setCut] = useState<ReadonlySet<string>>(new Set());
  const [shown, setShown] = useState("attention1");
  const token = Math.min(at ?? words.length - 1, words.length - 1);

  const view = useMemo(() => {
    if (!trained) return null;
    const { model, id } = trained;
    const tape = new Tape();
    const ids = words.map((w) => id.get(w)!);
    const row = (n: Node) => n.v.subarray(token * n.c, (token + 1) * n.c);
    const best = (n: Node) =>
      softmax([...row(n)])
        .map((p, i) => ({ word: trained.words[i]!, p }))
        .sort((a, b) => b.p - a.p)
        .slice(0, 3);
    const trace = run(model, ids, tape, cut);
    const whole = run(model, ids, tape);
    return {
      stops: trace.stops.map((s) => ({ ...s, stream: row(s.x), adds: row(s.added), best: best(guess(model, s.x, tape)) })),
      end: best(trace.logits),
      normal: best(whole.logits),
      kept: keepsAnswer(softmax([...row(whole.logits)]), softmax([...row(trace.logits)])),
    };
  }, [trained, words, token, cut]);

  if (!view || !trained) return <Training progress={progress} />;
  const looking = view.stops.find((s) => s.id === shown)!;
  const arcs = (looking.look ?? []).flatMap((w, h) => [...w.v.subarray(token * w.c, (token + 1) * w.c)].flatMap((weight, i) => (weight > 0.15 && i !== token ? [{ from: token, to: i, tone: (h === 0 ? 1 : 2) as 1 | 2, weight }] : [])));
  const own = looking.look?.every((w) => w.v[token * w.c + token]! > 0.5);
  const toggle = (id: string) => {
    const next = new Set(cut);
    if (!next.delete(id)) next.add(id);
    setCut(next);
    if (id.startsWith("attention")) setShown(id);
  };
  /** The guess before any part has added anything. */
  const start = view.stops[0]!.best[0]!.word;
  /** Each word in quotes, since a guess can be a particle such as が or a mark such as ".". */
  const list = (b: readonly { word: string }[]) => t({ en: b.map((x) => `"${x.word}"`).join(", "), ja: b.map((x) => `「${x.word}」`).join("") });

  return (
    <div>
      <Sentence words={words} look={(i) => (i === token ? "ask" : i > token ? "off" : "")} arcs={arcs} onWord={setAt} label={(i) => t({ en: `Follow the token ${words[i]}`, ja: `トークン「${words[i]}」を追う` })} />
      <div className="nl-key">
        <span>
          <T en={`Where "${words[token]}" looks in block ${looking.block}:`} ja={`ブロック${looking.block}で「${words[token]}」が見ている場所：`} />
        </span>
        <span>
          <span className="tf-dash" style={{ background: toneColor(1) }} />
          <T en="head 1" ja="ヘッド1" />
        </span>
        <span>
          <span className="tf-dash" style={{ background: toneColor(2) }} />
          <T en="head 2" ja="ヘッド2" />
        </span>
        {own && <T en="mostly at itself" ja="おもに自分自身" />}
      </div>
      <div className="tf-tower">
        <div className="tf-head">
          <span>
            <T en="part" ja="部品" />
          </span>
          <span>
            <T en="what it adds" ja="足すもの" />
          </span>
          <span>
            <T en="the residual stream after it" ja="足したあとの残差ストリーム" />
          </span>
          <span>
            <T en="best guess, if the model ended here" ja="ここで終わった場合の予測" />
          </span>
        </div>
        {view.stops.map((s) => {
          const off = cut.has(s.id);
          return (
            <div key={s.id} className={["tf-stop", off ? "cut" : "", s.id === shown ? "on" : ""].join(" ")}>
              <span className="tf-name">
                {s.part === "attention" ? (
                  <button type="button" className="tf-link" onClick={() => setShown(s.id)}>
                    {t(nameOf(s))}
                  </button>
                ) : (
                  <b>{t(nameOf(s))}</b>
                )}
                {s.part === "embed" ? (
                  <small>
                    <T en={`${words.length} tokens × 16 numbers`} ja={`${words.length}トークン × 16個の数`} />
                  </small>
                ) : (
                  <button type="button" className="tf-cut" aria-pressed={off} onClick={() => toggle(s.id)}>
                    {off ? <T en="put back" ja="元に戻す" /> : <T en="cut out" ja="切り取る" />}
                  </button>
                )}
              </span>
              <span className="tf-adds">
                {s.part !== "embed" && (
                  <>
                    <i aria-hidden>+</i>
                    <Strip values={s.adds} max={1.6} />
                  </>
                )}
              </span>
              <span className="tf-stream">
                <i aria-hidden>=</i>
                <Strip values={s.stream} max={1.6} />
              </span>
              <span className="tf-guess">
                {s.best.map((b, i) => (
                  <span key={i} style={{ opacity: 0.45 + 0.55 * Math.min(1, b.p * 2) }}>
                    <b>{b.word}</b> {percent(b.p)}
                  </span>
                ))}
              </span>
            </div>
          );
        })}
      </div>
      <Readout>
        {cut.size === 0 ? (
          <T
            en={`At the start the vector is only the word "${words[token]}" and its place, so ${start === words[token] ? "the guess is the word itself" : `the guess, "${start}", comes from these two alone`}. The parts add to it one after another, and the model ends with ${list(view.end)}. No training sentence had this pair of place and person.`}
            ja={`最初のベクトルには、「${words[token]}」という単語とその位置しか入っていないので、${start === words[token] ? "予測も同じ単語になります" : `予測の「${start}」も、この2つだけから出たものです`}。そこに部品が順に情報を足していき、最後の予測は${list(view.end)}になりました。この場所と人の組み合わせは、学習用の文に一度も出てきません。`}
          />
        ) : view.kept ? (
          <T en={`The answer hardly changes, still ${list(view.end)}. For this token the model does not need what you cut out.`} ja={`答えはほとんど変わらず、${list(view.end)}のままです。このトークンの予測に、切り取った部品は必要ないようです。`} />
        ) : (
          <T
            en={`Without ${plural(cut.size, "it", "them")} the model ends with ${list(view.end)}, instead of ${list(view.normal)}. The ${plural(cut.size, "part you cut out was", "parts you cut out were")} adding something this answer needed.`}
            ja={`切り取ると、最後の予測は${list(view.normal)}から${list(view.end)}に変わりました。切り取った部品は、この答えに必要な情報を足していたのです。`}
          />
        )}
      </Readout>
    </div>
  );
}
