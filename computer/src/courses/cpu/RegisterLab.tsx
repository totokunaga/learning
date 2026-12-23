import { useEffect, useReducer, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { BitSwitch, Callout, Stage } from "../../components/ui";
import { T, useT, type Bi } from "../../i18n";
import { lessons } from ".";
import { edit, startBoard } from "./registerLab/board";
import { check, type CheckResult } from "./registerLab/check";
import { KINDS, topology, type Bit, type Circuit } from "./registerLab/circuit";
import { LEVELS, blank, solved, steps, type Level, type LevelId } from "./registerLab/levels";
import { explain } from "./registerLab/explain";
import { KIND_NAME, Workbench } from "./registerLab/Workbench";
import "./RegisterLab.css";

type Progress = { at: number; solved: readonly LevelId[]; boards: Partial<Record<LevelId, Circuit>> };

/** Kept outside the component so a student who opens a lesson to review finds the board where they left it. */
let resume: Progress = { at: 0, solved: [], boards: {} };

function ReviewLink({ level }: { level: Level }) {
  const t = useT();
  const n = lessons.findIndex((l) => l.id === level.lesson);
  const lesson = lessons[n]!;
  return (
    <a className="rl-review" href={`#${lesson.id}`}>
      {t({ en: `Review lesson ${n + 1}: ${lesson.title.en}`, ja: `レッスン${n + 1}「${lesson.title.ja}」を復習する` })}
    </a>
  );
}

function SpecTable({ level, result }: { level: Level; result: CheckResult | null }) {
  const t = useT();
  const rows = steps(level.spec);
  const seq = level.spec.kind === "sequence";
  const failed = result && !result.ok ? result.row : null;
  const title: Bi = seq
    ? { en: "Steps to pass, run in order on one circuit", ja: "合格するためのステップ（1つの回路で順に実行）" }
    : { en: "Truth table to match", ja: "合わせる真理値表" };
  const unchecked = rows.some((r) => level.outputs.some((o) => r.expect[o.id] === undefined));
  const status = (i: number) => (result?.ok || (failed !== null && i < failed) ? "pass" : i === failed ? "fail" : "");
  return (
    <div className="rl-spec-wrap">
      <p className="rl-spec-title" aria-hidden>
        {t(title)}
      </p>
      <table className="rl-spec">
        <caption className="rl-sr">{t(title)}</caption>
        <thead>
          <tr>
            {seq && <th scope="col">#</th>}
            {level.inputs.map((x) => (
              <th key={x.id} scope="col">
                {t(x.name)}
              </th>
            ))}
            {level.outputs.map((x, i) => (
              <th key={x.id} scope="col" className={i === 0 ? "rl-out first" : "rl-out"}>
                {t(x.name)}
              </th>
            ))}
            <th scope="col" className="rl-mark">
              <span className="rl-sr">{t({ en: "Result", ja: "結果" })}</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => {
            const prev = seq ? (rows[i - 1]?.inputs ?? Object.fromEntries(level.inputs.map((x) => [x.id, 0]))) : null;
            const s = status(i);
            return (
              <tr key={i} className={s}>
                {seq && <td className="rl-step">{i + 1}</td>}
                {level.inputs.map((x) => (
                  <td key={x.id} className={prev && prev[x.id] !== row.inputs[x.id] ? "changed" : undefined}>
                    {row.inputs[x.id]}
                  </td>
                ))}
                {level.outputs.map((x, j) => (
                  <td key={x.id} className={j === 0 ? "rl-out first" : "rl-out"}>
                    {row.expect[x.id] ?? "–"}
                  </td>
                ))}
                <td className="rl-mark">{s === "pass" ? "✓" : s === "fail" ? "✗" : ""}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {seq && (
        <p className="rl-spec-note">
          {t({ en: "A bold input changed since the step before.", ja: "太字の入力は、前のステップから変わったものです。" })}
          {unchecked && t({ en: " A dash means that output is not checked yet.", ja: "「–」の出力は、まだ確かめません。" })}
        </p>
      )}
    </div>
  );
}

function LevelBench({
  level,
  index,
  saved,
  onSave,
  onSolved,
  onNext,
}: {
  level: Level;
  index: number;
  saved: Circuit | undefined;
  onSave: (c: Circuit) => void;
  onSolved: () => void;
  onNext: (() => void) | null;
}) {
  const t = useT();
  const [board, dispatch] = useReducer(edit, saved ?? blank(level), startBoard);
  const [verdict, setVerdict] = useState<{ result: CheckResult; topology: string } | null>(null);
  const [failedOnce, setFailedOnce] = useState(false);
  const shape = topology(board.circuit);
  const result = verdict?.topology === shape ? verdict.result : null;

  useEffect(() => onSave(board.circuit), [board.circuit]);

  const runCheck = () => {
    const r = check(board.circuit, level);
    setVerdict({ result: r, topology: shape });
    if (r.ok) onSolved();
    else setFailedOnce(true);
  };

  const sel = board.selected;
  const canDelete =
    sel?.kind === "wire" || (sel?.kind === "part" && !KINDS[board.circuit.parts.find((p) => p.id === sel.id)?.kind ?? "input"].fixed);
  const read = (id: string): Bit => board.inputs[id] ?? 0;

  return (
    <div className="rl-level">
      <div className="rl-brief">
        <div className="rl-kicker">{t({ en: `Level ${index + 1} of ${LEVELS.length}`, ja: `レベル ${index + 1} / ${LEVELS.length}` })}</div>
        <h3>{t(level.title)}</h3>
        <p>{t(level.goal)}</p>
        <details className="rl-hint">
          <summary>{t({ en: "Hint", ja: "ヒント" })}</summary>
          <p>{t(level.hint)}</p>
        </details>
        <ReviewLink level={level} />
      </div>

      <Workbench level={level} board={board} dispatch={dispatch} />

      <div className="rl-tools">
        <div className="rl-inputs" role="group" aria-label={t({ en: "Input switches", ja: "入力スイッチ" })}>
          {level.inputs.map((x) => (
            <BitSwitch key={x.id} label={t(x.name)} value={read(x.id) === 1} onToggle={() => dispatch({ type: "toggle", input: x.id })} />
          ))}
        </div>
        <div className="rl-actions">
          <button type="button" className="btn" disabled={!canDelete} onClick={() => dispatch({ type: "remove" })}>
            {t({ en: "Delete", ja: "削除" })}
          </button>
          <button type="button" className="btn" onClick={() => dispatch({ type: "load", circuit: blank(level) })}>
            {t({ en: "Reset board", ja: "ボードを空にする" })}
          </button>
          {failedOnce && (
            <button type="button" className="btn" onClick={() => dispatch({ type: "load", circuit: solved(level) })}>
              {t({ en: "Show me", ja: "答えを見る" })}
            </button>
          )}
          <button type="button" className="btn primary" onClick={runCheck}>
            {t({ en: "Check", ja: "チェック" })}
          </button>
        </div>
      </div>

      <div className="rl-verdict-slot" aria-live="polite">
        <AnimatePresence mode="wait">
          {result && (
            <motion.div
              key={result.ok ? "ok" : `fail-${result.row}-${JSON.stringify(result.got)}`}
              className={result.ok ? "rl-verdict ok" : "rl-verdict fail"}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
            >
              {result.ok ? (
                <>
                  <p className="rl-verdict-head">{t({ en: "✓ Every row passes.", ja: "✓ すべての行で正しく動きました。" })}</p>
                  <p>{t(level.done)}</p>
                  {level.unlocks && (
                    <p className="rl-unlock">
                      {t({ en: "New part:", ja: "新しい部品：" })} <strong>{t(KIND_NAME[level.unlocks])}</strong>
                    </p>
                  )}
                  {onNext && (
                    <button type="button" className="btn primary" onClick={onNext}>
                      {t({ en: `Next level: ${LEVELS[index + 1]!.name.en} →`, ja: `次のレベル：${LEVELS[index + 1]!.name.ja} →` })}
                    </button>
                  )}
                </>
              ) : (
                <>
                  <p className="rl-verdict-head">{t({ en: "✗ Not yet.", ja: "✗ まだです。" })}</p>
                  <p>{t(explain(level, result))}</p>
                  <p className="rl-verdict-more">
                    {t({
                      en: "Set the switches to that row and watch the wires, or press Show me to load a circuit that works.",
                      ja: "スイッチをその行に合わせて配線の色を見てみましょう。「答えを見る」を押すと、正しく動く回路が表示されます。",
                    })}
                  </p>
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <SpecTable level={level} result={result} />
    </div>
  );
}

function Lab() {
  const t = useT();
  const [progress, setProgress] = useState(resume);
  useEffect(() => {
    resume = progress;
  }, [progress]);

  const level = LEVELS[progress.at]!;
  const open = (i: number) => i === 0 || progress.solved.includes(LEVELS[i - 1]!.id);
  const solvedHere = progress.solved.includes(level.id);
  const next = progress.at + 1 < LEVELS.length && solvedHere ? () => setProgress((p) => ({ ...p, at: p.at + 1 })) : null;

  return (
    <>
      <ol className="rl-levels" aria-label={t({ en: "Levels", ja: "レベル" })}>
        {LEVELS.map((l, i) => {
          const done = progress.solved.includes(l.id);
          return (
            <li key={l.id}>
              <button
                type="button"
                className={`rl-level-chip${i === progress.at ? " active" : ""}${done ? " done" : ""}`}
                disabled={!open(i)}
                aria-current={i === progress.at ? "step" : undefined}
                onClick={() => setProgress((p) => ({ ...p, at: i }))}
              >
                <span className="rl-level-num" aria-hidden>
                  {done ? "✓" : open(i) ? i + 1 : "🔒"}
                </span>
                <span>{t(l.name)}</span>
                <span className="rl-sr">
                  {done ? t({ en: ", solved", ja: "、クリア済み" }) : open(i) ? "" : t({ en: ", locked", ja: "、ロック中" })}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
      <LevelBench
        key={level.id}
        level={level}
        index={progress.at}
        saved={progress.boards[level.id]}
        onSave={(c) => setProgress((p) => (p.boards[level.id] === c ? p : { ...p, boards: { ...p.boards, [level.id]: c } }))}
        onSolved={() => setProgress((p) => (p.solved.includes(level.id) ? p : { ...p, solved: [...p.solved, level.id] }))}
        onNext={next}
      />
    </>
  );
}

export default function RegisterLabPage() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        <T
          en="The lessons so far went from a single transistor up to a register. Now build those circuits yourself. Drag parts from the parts box onto the board, then drag from one pin to another to wire them. Each level asks for one circuit from those lessons. Press Check, and the board tries every row of the level's table on your circuit and tells you the first row that comes out wrong."
          ja="これまでのレッスンでは、1個のトランジスタからレジスタまでを順に見てきました。今度は、それらの回路を自分で作ってみましょう。部品箱から部品をボードへドラッグし、ピンからピンへドラッグして配線します。各レベルでは、レッスンに出てきた回路を1つ作ります。「チェック」を押すと、ボードがレベルの表のすべての行をあなたの回路で試し、最初にまちがった行を教えてくれます。"
        />
      </p>
      <p>
        <T
          en="Any circuit that behaves right passes, wherever you put the parts. Every circuit you finish becomes a new part for the levels after it, so you never have to wire the same thing twice."
          ja="正しく動けば、部品をどこに置いても合格です。完成させた回路は、次のレベルから新しい部品として使えるので、同じものを2度配線する必要はありません。"
        />
      </p>

      <Stage
        title={{ en: "Register lab", ja: "レジスタ工作室" }}
        hint={{
          en: "Drag a part onto the board, or tap it to drop it in a free spot. To wire, drag from pin to pin, or tap one pin and then the other. Tap a part or a wire to select it, then press Delete. Flip the input switches to try your circuit.",
          ja: "部品はボードへドラッグするか、タップすると空いている場所に置かれます。配線は、ピンからピンへドラッグするか、ピンを1つタップしてからもう1つをタップします。部品や配線をタップして選び、「削除」で消せます。入力スイッチを切り替えて、回路を試してみましょう。",
        }}
      >
        <Lab />
      </Stage>

      <Callout kind="fact">
        <p>
          <T
            en={
              <>
                Count the transistors. Your NOT has 2 and your NAND has 4. An AND is a NAND followed by a NOT, so it has 6. An OR is
                a NOR (NOT OR), which also takes 4 transistors, followed by a NOT, so it has 6 too. That makes the latch 14 transistors, the D latch 28, and the
                flip-flop 58. Your 4-bit register comes to 232. Real chips use flip-flop circuits with fewer transistors,
                as the memory lesson said. Even so, a modern CPU has tens of billions of transistors in all.
              </>
            }
            ja={
              <>
                トランジスタの数を数えてみましょう。NOTは2個、NANDは4個です。ANDはNANDのあとにNOTをつないだものなので6個です。ORは、NOR（NOT OR）という、やはり4個のトランジスタでできたゲートのあとにNOTをつないで作るので、これも6個です。すると、ラッチは14個、Dラッチは28個、フリップフロップは58個になります。4ビットのレジスタは232個です。メモリのレッスンで見たように、本物のチップはもっと少ないトランジスタでできたフリップフロップを使っています。それでも、最近のCPUには全部で数百億個のトランジスタがあります。
              </>
            }
          />
        </p>
      </Callout>
    </MotionConfig>
  );
}
