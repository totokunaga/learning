import { useMemo, useState } from "react";
import { T, useLang, useT } from "../../../i18n";
import { Bars, Readout, Slider, type Tone } from "../../../components/viz";
import { range } from "../../../lib/math";
import { has } from "../embeddings/vectors";
import { Sentence } from "../shared/Sentence";
import { EXPERTS, loads, makeRouter, route, typical } from "./router";

/** English words, because the vectors are English. */
const SAMPLES: readonly { id: string; ja: string }[] = [
  { id: "my mother said the price was too high", ja: "母は、値段が高すぎると言った" },
  { id: "soldiers entered the city last night", ja: "昨夜、兵士たちが町に入った" },
  { id: "he came back because his father was here", ja: "父親がここにいたので、彼は戻ってきた" },
];
const LIST = new Intl.ListFormat("en");
const toneOf = (e: number) => ((e % 5) + 1) as Tone;
/** The tones repeat after five, so every expert also has a letter. */
const letter = (e: number) => String.fromCharCode(65 + e);

export function RouteStage() {
  const t = useT();
  const lang = useLang();
  const [text, setText] = useState(SAMPLES[0]!.id);
  const [k, setK] = useState(2);
  const [at, setAt] = useState(1);
  const router = useMemo(() => makeRouter(), []);
  const meaning = SAMPLES.find((s) => s.id === text)?.ja;
  const names = useMemo(() => typical(router, 4), [router]);
  const load = useMemo(() => loads(router, k), [router, k]);
  const words = text.toLowerCase().match(/[a-z']+/g)?.slice(0, 14) ?? [];
  const known = words.map((w) => has(w));
  const routes = useMemo(() => words.map((w) => (has(w) ? route(router, w, k) : null)), [router, k, text]);
  const picked = Math.min(at, words.length - 1);
  const now = routes[picked];
  const [most, least] = [Math.max(...load), Math.min(...load)];

  return (
    <div>
      <div className="viz-choice" role="group" aria-label={t({ en: "Sentences", ja: "文の例" })}>
        {SAMPLES.map(({ id: s }) => (
          <button
            key={s}
            type="button"
            className={s === text ? "viz-pill on" : "viz-pill"}
            onClick={() => {
              setText(s);
              setAt(1);
            }}
          >
            {s}
          </button>
        ))}
      </div>
      <label className="mo-input">
        <T en="or type your own, in English" ja="または、英語で入力" />
        <input value={text} maxLength={90} onChange={(e) => setText(e.target.value)} />
      </label>
      {lang === "ja" && meaning && <p className="nl-note">意味：{meaning}</p>}
      <Slider label={{ en: "experts per word (k)", ja: "1語あたりのエキスパートの数（k）" }} value={k} min={1} max={EXPERTS} step={1} onChange={setK} />
      <Sentence tight words={words} look={(i) => (!known[i] ? "off" : i === picked ? "ask" : "")} onWord={setAt} label={(i) => t({ en: `Route the word ${words[i]}`, ja: `「${words[i]}」の行き先を見る` })} />
      <div className="mo-experts">
        {range(EXPERTS).map((e) => {
          const share = now?.picked.find((p) => p.expert === e)?.share;
          return (
            <div key={e} className={share === undefined ? "mo-expert" : "mo-expert on"} style={{ borderColor: share === undefined ? undefined : `var(--s${toneOf(e)})` }}>
              <p>
                <b style={{ background: `var(--s${toneOf(e)})` }}>{letter(e)}</b>
                <span>{share === undefined ? "" : `× ${share.toFixed(2)}`}</span>
              </p>
              <small>{names[e]!.join(", ")}…</small>
              <div className="mo-got">
                {words.map((w, i) => (routes[i]?.picked.some((p) => p.expert === e) ? <span key={i} className={i === picked ? "me" : ""}>{w}</span> : null))}
              </div>
            </div>
          );
        })}
      </div>
      <div className="nl-two mo-letters">
        <div>
          <p className="nl-cap">
            <T en={`What the router says about "${words[picked] ?? ""}"`} ja={`「${words[picked] ?? ""}」についてのルーターの確率`} />
          </p>
          <Bars bars={range(EXPERTS).map((e) => ({ id: String(e), name: letter(e), value: now?.chances[e] ?? 0, tone: toneOf(e), off: !now?.picked.some((p) => p.expert === e) }))} max={1} format={(v) => `${Math.round(v * 100)}%`} />
        </div>
        <div>
          <p className="nl-cap">
            <T en="Load, if all 2,078 words of the table came in" ja="表にある2,078語をすべて送った場合の負荷" />
          </p>
          <Bars bars={load.map((v, e) => ({ id: String(e), name: letter(e), value: v, tone: toneOf(e) }))} max={Math.max(0.3, most)} format={(v) => `${(v * 100).toFixed(1)}%`} />
        </div>
      </div>
      <Readout>
        {!now ? (
          <T en="This word is not among the 2,078 words of the table. Pick another one." ja="この単語は、表にある2,078語に入っていません。ほかの単語を選んでみましょう。" />
        ) : k === EXPERTS ? (
          <T en="Every expert works on every word. That is an ordinary dense model with a lot of extra work." ja="すべてのエキスパートが、すべての単語を計算しています。これでは、余分な計算が多い、ふつうの密なモデルと同じです。" />
        ) : (
          <T
            en={`"${words[picked]}" goes to ${LIST.format(now.picked.map((p) => letter(p.expert)))}, so ${k} of ${EXPERTS} experts ${k === 1 ? "works" : "work"} on it and the others skip it. Over the whole table, the busiest expert gets ${(most / least).toFixed(1)} times as much as the quietest.`}
            ja={`「${words[picked]}」は${now.picked.map((p) => letter(p.expert)).join("と")}に送られます。${EXPERTS}つのうち${k}つだけがこの単語を計算し、残りは何もしません。表全体では、いちばん忙しいエキスパートに、いちばん暇なエキスパートの${(most / least).toFixed(1)}倍の単語が届きます。`}
          />
        )}
      </Readout>
    </div>
  );
}
