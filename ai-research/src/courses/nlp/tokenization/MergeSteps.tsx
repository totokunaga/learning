import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { T, useLang, useT } from "../../../i18n";
import { Readout, Stats, plural, toneColor } from "../../../components/viz";
import { mergeAll, pairCounts, pieceCount, ranksOf, split, type Pair } from "./bpe";
import { TOY, UNSEEN } from "./toy";

const spring = { type: "spring", stiffness: 260, damping: 28 } as const;
const SHOWN = 6;

/** A word as pieces. A piece keeps its place in the word as its key, so two pieces that join slide into one. */
function Pieces({ symbols, lit }: { symbols: readonly string[]; lit?: Pair }) {
  let at = 0;
  return (
    <span className="tk-pieces">
      <AnimatePresence mode="popLayout" initial={false}>
        {symbols.map((s, i) => {
          const start = at;
          at += s.length;
          const on = lit && ((s === lit.a && symbols[i + 1] === lit.b) || (s === lit.b && symbols[i - 1] === lit.a));
          return (
            <motion.span key={start} layout transition={spring} exit={{ opacity: 0 }} className={`tk-piece ${on ? "on" : ""} ${s.length > 1 ? "joined" : ""}`}>
              {s}
            </motion.span>
          );
        })}
      </AnimatePresence>
    </span>
  );
}

export function MergeSteps() {
  const t = useT();
  const lang = useLang();
  const [state, setState] = useState<{ lang: string; merges: readonly Pair[] }>({ lang, merges: [] });
  // The two languages have different texts, so a language switch starts over.
  const merges = state.lang === lang ? state.merges : [];
  const setMerges = (m: readonly Pair[]) => setState({ lang, merges: m });

  const words = merges.reduce((w, m) => mergeAll(w, m.a, m.b), TOY[lang]);
  const before = merges.slice(0, -1).reduce((w, m) => mergeAll(w, m.a, m.b), TOY[lang]);
  const pairs = pairCounts(words);
  const best = pairs[0];
  const letters = new Set(TOY[lang].flatMap((w) => w.symbols)).size;
  const last = merges.at(-1);
  const bestBefore = pairCounts(before)[0];
  const ranks = ranksOf(merges);

  return (
    <div>
      <div className="nl-two">
        <div>
          <p className="nl-cap">
            <T en="The text, with how often each word appears" ja="文章に出てくる単語と、その回数" />
          </p>
          <ul className="tk-words">
            {words.map((w, i) => (
              <li key={i}>
                <Pieces symbols={w.symbols} lit={best} />
                <span className="tk-times">× {w.count}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="nl-cap">
            <T en="Neighbors, counted. Click one to join it." ja="隣り合う組と、その回数（クリックでくっつける）" />
          </p>
          <div className="tk-pairs">
            {pairs.slice(0, SHOWN).map((p) => (
              <button key={`${p.a}|${p.b}`} type="button" className="tk-pair" onClick={() => setMerges([...merges, p])} aria-label={t({ en: `Join ${p.a} and ${p.b}, seen ${p.count} ${plural(p.count, "time")}`, ja: `${p.a}と${p.b}をくっつける（${p.count}回）` })}>
                <span className="tk-pair-name">
                  <b>{p.a}</b>
                  <b>{p.b}</b>
                </span>
                <span className="tk-track">
                  <motion.span initial={false} animate={{ width: `${(p.count / pairs[0]!.count) * 100}%` }} transition={spring} style={{ background: toneColor(p.count === best!.count ? 2 : 1) }} />
                </span>
                <span className="tk-count">{p.count}</span>
              </button>
            ))}
            {pairs.length === 0 && <T en="Every word is one piece now." ja="すべての単語が、1つのかけらになりました。" />}
          </div>
        </div>
      </div>
      <div className="controls">
        <button type="button" className="btn primary" disabled={!best} onClick={() => best && setMerges([...merges, best])}>
          <T en="Join the most common pair" ja="いちばん多い組をくっつける" />
        </button>
        <button type="button" className="btn" disabled={!merges.length} onClick={() => setMerges(merges.slice(0, -1))}>
          <T en="Undo" ja="1つ戻す" />
        </button>
        <button type="button" className="btn" disabled={!merges.length} onClick={() => setMerges([])}>
          <T en="Start over" ja="最初から" />
        </button>
      </div>
      <div className="tk-unseen">
        <p className="nl-cap">
          <T en="Words that are not in the text, cut with the pieces so far" ja="文章に出てこない単語を、いまのかけらで分けると" />
        </p>
        {UNSEEN[lang].map((w) => (
          <Pieces key={w} symbols={split([...w], ranks)} />
        ))}
      </div>
      <Stats
        items={[
          { name: { en: "Vocabulary: letters + joined pieces", ja: "語彙：文字＋くっつけたかけら" }, value: `${letters} + ${merges.length} = ${letters + merges.length}` },
          { name: { en: "Pieces needed to write the text", ja: "文章全体を書くのに必要なかけらの数" }, value: pieceCount(words) },
        ]}
      />
      <Readout>
        {!last || !bestBefore ? (
          <T en="Every word is still cut into single letters. Orange marks the most common pair of neighbors." ja="どの単語も、まだ1文字ずつに分かれています。オレンジは、隣り合う組のうちいちばん多いものです。" />
        ) : last.count === bestBefore.count ? (
          <T
            en={`"${last.a}" and "${last.b}" stood next to each other ${last.count} ${plural(last.count, "time")}, so joining them saves ${last.count} ${plural(last.count, "piece")}. No other pair would have saved more.`}
            ja={`「${last.a}」と「${last.b}」は${last.count}回隣り合っていたので、くっつけるとかけらが${last.count}個減ります。これより多く減らせる組は、ほかにありません。`}
          />
        ) : (
          <T
            en={`Joining "${last.a}" and "${last.b}" saves only ${last.count} ${plural(last.count, "piece")}. "${bestBefore.a}" and "${bestBefore.b}" would have saved ${bestBefore.count} with the same one new entry in the vocabulary.`}
            ja={`「${last.a}」と「${last.b}」をくっつけても、減るかけらは${last.count}個だけです。「${bestBefore.a}」と「${bestBefore.b}」なら、語彙に加えるのは同じ1つでも、${bestBefore.count}個減らせました。`}
          />
        )}
      </Readout>
    </div>
  );
}
