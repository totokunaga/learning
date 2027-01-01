import type { Reading } from "../courses/types";
import { T, useT } from "../i18n";

/** The papers and book chapters behind a page, each with what to look for in it. */
export function ReadingList({ reading }: { reading: readonly Reading[] }) {
  const t = useT();
  return (
    <section className="reading">
      <h2>
        <T en="Read the original" ja="原典を読む" />
      </h2>
      <p className="reading-lead">
        <T
          en="Researchers learn from the papers themselves. On a first reading, look at the figures and the one thing named here, and skip what you cannot follow yet."
          ja="研究者は、論文そのものから学びます。最初は、図と、ここに挙げた見どころだけを追い、まだわからないところは飛ばしてかまいません。"
        />
      </p>
      <ul className="reading-list">
        {reading.map((r) => (
          <li key={r.url}>
            <a href={r.url} target="_blank" rel="noreferrer" lang="en">
              {r.work}
            </a>
            <div className="reading-by">
              {t(r.by)} · {r.year}
            </div>
            <div>{t(r.why)}</div>
          </li>
        ))}
      </ul>
    </section>
  );
}
