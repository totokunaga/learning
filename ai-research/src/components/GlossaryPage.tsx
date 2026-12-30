import { useState } from "react";
import { entries } from "../courses";
import { termsOf } from "../glossary";
import { LANGS, T, useT } from "../i18n";

/** Every term in the course, grouped by the page that explains it. Search looks in both languages. */
export function GlossaryPage() {
  const t = useT();
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const groups = entries
    .map((e) => ({ e, words: termsOf(e.hash).filter((w) => LANGS.some((l) => w.term[l].toLowerCase().includes(q) || w.def[l].toLowerCase().includes(q))) }))
    .filter((g) => g.words.length > 0);

  return (
    <>
      <header className="lesson-header">
        <h1>
          <span aria-hidden>📖</span> <T en="Glossary" ja="用語集" />
        </h1>
        <p className="lesson-tagline">
          <T en="Every term in the course, with the page that explains it" ja="コースに出てくるすべての用語と、それを説明しているページ" />
        </p>
      </header>
      <input
        type="search"
        className="gloss-search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={t({ en: "Search for a term", ja: "用語を検索" })}
        aria-label={t({ en: "Search for a term", ja: "用語を検索" })}
      />
      {groups.length === 0 && (
        <p>
          <T en="No term matches. Try a shorter word." ja="当てはまる用語がありません。もっと短い言葉で試してみましょう。" />
        </p>
      )}
      {groups.map(({ e, words }) => (
        <section key={e.hash} className="key-terms">
          <div className="key-terms-title">
            {e.phase}.{e.n} {t(e.sub.title)}
            <a className="gloss-home" href={`#${e.hash}`}>
              <T en="Open the page" ja="ページを開く" />
            </a>
          </div>
          <dl>
            {words.map((w) => (
              <div key={w.id} className="key-term">
                <dt>{t(w.term)}</dt>
                <dd>{t(w.def)}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </>
  );
}
