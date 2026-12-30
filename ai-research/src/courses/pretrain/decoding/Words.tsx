import { useT, type Lang } from "../../../i18n";
import { END, followed, type WordModel } from "./lm";
import { repeated } from "./search";

const TIGHT = /^[.,!?;:)]$/;

/**
 * A written text after its two starting words. `tail` marks words that never followed the two words before them in the
 * book. `repeat` marks words in a run of four that already appeared earlier in the text.
 */
export function Words({ lang, model, start, words, marks }: { lang: Lang; model: WordModel; start: readonly string[]; words: readonly string[]; marks: "tail" | "repeat" }) {
  const t = useT();
  const flags = marks === "repeat" ? repeated(words) : words.map((w, i) => !followed(model, [...start, ...words.slice(0, i)], w));
  const all = [...start, ...words];
  const gap = (i: number) => (lang === "ja" || i === 0 || TIGHT.test(all[i]!) || all[i - 1] === "(" ? "" : " ");
  return (
    <>
      <p className="dec-text" lang={lang}>
        {all.map((w, i) => {
          const mine = i - start.length;
          const cls = mine < 0 ? "dec-start" : flags[mine] ? `dec-${marks}` : undefined;
          return (
            <span key={i}>
              {gap(i)}
              {w === END ? <span className="dec-end">{END}</span> : <span className={cls}>{w}</span>}
            </span>
          );
        })}
      </p>
      <p className="pre-note">
        {marks === "tail"
          ? t({ en: "Bold: the starting words. Dotted underline: a word that never followed the two words before it in the book.", ja: "太字は書き出しの語です。点線の下線は、本の中で直前の2語のあとに一度も出なかった語です。" })
          : t({ en: "Bold: the starting words. Shaded and underlined: part of a run of four words that already appeared earlier in this text.", ja: "太字は書き出しの語です。網かけと下線は、この文章の中ですでに出た4語の並びの一部です。" })}
      </p>
    </>
  );
}
