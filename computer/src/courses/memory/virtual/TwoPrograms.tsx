import { useState } from "react";
import { motion } from "motion/react";
import { Stage, useTicker } from "../../../components/ui";
import { useT, type Bi } from "../../../i18n";
import { FRAMES, PAGES, PROCESS_A, PROCESS_B, frameOwners, hex4, hexOffset, splitVirtual, translate, type Owner, type PageTable } from "./logic";

type Program = "a" | "b";
const TABLE: Readonly<Record<Program, PageTable>> = { a: PROCESS_A, b: PROCESS_B };
const PROGRAMS: readonly Program[] = ["a", "b"];
const ADDRESSES = [0x1234, 0x2abc, 0x4000];

const PHASES = ["split", "lookup", "frame", "done"] as const;
type Phase = (typeof PHASES)[number];

export const OWNER: Readonly<Record<Owner, { name: Bi; color: string }>> = {
  a: { name: { en: "Program A", ja: "プログラムA", fr: "Programme A" }, color: "var(--accent)" },
  b: { name: { en: "Program B", ja: "プログラムB", fr: "Programme B" }, color: "var(--accent-2)" },
  os: { name: { en: "OS", ja: "OS", fr: "OS" }, color: "var(--muted)" },
  free: { name: { en: "free", ja: "空き", fr: "libre" }, color: "var(--line)" },
};
export const PAGE_COLOR = "var(--warn)";
export const OFFSET_COLOR = "var(--electron)";
export const FRAME_COLOR = "var(--good)";

const ROW_H = 28;
const TOP = 66;
const rowY = (i: number) => TOP + i * ROW_H;
const TABLE_X: Readonly<Record<Program, number>> = { a: 6, b: 364 };
const TABLE_W = 130;
const PAGE_W = 40;
const RAM_X = 185;
const RAM_W = 130;
const OWNERS = frameOwners(PROCESS_A, PROCESS_B);

type Pick = { program: Program; vaddr: number };

