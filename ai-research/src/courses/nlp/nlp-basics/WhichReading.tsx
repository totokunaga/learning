import { useState } from "react";
import { motion } from "motion/react";
import { T, useLang, useT, type Bi } from "../../../i18n";
import { Choice, Readout } from "../../../components/viz";
import { Sentence, type Arc } from "../shared/Sentence";
import { CASES, ICONS, judge, linkMoves, type CaseId, type Side } from "./readings";

const NAMES = Object.fromEntries(CASES.map((c) => [c.id, c.name])) as Record<CaseId, Bi>;

export function WhichReading() {
  const t = useT();
  const lang = useLang();
  const [id, setId] = useState<CaseId>("pronoun");
  const [slot, setSlot] = useState<Side | null>(null);
  const [picked, setPicked] = useState<Side | null>(null);
  const c = CASES.find((x) => x.id === id)!;
  const words = t(c.words);
  const ask = t(c.ask);
  const at = words.indexOf(null);
  const filler = slot === null ? null : t(c.fillers)[slot];
  const verdict = judge(filler, picked);

  const arcs: Arc[] = [];
  if (picked !== null) arcs.push({ from: ask, to: t(c.readings[picked].to), tone: verdict === "wrong" ? 5 : 1 });
  else if (verdict === "open") new Set(c.readings.map((r) => t(r.to))).forEach((to) => arcs.push({ from: ask, to, tone: 1, dashed: true, weight: 0.3 }));

  return (
    <div>
      <Choice
        label={{ en: "Puzzle", ja: "問題" }}
        options={NAMES}
        value={id}
        onChange={(v) => {
          setId(v);
          setSlot(null);
          setPicked(null);
        }}
      />
      <Sentence words={words.map((w) => w ?? filler?.text ?? "?")} arcs={arcs} look={(i) => (i === at && i !== ask ? "key" : i === ask ? "ask" : "")} />
      <div className="viz-choice" role="group" aria-label={t({ en: "The changing word", ja: "変わる言葉" })}>
        <span className="viz-choice-label">
          <T en="Put in" ja="入れる言葉" />
        </span>
        {([null, 0, 1] as const).map((s) => (
          <button key={String(s)} type="button" className={s === slot ? "viz-pill on" : "viz-pill"} aria-pressed={s === slot} onClick={() => setSlot(s)}>
            {s === null ? <T en="hide it" ja="隠す" /> : t(c.fillers)[s].text}
          </button>
        ))}
      </div>
      <p className="nl-cap">{t(c.question)}</p>
      <div className="nb-cards">
        {c.readings.map((r, i) => {
          const on = picked === i;
          const state = on ? (verdict === "wrong" ? "wrong" : verdict === "right" ? "right" : "on") : "";
          return (
            <motion.button
              key={`${id}-${i}`}
              type="button"
              className={`nb-card ${state}`}
              aria-pressed={on}
              animate={{ x: state === "wrong" ? [0, -6, 6, -4, 4, 0] : 0 }}
              transition={{ duration: 0.35 }}
              onClick={() => setPicked(on ? null : (i as Side))}
            >
              <span className="nb-icon" aria-hidden>
                {ICONS[lang][id]?.[i] ?? r.icon}
              </span>
              <span>{t(r.says)}</span>
              <b className="nb-mark">{state === "right" ? "✓" : state === "wrong" ? "✗" : ""}</b>
            </motion.button>
          );
        })}
      </div>
      <Readout>
        {verdict === "open" &&
          (picked === null ? (
            <T en="One word is hidden, and both readings make sense. The sentence alone does not decide." ja="言葉が1つ隠れていて、どちらの読み方でも意味が通ります。この文だけでは決められません。" />
          ) : (
            <T en="You may be right, but nothing in the sentence proves it. Put in a word and see." ja="合っているかもしれませんが、文の中に証拠がありません。言葉を入れて確かめましょう。" />
          ))}
        {verdict === "ask" && <T en="Now choose the reading that makes sense." ja="意味が通る読み方を選びましょう。" />}
        {verdict === "right" && (
          <>
            <T en="Most readers choose this too. " ja="ほとんどの人が、この読み方を選びます。" />
            {t(c.because[slot!])}
          </>
        )}
        {verdict === "wrong" && (
          <T
            en={`With "${filler!.text}" this reading no longer makes sense. One word changed, and ${linkMoves(c, lang) ? "the link has to move" : `the meaning of "${words[ask]}" has to change`}.`}
            ja={`「${filler!.text}」が入ると、この読み方では意味が通りません。言葉が1つ変わっただけで、${linkMoves(c, lang) ? "つながる相手" : `「${words[ask]}」の意味`}が変わるのです。`}
          />
        )}
      </Readout>
    </div>
  );
}
