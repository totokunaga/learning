import katex from "katex";
import "katex/dist/katex.min.css";
import { splitMath } from "./split";

/** Text with KaTeX math in it, as described in `split.ts`. */
export function MathText({ text }: { text: string }) {
  return (
    <>
      {splitMath(text).map((s, i) =>
        s.kind === "text" ? (
          s.text
        ) : (
          <span
            key={i}
            className={s.display ? "math-display" : "math-inline"}
            dangerouslySetInnerHTML={{ __html: katex.renderToString(s.tex, { displayMode: s.display, throwOnError: false, output: "htmlAndMathml" }) }}
          />
        ),
      )}
    </>
  );
}
