import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { T, useT, type Bi } from "../../../i18n";
import { Stage, useTicker } from "../../../components/ui";
import { ARTICLES } from "./articles";
import { diffWords, keptShare } from "./diff";

type Mode = "1789" | "both" | "1791";

const MODES: readonly { mode: Mode; label: Bi }[] = [
  { mode: "1789", label: { en: "1789", ja: "1789年" } },
  { mode: "both", label: { en: "What she changed", ja: "変えたところ" } },
  { mode: "1791", label: { en: "1791", ja: "1791年" } },
];

const TITLES: Record<"1789" | "1791", Bi> = {
  "1789": { en: "Rights of Man and of the Citizen, 1789", ja: "人間と市民の権利の宣言（1789年）" },
  "1791": { en: "Rights of Woman and of the Female Citizen, 1791", ja: "女性および女性市民の権利宣言（1791年）" },
};

/** What to notice in each article, by article number. */
const NOTICE: Record<number, Bi> = {
  1: {
    en: "One word decides who is included. De Gouges invents no new right here. She names woman, then copies the rest.",
    ja: "だれがふくまれるかを決めるのは、たった1語です。ド・グージュはここで新しい権利を考え出してはいません。「女性」と名指しし、あとはそのまま写しています。",
  },
  2: {
    en: "She writes \"woman and man\" where 1789 wrote \"man\", and puts \"above all\" before resistance to oppression.",
    ja: "1789年に「人（男性）」とあったところを「女性と男性」とし、圧政への抵抗の前に「なによりも」と書き加えています。",
  },
  6: {
    en: "Where 1789 wrote \"all citizens\", she writes female and male citizens, twice. Making the law and holding office would then be open to women.",
    ja: "1789年が「すべての市民」と書いたところに、彼女は女性市民と男性市民と、2度書いています。そうすれば、法をつくることも公職につくことも、女性に開かれることになります。",
  },
  10: {
    en: "The 1789 article protected religious opinions. She turns it into her best-known line: if a woman can be sent to the scaffold, she must be allowed to speak from the platform of the assembly.",
    ja: "1789年の条文は宗教上の意見を守るものでした。彼女はそれを、いちばん有名な一節に変えます。女性が処刑台に送られることがあるなら、議会の演壇で話すことも認められるべきだ、と。",
  },
  11: {
    en: "Freedom of speech becomes a mother's right to name her child's father without shame forcing her to keep quiet. The rights of man were about public life; she writes about the family too.",
    ja: "言論の自由が、母親が恥のために黙らされることなく、子の父親を名指しできる権利に変わります。人権宣言は公の生活についての宣言でしたが、彼女は家族のことまで書きました。",
  },
  13: {
    en: "Women pay taxes and do hard labor like men, she argues, so they must have the same share of posts, honors, and trades.",
    ja: "女性も男性と同じように税をはらい、つらい労働をしているのだから、職や名誉や商売も同じだけ分けあうべきだ、と彼女は主張します。",
  },
};

export function Declarations() {
  const t = useT();
  const [n, setN] = useState(1);
  const [mode, setMode] = useState<Mode>("1789");
  const [playing, setPlaying] = useState(false);
  const article = ARTICLES.find((a) => a.n === n)!;
  const pieces = useMemo(() => diffWords(article.y1789.original, article.y1791.original), [article]);
  const kept = Math.round(keptShare(pieces) * 100);

  useTicker(playing, 1600, () => {
    if (mode === "1789") setMode("both");
    else {
      setMode("1791");
      setPlaying(false);
    }
  });
  const rewrite = () => {
    setMode("1789");
    setPlaying(true);
  };
  const choose = (k: number) => {
    setN(k);
    setPlaying(false);
    setMode("1789");
  };

  let changedSoFar = 0;
  return (
    <Stage
      title={{ en: "Two declarations, article by article", ja: "2つの宣言を条文ごとに" }}
      hint={{
        en: "Pick an article and press \"Rewrite it\" to watch 1789 turn into 1791. Struck-out words are the ones she dropped, highlighted words the ones she added.",
        ja: "条文を選んで「書きかえる」を押すと、1789年の文が1791年の文に変わっていきます。線で消された語は彼女が外した語、色のついた語は書き加えた語です。",
      }}
    >
      <div className="ri-articles" role="radiogroup" aria-label={t({ en: "Article", ja: "条文" })}>
        {ARTICLES.map((a) => (
          <button
            key={a.n}
            type="button"
            role="radio"
            aria-checked={a.n === n}
            className={a.n === n ? "btn primary" : "btn"}
            onClick={() => choose(a.n)}
          >
            <T en={`Article ${a.n}`} ja={`第${a.n}条`} />
          </button>
        ))}
      </div>
      <div className="ri-modes">
        <div role="radiogroup" aria-label={t({ en: "Text shown", ja: "表示する文" })} className="ri-mode-group">
          {MODES.map((m) => (
            <button
              key={m.mode}
              type="button"
              role="radio"
              aria-checked={mode === m.mode}
              className={mode === m.mode ? "btn primary" : "btn"}
              onClick={() => {
                setPlaying(false);
                setMode(m.mode);
              }}
            >
              <T {...m.label} />
            </button>
          ))}
        </div>
        <button type="button" className="btn" onClick={rewrite} disabled={playing}>
          <T en="▶ Rewrite it" ja="▶ 書きかえる" />
        </button>
      </div>

      <div className="ri-decl">
        <div className="ri-decl-head">{mode === "1791" ? t(TITLES["1791"]) : mode === "1789" ? t(TITLES["1789"]) : t({ en: "Changes from 1789 to 1791", ja: "1789年から1791年への変更" })}</div>
        <p className={`ri-text ${mode === "both" ? "marking" : mode === "1791" ? "final" : ""}`} lang="fr">
          {pieces.map((p, i) => {
            if (p.kind === "same") return <span key={i}>{mode === "1789" ? p.older : p.text}</span>;
            const show = p.kind === "added" ? mode !== "1789" : mode !== "1791";
            const order = changedSoFar++;
            return (
              <AnimatePresence key={i} initial={false}>
                {show && (
                  <motion.span
                    className={`ri-${p.kind}`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.35, delay: p.kind === "added" ? order * 0.07 : 0 }}
                  >
                    {p.text}
                  </motion.span>
                )}
              </AnimatePresence>
            );
          })}
        </p>
      </div>

      <div className="ri-trans">
        {(mode === "both" ? (["1789", "1791"] as const) : ([mode] as const)).map((y) => (
          <p key={y}>
            <span className="ri-trans-year">{y}</span>
            <T {...article[y === "1789" ? "y1789" : "y1791"]} />
          </p>
        ))}
      </div>

      <div className="ri-notice">
        <span className="ri-kept">
          <strong>{kept}%</strong>
          <T en=" of the words in her article come straight from 1789." ja="：彼女の条文のうち、1789年からそのまま写した語の割合" />
        </span>
        <AnimatePresence mode="wait" initial={false}>
          <motion.p key={n} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
            <T {...NOTICE[n]!} />
          </motion.p>
        </AnimatePresence>
      </div>
    </Stage>
  );
}
