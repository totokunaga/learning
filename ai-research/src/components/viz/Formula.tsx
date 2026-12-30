import katex from "katex";
import "katex/dist/katex.min.css";
import { useMemo, type ReactNode } from "react";
import { T, useT, type Bi } from "../../i18n";

/** Inline math: `<Tex tex="x_i^2" />`. */
export function Tex({ tex, block = false }: { tex: string; block?: boolean }) {
  const html = useMemo(() => katex.renderToString(tex, { displayMode: block, throwOnError: true }), [tex, block]);
  return <span dangerouslySetInnerHTML={{ __html: html }} />;
}

/** An equation, the same thing said in words, and what each symbol means. Never show an equation without these. */
export function Formula({ tex, say, parts }: { tex: string; say: Bi<ReactNode>; parts: readonly { tex: string; means: Bi<ReactNode> }[] }) {
  const t = useT();
  return (
    <figure className="formula">
      <div className="formula-math">
        <Tex tex={tex} block />
      </div>
      <figcaption>
        <p>
          <b>
            <T en="In words" ja="言葉で言うと" />
          </b>{" "}
          {t(say)}
        </p>
        <dl>
          {parts.map((p) => (
            <div key={p.tex}>
              <dt>
                <Tex tex={p.tex} />
              </dt>
              <dd>{t(p.means)}</dd>
            </div>
          ))}
        </dl>
      </figcaption>
    </figure>
  );
}