export function TwoPrograms() {
  const t = useT();
  const [pick, setPick] = useState<Pick>({ program: "a", vaddr: 0x4000 });
  const [step, setStep] = useState(PHASES.length - 1);
  const phase = PHASES[step]!;
  const reached = (p: Phase) => step >= PHASES.indexOf(p);
  useTicker(step < PHASES.length - 1, 900, () => setStep((s) => Math.min(s + 1, PHASES.length - 1)));

  const { page, offset } = splitVirtual(pick.vaddr);
  const tr = translate(TABLE[pick.program], pick.vaddr);
  const frame = tr.kind === "ok" ? tr.frame : null;
  const choose = (program: Program, vaddr: number) => {
    setPick({ program, vaddr });
    setStep(0);
  };

  const caption: Record<Phase, Bi> = {
    split: {
      en: `${t(OWNER[pick.program].name)} reads ${hex4(pick.vaddr)}. The first hex digit is the page number, ${page}. The last 3 digits are the offset inside the page, ${hexOffset(offset)}.`,
      ja: `${t(OWNER[pick.program].name)}が ${hex4(pick.vaddr)} を読みます。16進数の最初の1けたがページ番号の${page}、残りの3けたがページの中の位置を表すオフセットの${hexOffset(offset)}です。`,
      fr: `${t(OWNER[pick.program].name)} lit ${hex4(pick.vaddr)}. Le premier chiffre hexadécimal est le numéro de page, ${page}. Les 3 derniers chiffres sont le décalage dans la page, ${hexOffset(offset)}.`,
    },
    lookup: {
      en: `The CPU looks up page ${page} in the page table of ${t(OWNER[pick.program].name)}.`,
      ja: `CPUは、${t(OWNER[pick.program].name)}のページテーブルでページ${page}を探します。`,
      fr: `Le processeur cherche la page ${page} dans la table des pages de ${t(OWNER[pick.program].name)}.`,
    },
    frame: {
      en: `The page table shows that page ${page} is in frame ${frame} of RAM.`,
      ja: `ページテーブルを見ると、ページ${page}はRAMのフレーム${frame}にあります。`,
      fr: `La table des pages indique que la page ${page} est dans le cadre ${frame} de la RAM.`,
    },
    done: {
      en: `Frame ${frame} with the same offset gives physical address ${tr.kind === "ok" ? hex4(tr.paddr) : ""}. Now try the same address in the other program.`,
      ja: `フレーム${frame}に同じオフセットをつけると、物理アドレス ${tr.kind === "ok" ? hex4(tr.paddr) : ""} になります。次は、もう一方のプログラムで同じアドレスを試しましょう。`,
      fr: `Le cadre ${frame} avec le même décalage donne l’adresse physique ${tr.kind === "ok" ? hex4(tr.paddr) : ""}. Essayez maintenant la même adresse dans l’autre programme.`,
    },
  };

  const header = (x: number, w: number, title: string, color: string, sub: Bi) => (
    <>
      <text x={x + w / 2} y={22} textAnchor="middle" fontSize={15} fontWeight={800} style={{ fill: color }}>
        {title}
      </text>
      <text x={x + w / 2} y={42} textAnchor="middle" fontSize={12} style={{ fill: "var(--muted)" }}>
        {t(sub)}
      </text>
    </>
  );

  return (
    <Stage
      title={{ en: "Two programs, one RAM", ja: "2つのプログラム、1つのRAM", fr: "Deux programmes, une seule RAM" }}
      hint={{
        en: "Click an address under either program. Then click the same address under the other one.",
        ja: "どちらかのプログラムのアドレスをクリックしましょう。次に、もう一方のプログラムで同じアドレスをクリックしましょう。",
        fr: "Cliquez sur une adresse sous l’un des programmes. Cliquez ensuite sur la même adresse sous l’autre.",
      }}
    >
      <svg
        viewBox="0 0 500 300"
        width="100%"
        role="img"
        aria-label={t({
          en: `Two page tables and ${FRAMES} frames of RAM. ${t(OWNER[pick.program].name)} reads ${hex4(pick.vaddr)}.`,
          ja: `2つのページテーブルと、RAMの${FRAMES}個のフレーム。${t(OWNER[pick.program].name)}が ${hex4(pick.vaddr)} を読み出し中。`,
          fr: `Deux tables des pages et ${FRAMES} cadres de RAM. ${t(OWNER[pick.program].name)} lit ${hex4(pick.vaddr)}.`,
        })}
      >
        {PROGRAMS.map((program) => {
          const x = TABLE_X[program];
          const pageX = program === "a" ? x : x + TABLE_W - PAGE_W;
          const frameX = program === "a" ? x + PAGE_W + 4 : x;
          const mine = pick.program === program;
          return (
            <g key={program}>
              {header(x, TABLE_W, t(OWNER[program].name), OWNER[program].color, { en: "page table", ja: "ページテーブル", fr: "table des pages" })}
              <text x={pageX + PAGE_W / 2} y={TOP - 8} textAnchor="middle" fontSize={11} style={{ fill: "var(--muted)" }}>
                {t({ en: "page", ja: "ページ", fr: "page" })}
              </text>
              <text x={frameX + (TABLE_W - PAGE_W - 4) / 2} y={TOP - 8} textAnchor="middle" fontSize={11} style={{ fill: "var(--muted)" }}>
                {t({ en: "frame", ja: "フレーム", fr: "cadre" })}
              </text>
              {Array.from({ length: PAGES }, (_, p) => {
                const e = TABLE[program][p]!;
                const lit = mine && p === page && reached("lookup");
                return (
                  <g key={p}>
                    <rect
                      x={x}
                      y={rowY(p)}
                      width={TABLE_W}
                      height={ROW_H - 4}
                      rx={5}
                      strokeWidth={lit ? 2.5 : 1}
                      style={{ fill: lit ? "color-mix(in srgb, var(--warn) 16%, var(--panel-2))" : "var(--panel-2)", stroke: lit ? PAGE_COLOR : "var(--line)" }}
                    />
                    <text x={pageX + PAGE_W / 2} y={rowY(p) + 17} textAnchor="middle" fontSize={14} fontWeight={700} style={{ fill: lit ? PAGE_COLOR : "var(--text)", fontFamily: "var(--mono)" }}>
                      {p}
                    </text>
                    <text
                      x={frameX + (TABLE_W - PAGE_W - 4) / 2}
                      y={rowY(p) + 17}
                      textAnchor="middle"
                      fontSize={13}
                      style={{ fill: e.kind === "ram" ? (lit && reached("frame") ? FRAME_COLOR : "var(--text)") : "var(--muted)" }}
                    >
                      {e.kind === "ram" ? t({ en: `frame ${e.frame}`, ja: `フレーム${e.frame}`, fr: `cadre ${e.frame}` }) : "—"}
                    </text>
                  </g>
                );
              })}
            </g>
          );
        })}

        {header(RAM_X, RAM_W, "RAM", "var(--text)", { en: "physical frames", ja: "物理フレーム", fr: "cadres physiques" })}
        {Array.from({ length: FRAMES }, (_, f) => {
          const owner = OWNERS[f]!;
          const lit = f === frame && reached("frame");
          return (
            <g key={f}>
              <rect
                x={RAM_X}
                y={rowY(f)}
                width={RAM_W}
                height={ROW_H - 4}
                rx={5}
                strokeWidth={lit ? 3 : 1.5}
                style={{
                  fill: `color-mix(in srgb, ${OWNER[owner].color} ${lit ? 40 : 18}%, var(--panel))`,
                  stroke: lit ? FRAME_COLOR : OWNER[owner].color,
                }}
              />
              <text x={RAM_X + 10} y={rowY(f) + 17} fontSize={13} style={{ fill: "var(--text)" }}>
                {t({ en: `frame ${f}`, ja: `フレーム${f}`, fr: `cadre ${f}` })}
              </text>
              <text x={RAM_X + RAM_W - 10} y={rowY(f) + 17} textAnchor="end" fontSize={12} fontWeight={800} style={{ fill: OWNER[owner].color }}>
                {owner === "a" ? "A" : owner === "b" ? "B" : t(OWNER[owner].name)}
              </text>
            </g>
          );
        })}

        {frame !== null && reached("frame") && (
          <g style={{ stroke: FRAME_COLOR, fill: "none" }}>
            <motion.path
              key={`${pick.program}-${pick.vaddr}`}
              d={
                pick.program === "a"
                  ? `M${TABLE_X.a + TABLE_W} ${rowY(page) + 12} C${RAM_X - 20} ${rowY(page) + 12}, ${TABLE_X.a + TABLE_W + 20} ${rowY(frame) + 12}, ${RAM_X} ${rowY(frame) + 12}`
                  : `M${TABLE_X.b} ${rowY(page) + 12} C${RAM_X + RAM_W + 20} ${rowY(page) + 12}, ${TABLE_X.b - 20} ${rowY(frame) + 12}, ${RAM_X + RAM_W} ${rowY(frame) + 12}`
              }
              strokeWidth={3}
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.5 }}
            />
          </g>
        )}
      </svg>

      <div className="virtual-pickers">
        {PROGRAMS.map((program) => (
          <div key={program} className="virtual-picker">
            <span style={{ color: OWNER[program].color }}>{t(OWNER[program].name)}</span>
            {ADDRESSES.map((a) => (
              <button
                key={a}
                type="button"
                className={pick.program === program && pick.vaddr === a ? "btn mono virtual-picked" : "btn mono"}
                style={{ borderColor: OWNER[program].color }}
                onClick={() => choose(program, a)}
              >
                {hex4(a)}
              </button>
            ))}
          </div>
        ))}
      </div>

      <div className="virtual-readout mono">
        <div>
          <span className="virtual-readout-label">{t({ en: "virtual", ja: "仮想", fr: "virtuelle" })}</span>
          <span>0x</span>
          <span style={{ color: PAGE_COLOR }}>{page}</span>
          <span style={{ color: OFFSET_COLOR }}>{hexOffset(offset)}</span>
          <span className="virtual-readout-note">{t({ en: `page ${page}, offset ${hexOffset(offset)}`, ja: `ページ${page}、オフセット${hexOffset(offset)}`, fr: `page ${page}, décalage ${hexOffset(offset)}` })}</span>
        </div>
        <motion.div animate={{ opacity: reached("done") ? 1 : 0.25 }}>
          <span className="virtual-readout-label">{t({ en: "physical", ja: "物理", fr: "physique" })}</span>
          <span>0x</span>
          <span style={{ color: FRAME_COLOR }}>{reached("done") ? frame : "?"}</span>
          <span style={{ color: OFFSET_COLOR }}>{hexOffset(offset)}</span>
          <span className="virtual-readout-note">{t({ en: `frame ${reached("done") ? frame : "?"}, same offset`, ja: `フレーム${reached("done") ? frame : "?"}、同じオフセット`, fr: `cadre ${reached("done") ? frame : "?"}, même décalage` })}</span>
        </motion.div>
      </div>
      <p className="virtual-status" aria-live="polite">
        {t(caption[phase])}
      </p>
    </Stage>
  );
}
