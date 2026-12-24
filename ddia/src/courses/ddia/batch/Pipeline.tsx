import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { T, useT, type Bi } from "../../../i18n";
import { COMMANDS, HEAD_LINES, LOG, runPipeline, shown, type Command, type Field } from "./shell";

const CODE: Record<Command, (f: Field) => string> = {
  cat: () => "cat access.log",
  awk: (f) => `awk '{print $${f}}'`,
  sort: () => "sort",
  uniq: () => "uniq -c",
  sortn: () => "sort -r -n",
  head: () => `head -n ${HEAD_LINES}`,
};

const AWK_FIELD: Record<Field, Bi> = {
  1: { en: "$1 is the 1st word, the visitor's address.", ja: "$1は1つ目の単語、つまり訪問者のアドレスです。" },
  3: { en: "$3 is the 3rd word, the page.", ja: "$3は3つ目の単語、つまりページです。" },
};

/** What each command does, and which part of a MapReduce job does the same work. */
const ROLE: Record<Command, { what: Bi; mr: Bi }> = {
  cat: { what: { en: "Read the log, one line per request.", ja: "ログを読みます。1行が1回のリクエストです。" }, mr: { en: "input", ja: "入力" } },
  awk: {
    what: { en: "Keep only one field of each line.", ja: "各行から1つの欄だけを取り出します。" },
    mr: { en: "map", ja: "mapの役" },
  },
  sort: {
    what: { en: "Sort the lines, so equal lines end up next to each other.", ja: "行を並べ替えます。同じ行がとなり合わせになります。" },
    mr: { en: "shuffle", ja: "シャッフルの役" },
  },
  uniq: {
    what: { en: "Count each run of equal lines.", ja: "となり合う同じ行の数を数えます。" },
    mr: { en: "reduce", ja: "reduceの役" },
  },
  sortn: {
    what: { en: "Sort by the count, biggest first.", ja: "数の大きい順に並べ替えます。" },
    mr: { en: "2nd job", ja: "2つ目のジョブ" },
  },
  head: { what: { en: `Keep the first ${HEAD_LINES} lines.`, ja: `最初の${HEAD_LINES}行だけを残します。` }, mr: { en: "2nd job", ja: "2つ目のジョブ" } },
};

const FIELD: Record<Field, Bi> = {
  3: { en: "Pages ($3)", ja: "ページ（$3）" },
  1: { en: "Visitors ($1)", ja: "訪問者（$1）" },
};

/** The log line with the field that awk will print picked out. */
function Highlighted({ text, field }: { text: string; field: Field }) {
  const parts = text.split(" ");
  return (
    <>
      {parts.map((p, i) => (
        <span key={i} className={i === field - 1 ? "batch-field" : undefined}>
          {i > 0 && " "}
          {p}
        </span>
      ))}
    </>
  );
}

export function Pipeline() {
  const t = useT();
  const [field, setField] = useState<Field>(3);
  const [step, setStep] = useState(0);
  const outputs = runPipeline(LOG, field);
  const rows = outputs[step]!;
  const command = COMMANDS[step]!;

  return (
    <div className="batch-pipe">
      <div className="batch-pills" role="radiogroup" aria-label={t({ en: "What to count", ja: "何を数えるか" })}>
        <span className="batch-pills-label">
          <T en="Count" ja="数えるもの" />
        </span>
        {([3, 1] as const).map((f) => (
          <button key={f} type="button" role="radio" aria-checked={f === field} className={f === field ? "batch-pill on" : "batch-pill"} onClick={() => setField(f)}>
            {t(FIELD[f])}
          </button>
        ))}
      </div>

      <ol className="batch-cmds">
        {COMMANDS.map((c, i) => (
          <li key={c}>
            <button type="button" className={i === step ? "batch-cmd on" : i < step ? "batch-cmd past" : "batch-cmd"} aria-current={i === step ? "step" : undefined} onClick={() => setStep(i)}>
              <code>{CODE[c](field)}</code>
              <span className="batch-cmd-role">{t(ROLE[c].mr)}</span>
            </button>
            {i < COMMANDS.length - 1 && (
              <span className="batch-pipe-bar" aria-hidden>
                |
              </span>
            )}
          </li>
        ))}
      </ol>

      <div className="batch-out">
        <div className="batch-out-head">
          <span>
            {t(ROLE[command].what)}
            {command === "awk" && t({ en: ` ${AWK_FIELD[field].en}`, ja: AWK_FIELD[field].ja })}
          </span>
          <span className="batch-out-count mono">{t({ en: `${rows.length} lines`, ja: `${rows.length}行` })}</span>
        </div>
        <motion.ol className="batch-out-lines mono" layout>
          <AnimatePresence initial={false} mode="popLayout">
            {rows.map((r) => (
              <motion.li
                key={r.id}
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
              >
                {command === "cat" ? <Highlighted text={r.text} field={field} /> : shown(r)}
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ol>
      </div>

      <div className="controls">
        <button type="button" className="btn" disabled={step === 0} onClick={() => setStep(step - 1)}>
          ◀ <T en="Back" ja="もどる" />
        </button>
        <button type="button" className="btn primary" disabled={step === COMMANDS.length - 1} onClick={() => setStep(step + 1)}>
          <T en="Next command" ja="次のコマンド" /> ▶
        </button>
      </div>
    </div>
  );
}
