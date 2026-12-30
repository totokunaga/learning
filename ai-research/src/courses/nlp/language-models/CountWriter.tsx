import { useMemo, useState } from "react";
import { T, useLang, type Bi } from "../../../i18n";
import { Bars, Readout, Slider, Stats, percent, plural, useTicker } from "../../../components/viz";
import { rng } from "../../../lib/math";
import { BOOK, isWord, pieces } from "../shared/corpus";
import { copiedRuns, countNGrams, follow, onlyOneChoice, write } from "./ngram";

const LENGTH = 60;
const COPIED = 8;
const FIRST: Bi = { en: "alice", ja: "杜子春" };
const NO_SPACE_BEFORE = new Set([".", ",", "!", "?", ";", ":", ")"]);

export function CountWriter() {
  const lang = useLang();
  const [n, setN] = useState(2);
  const [seed, setSeed] = useState(1);
  const [shown, setShown] = useState(LENGTH + 1);
  const book = useMemo(() => pieces[lang](BOOK[lang]), [lang]);
  const model = useMemo(() => countNGrams(book, n), [book, n]);
  const text = useMemo(() => write(model, [FIRST[lang]], LENGTH, rng(seed * 10 + n)), [model, lang, seed, n]);
  const runs = useMemo(() => copiedRuns(text, book), [text, book]);
  const single = useMemo(() => onlyOneChoice(model), [model]);
  useTicker(shown < text.length, 45, () => setShown((s) => s + 1));

  const soFar = text.slice(0, shown);
  const context = soFar.slice(Math.max(0, soFar.length - (n - 1)));
  const next = follow(model, soFar);
  const longest = Math.max(...runs);
  const restart = () => setShown(1);

  return (
    <div>
      <Slider
        label={{ en: "n, the length of the word groups", ja: "n（単語のまとまりの長さ）" }}
        value={n}
        min={1}
        max={6}
        step={1}
        onChange={(v) => {
          setN(v);
          restart();
        }}
      />
      <div className="controls">
        <button
          type="button"
          className="btn primary"
          onClick={() => {
            setSeed(seed + 1);
            restart();
          }}
        >
          <T en="Write another text" ja="別の文章を書く" />
        </button>
        <button type="button" className="btn" disabled={shown >= text.length} onClick={() => setShown(text.length)}>
          <T en="Skip to the end" ja="最後まで飛ばす" />
        </button>
      </div>
      <p className="lm-text" aria-live="off">
        {text.map((w, i) => (
          <span key={i} style={{ opacity: i < shown ? 1 : 0 }}>
            {lang === "en" && i > 0 && !NO_SPACE_BEFORE.has(w) ? " " : ""}
            <span className={[runs[i]! >= COPIED ? "lm-copied" : "", i >= shown - (n - 1) && i < shown ? "lm-context" : ""].join(" ")}>{w}</span>
          </span>
        ))}
      </p>
      <div className="nl-key">
        <span>
          <span className="lm-copied">
            <T en="like this" ja="この印" />
          </span>
          <T en={`copied from the book, ${COPIED} or more words in a row`} ja={`本からそのまま写した部分（${COPIED}語以上の連続）`} />
        </span>
        {n > 1 && (
          <span>
            <span className="lm-context">
              <T en="like this" ja="この印" />
            </span>
            <T en="the words the model looks at now" ja="モデルがいま見ている単語" />
          </span>
        )}
      </div>
      <div className="nl-two lm-gap">
        <div>
          <p className="nl-cap">
            {n === 1 ? (
              <T en="Every word of the book, most common first" ja="本に出てくる単語（多い順）" />
            ) : (
              <T en={`What followed "${context.join(" ")}" in the book`} ja={`本の中で「${context.join("")}」の次に来た単語`} />
            )}
          </p>
          <Bars bars={next.slice(0, 5).map((x) => ({ id: x.word, name: x.word, value: x.p, tone: isWord(x.word) ? 1 : 4 }))} max={1} format={(v) => percent(v, v < 0.1 ? 1 : 0)} />
          {next.length > 5 && (
            <p className="nl-note">
              <T en={`and ${(next.length - 5).toLocaleString("en")} other ${plural(next.length - 5, "word")}`} ja={`ほかに${(next.length - 5).toLocaleString("en")}語`} />
            </p>
          )}
        </div>
        <Stats
          items={[
            { name: { en: "contexts with only one known next word", ja: "次の単語が1つしか知られていない文脈" }, value: percent(single) },
            { name: { en: "longest stretch copied", ja: "そのまま写した最長の部分" }, value: <T en={`${longest} ${plural(longest, "word")}`} ja={`${longest}語`} /> },
          ]}
        />
      </div>
      <Readout>
        {n === 1 ? (
          <T en="With n = 1 the model looks at nothing. It draws common words more often, and the result is a pile of words." ja="n = 1では、モデルは前の単語をまったく見ません。よく出る単語を多めに選ぶだけなので、単語をばらまいたような文章になります。" />
        ) : n === 2 ? (
          <T en="Each pair of neighbors makes sense, but the sentence forgets where it was going after one word." ja="隣り合う2語はつながりますが、1語前までしか覚えていないので、文全体の意味は通りません。" />
        ) : n === 3 ? (
          <T en="Short stretches now read like the book. More than three quarters of the contexts have only one known next word, so the model often has no choice." ja="短い部分なら、本の文章のように読めます。文脈の4分の3以上では、次の単語が1つしか知られていないので、モデルに選択の余地はあまりありません。" />
        ) : (
          <T
            en={`It reads well because it is the book. In ${percent(single)} of the contexts only one next word is known, so the model mostly repeats what came next in the book.`}
            ja={`うまく読めるのは、本そのものだからです。文脈の${percent(single)}では次の単語が1つしか知られていないので、モデルはたいてい、本で次に来た単語をそのまま繰り返しています。`}
          />
        )}
      </Readout>
    </div>
  );
}
