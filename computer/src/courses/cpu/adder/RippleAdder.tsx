import { useMemo, useState, type CSSProperties, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { BitSwitch, Stage, useTicker } from "../../../components/ui";
import { pick, T, useT, type Bi } from "../../../i18n";
import { GateRipple } from "./GateRipple";
import { MAX, WIDTH, fromBits, rippleAdd, toBits, type ColumnStep } from "./logic";

const CELL = 62;
const STEP_MS = 1300;
const ROW = { header: 1, carry: 2, a: 3, b: 4, adder: 5, sum: 6 } as const;

/** Grid column for a column index counted from the right (0 = ones). Index WIDTH is the overflow slot. */
const colOf = (c: number) => 2 + WIDTH - c;
const columns = Array.from({ length: WIDTH }, (_, i) => WIDTH - 1 - i);

type View = "columns" | "gates";
const VIEWS: readonly { view: View; label: Bi }[] = [
  { view: "columns", label: { en: "Columns", ja: "桁ごと", fr: "Colonnes" } },
  { view: "gates", label: { en: "Inside: the gates", ja: "中身：ゲート", fr: "Dedans : les portes" } },
];

const bin = (n: number) => toBits(n).map(Number).join("");

function describe(step: ColumnStep): Bi {
  const sum = Number(step.sum);
  const out = Number(step.carryOut);
  const total = Number(step.a) + Number(step.b) + Number(step.carryIn);
  const terms = (carry: string) => [Number(step.a), Number(step.b), ...(step.carryIn ? [carry] : [])].join(" + ");
  const next = step.place * 2;
  const inBinary: Bi = total >= 2 ? { en: `, which is ${out}${sum} in binary`, ja: `（2進数で ${out}${sum}）`, fr: `, soit ${out}${sum} en binaire` } : { en: "", ja: "", fr: "" };
  const write: Bi = !step.carryOut
    ? { en: "", ja: `${sum}を書きます。`, fr: "" }
    : next > MAX
      ? {
          en: `, but there is no ${next}s column to carry 1 into`,
          ja: `${sum}を書きます。でも${next}の位はないので、1を繰り上げる先がありません。`,
          fr: `, mais il n’y a pas de colonne des ${next} où reporter la retenue de 1`,
        }
      : { en: `, and carry 1 to the ${next}s column`, ja: `${sum}を書いて、${next}の位へ1を繰り上げます。`, fr: `, et reportez une retenue de 1 dans la colonne des ${next}` };
  return {
    en: `${step.place}s column: ${terms("carry 1")} = ${total}${inBinary.en}. Write ${sum}${write.en}.`,
    ja: `${step.place}の位：${terms("繰り上がり 1")} = ${total}${inBinary.ja}。${write.ja}`,
    fr: `Colonne des ${step.place} : ${terms("retenue 1")} = ${total}${pick(inBinary, "fr")}. Écrivez ${sum}${pick(write, "fr")}.`,
  };
}

function Cell({ row, col, children, style }: { row: number; col: number; children?: ReactNode; style?: CSSProperties }) {
  return (
    <div style={{ gridRow: row, gridColumn: col, display: "grid", placeItems: "center", position: "relative", zIndex: 1, ...style }}>
      {children}
    </div>
  );
}

function NumberRow({ row, label, value, onChange }: { row: number; label: string; value: number; onChange: (n: number) => void }) {
  const bits = toBits(value);
  return (
    <>
      <Cell row={row} col={1} style={{ justifyItems: "end", paddingRight: 10, fontWeight: 800, fontSize: "1.2rem" }}>
        {label}
      </Cell>
      {columns.map((c) => {
        const i = WIDTH - 1 - c;
        return (
          <Cell key={c} row={row} col={colOf(c)}>
            <BitSwitch
              value={bits[i]!}
              onToggle={() => onChange(fromBits(bits.map((bit, j) => (j === i ? !bit : bit))))}
            />
          </Cell>
        );
      })}
      <Cell row={row} col={WIDTH + 3} style={{ justifyItems: "start", paddingLeft: 12, fontFamily: "var(--mono)", fontSize: "1.2rem" }}>
        = {value}
      </Cell>
    </>
  );
}

function CarryChip({ lost }: { lost: boolean }) {
  return (
    <motion.span
      initial={{ x: CELL, y: 0, opacity: 0, scale: 0.6 }}
      animate={{ x: [CELL, CELL / 2, 0], y: [0, -24, 0], opacity: 1, scale: 1 }}
      transition={{ duration: 0.6, ease: "easeOut", delay: 0.3 }}
      style={{
        display: "grid",
        placeItems: "center",
        width: 28,
        height: 28,
        borderRadius: 99,
        fontFamily: "var(--mono)",
        fontWeight: 800,
        color: "var(--bg)",
        background: lost ? "var(--bad)" : "var(--warn)",
        boxShadow: `0 0 14px ${lost ? "var(--bad)" : "var(--warn)"}`,
      }}
    >
      1
    </motion.span>
  );
}

export function RippleAdder() {
  const t = useT();
  const [a, setA] = useState(5);
  const [b, setB] = useState(6);
  const [revealed, setRevealed] = useState(0);
  const [running, setRunning] = useState(false);
  const [view, setView] = useState<View>("columns");
  const { steps, sum, overflow } = useMemo(() => rippleAdd(a, b), [a, b]);

  useTicker(running, STEP_MS, () => {
    if (revealed < WIDTH) setRevealed(revealed + 1);
    else setRunning(false);
  });

  const active = running ? revealed - 1 : null;
  const done = !running && revealed === WIDTH;
  const shown = (c: number) => c < revealed;

  const edit = (set: (n: number) => void) => (n: number) => {
    set(n);
    setRevealed(0);
    setRunning(false);
  };
  const start = () => {
    setRevealed(1);
    setRunning(true);
  };

  let caption: ReactNode = t({
    en: "Press Add to watch the adder work one column at a time, starting from the right.",
    ja: "「足し算する」を押すと、加算器が右の桁から1桁ずつ計算していくようすが見られます。",
    fr: "Appuyez sur Additionner pour voir l’additionneur travailler colonne par colonne, en partant de la droite.",
  });
  if (active !== null) caption = t(describe(steps[active]!));
  else if (done && !overflow) {
    const decimal = (
      <strong style={{ color: "var(--good)" }}>
        {a} + {b} = {sum} ✓
      </strong>
    );
    caption = (
      <T
        en={
          <>
            {bin(a)} + {bin(b)} = {bin(sum)}, and in decimal {decimal}
          </>
        }
        ja={
          <>
            {bin(a)} + {bin(b)} = {bin(sum)}。10進数では {decimal}
          </>
        }
        fr={
          <>
            {bin(a)} + {bin(b)} = {bin(sum)}, soit en décimal {decimal}
          </>
        }
      />
    );
  } else if (done)
    caption = (
      <T
        en={
          <>
            <strong style={{ color: "var(--bad)" }}>Overflow!</strong> {a} + {b} = {a + b}, but 4 bits only go up to{" "}
            {MAX}. The last carry has nowhere to go, so the adder shows {bin(sum)} = {sum}.
          </>
        }
        ja={
          <>
            <strong style={{ color: "var(--bad)" }}>オーバーフロー！</strong> {a} + {b} = {a + b}{" "}
            ですが、4ビットで表せるのは{MAX}までです。最後の繰り上がりを入れる桁がないので、加算器には {bin(sum)} = {sum}{" "}
            と表示されます。
          </>
        }
        fr={
          <>
            <strong style={{ color: "var(--bad)" }}>Dépassement !</strong> {a} + {b} = {a + b}, mais 4 bits ne
            vont que jusqu’à {MAX}. La dernière retenue n’a nulle part où aller : l’additionneur affiche
            donc {bin(sum)} = {sum}.
          </>
        }
      />
    );

  return (
    <Stage
      title={{ en: "4-bit ripple-carry adder", ja: "4ビットのリップルキャリー加算器", fr: "Additionneur à propagation de retenue sur 4 bits" }}
      hint={{
        en: "Click bits to pick two numbers, then press Add. Try 9 + 8. The answer needs a fifth bit, which is called overflow. Then switch to \"Inside: the gates\" and press Add again.",
        ja: "ビットをクリックして2つの数を決めたら、「足し算する」を押しましょう。9 + 8 を試すと、答えに5桁目が必要になります。これをオーバーフローといいます。次に「中身：ゲート」に切り替えて、もう一度「足し算する」を押してみましょう。",
        fr: "Cliquez sur des bits pour choisir deux nombres, puis appuyez sur Additionner. Essayez 9 + 8. La réponse demande un cinquième bit : c’est ce qu’on appelle un dépassement. Passez ensuite à « Dedans : les portes » et appuyez de nouveau sur Additionner.",
      }}
    >
      <div className="controls" style={{ marginTop: 0, marginBottom: 12 }} role="tablist">
        {VIEWS.map((v) => (
          <button key={v.view} role="tab" aria-selected={v.view === view} className={v.view === view ? "btn primary" : "btn"} onClick={() => setView(v.view)}>
            {t(v.label)}
          </button>
        ))}
      </div>
      {view === "gates" ? (
        <GateRipple a={a} b={b} onA={edit(setA)} onB={edit(setB)} />
      ) : (
        <>
          <div style={{ overflowX: "auto", contain: "inline-size" }}>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: `minmax(64px, max-content) repeat(${WIDTH + 1}, ${CELL}px) minmax(90px, auto)`,
                gridTemplateRows: "24px 40px 60px 60px 36px 60px",
                width: "max-content",
              }}
            >
              {active !== null && (
                <motion.div
                  layout
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  style={{
                    gridRow: `${ROW.carry} / ${ROW.sum + 1}`,
                    gridColumn: colOf(active),
                    margin: "0 3px",
                    borderRadius: 12,
                    background: "color-mix(in srgb, var(--accent-2) 18%, transparent)",
                    border: "1px solid color-mix(in srgb, var(--accent-2) 50%, transparent)",
                  }}
                />
              )}

              {columns.map((c) => (
                <Cell key={c} row={ROW.header} col={colOf(c)} style={{ color: "var(--accent-2)", fontWeight: 700, fontFamily: "var(--mono)" }}>
                  {t({ en: `${2 ** c}s`, ja: `${2 ** c}の位`, fr: `les ${2 ** c}` })}
                </Cell>
              ))}
              <Cell row={ROW.header} col={colOf(WIDTH)} style={{ color: "var(--muted)", fontSize: ".8rem", opacity: 0.6 }}>
                {t({ en: "no room", ja: "はみ出し", fr: "en trop" })}
              </Cell>
              <Cell row={ROW.carry} col={1} style={{ justifyItems: "end", paddingRight: 10, color: "var(--muted)", fontSize: ".85rem" }}>
                {t({ en: "carry", ja: "繰り上がり", fr: "retenue" })}
              </Cell>
              {steps.map(
                (s, c) =>
                  s.carryOut &&
                  shown(c) && (
                    <Cell key={`carry-${c}`} row={ROW.carry} col={colOf(c + 1)}>
                      <CarryChip lost={c + 1 === WIDTH} />
                    </Cell>
                  ),
              )}

              <NumberRow row={ROW.a} label="A" value={a} onChange={edit(setA)} />
              <NumberRow row={ROW.b} label="+ B" value={b} onChange={edit(setB)} />

              {columns.map((c) => {
                const on = active === c;
                return (
                  <Cell key={`adder-${c}`} row={ROW.adder} col={colOf(c)}>
                    <span
                      style={{
                        padding: "2px 8px",
                        borderRadius: 8,
                        fontSize: ".72rem",
                        fontWeight: 700,
                        letterSpacing: ".04em",
                        border: `2px solid ${on ? "var(--accent-2)" : "var(--line)"}`,
                        color: on ? "var(--accent-2)" : "var(--muted)",
                        boxShadow: on ? "0 0 12px var(--accent-2)" : "none",
                        transition: "all .25s",
                      }}
                    >
                      {t({ en: "ADDER", ja: "加算器", fr: "ADDIT." })}
                    </span>
                  </Cell>
                );
              })}
              <div style={{ gridRow: ROW.adder, gridColumn: `1 / ${WIDTH + 4}`, alignSelf: "end", borderBottom: "2px solid var(--line)" }} />

              <Cell row={ROW.sum} col={1} style={{ justifyItems: "end", paddingRight: 10, fontWeight: 800, fontSize: "1.2rem" }}>
                {t({ en: "Sum", ja: "和", fr: "Somme" })}
              </Cell>
              <Cell row={ROW.sum} col={colOf(WIDTH)}>
                {done && overflow && (
                  <motion.span
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    style={{ color: "var(--bad)", fontFamily: "var(--mono)", fontWeight: 800, textAlign: "center", lineHeight: 1.1 }}
                  >
                    <s>1</s>
                    <br />
                    <span style={{ fontSize: ".7rem", fontFamily: "var(--font)" }}>{t({ en: "lost", ja: "消えた", fr: "perdue" })}</span>
                  </motion.span>
                )}
              </Cell>
              {columns.map((c) => (
                <Cell key={`sum-${c}`} row={ROW.sum} col={colOf(c)}>
                  <AnimatePresence mode="wait" initial={false}>
                    {shown(c) ? (
                      <motion.div
                        key="bit"
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ type: "spring", stiffness: 500, damping: 22, delay: 0.1 }}
                      >
                        <BitSwitch value={steps[c]!.sum} />
                      </motion.div>
                    ) : (
                      <motion.div
                        key="unknown"
                        exit={{ scale: 0.6, opacity: 0, transition: { duration: 0.12 } }}
                        style={{
                          width: 54,
                          height: 54,
                          borderRadius: 12,
                          border: "2px dashed var(--line)",
                          display: "grid",
                          placeItems: "center",
                          color: "var(--muted)",
                          fontFamily: "var(--mono)",
                          fontSize: "1.3rem",
                        }}
                      >
                        ?
                      </motion.div>
                    )}
                  </AnimatePresence>
                </Cell>
              ))}
              <Cell
                row={ROW.sum}
                col={WIDTH + 3}
                style={{
                  justifyItems: "start",
                  paddingLeft: 12,
                  fontFamily: "var(--mono)",
                  fontSize: "1.2rem",
                  color: done ? (overflow ? "var(--bad)" : "var(--good)") : "var(--muted)",
                }}
              >
                = {done ? sum : "?"}
              </Cell>
            </div>
          </div>
          <p aria-live="polite" style={{ minHeight: "3.2em", margin: "14px 0 0" }}>
            {caption}
          </p>
          <div className="controls">
            <button className="btn primary" onClick={start} disabled={running}>
              {t({ en: "Add", ja: "足し算する", fr: "Additionner" })}
            </button>
          </div>
        </>
      )}
    </Stage>
  );
}
