import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Stage, useTicker } from "../../../components/ui";
import { useT, type Bi } from "../../../i18n";
import { FAULT_START, FRAMES, PAGES, accessPage, frameUses, hex4, type FrameUse, type Process, type Step } from "./logic";
import { FRAME_COLOR, PAGE_COLOR } from "./TwoPrograms";

const ADDRESSES = [0x1010, 0x2008, 0x4abc, 0x7ff0, 0x0000, 0x6000];
/** What a shell on Linux prints when the program it started dies this way. */
const SEGFAULT_OUTPUT = "Segmentation fault";
const DISK_PAGES = FAULT_START.table.flatMap((e, p) => (e.kind === "disk" ? [p] : []));

const USE: Readonly<Record<FrameUse, { name: Bi; color: string }>> = {
  os: { name: { en: "OS", ja: "OS", fr: "OS" }, color: "var(--muted)" },
  mine: { name: { en: "this program", ja: "このプログラム", fr: "ce programme" }, color: "var(--accent)" },
  other: { name: { en: "other program", ja: "別のプログラム", fr: "autre programme" }, color: "var(--accent-2)" },
  free: { name: { en: "free", ja: "空き", fr: "libre" }, color: "var(--line)" },
};

function caption(s: Step | null, vaddr: number, faulted: boolean): Bi {
  if (!s)
    return {
      en: "Pick an address for the program to read. Check its page in the table first and guess what will happen.",
      ja: "プログラムに読ませるアドレスを選びましょう。先に表でそのページを確かめて、何が起きるか予想してみましょう。",
      fr: "Choisissez une adresse que le programme va lire. Regardez d’abord sa page dans la table, et devinez ce qui va se passer.",
    };
  const p = s.page;
  switch (s.kind) {
    case "lookup":
      return { en: `The program reads ${hex4(vaddr)}. The CPU looks up page ${p} in the page table.`, ja: `プログラムが ${hex4(vaddr)} を読みます。CPUはページテーブルでページ${p}を探します。`, fr: `Le programme lit ${hex4(vaddr)}. Le processeur cherche la page ${p} dans la table des pages.` };
    case "fault":
      return {
        en: `Page ${p} is not in RAM. The CPU pauses the program and hands control to the OS. This is a page fault.`,
        ja: `ページ${p}はRAMにありません。CPUはプログラムを一時停止して、OSに処理をまかせます。これがページフォールトです。`,
        fr: `La page ${p} n’est pas en RAM. Le processeur met le programme en pause et passe la main à l’OS. C’est un défaut de page.`,
      };
    case "load":
      return {
        en: `Page ${p} belongs to the program and is stored on disk. The OS copies it into free frame ${s.frame} and writes frame ${s.frame} into the page table.`,
        ja: `ページ${p}はこのプログラムのもので、ディスクにあります。OSはそれを空いているフレーム${s.frame}に写し、ページテーブルにフレーム${s.frame}と書き込みます。`,
        fr: `La page ${p} appartient au programme et se trouve sur le disque. L’OS la copie dans le cadre libre ${s.frame}, puis inscrit le cadre ${s.frame} dans la table des pages.`,
      };
    case "retry":
      return { en: "The OS lets the program run again, and the CPU retries the same read.", ja: "OSがプログラムを再開させ、CPUは同じ読み出しをもう一度行います。", fr: "L’OS relance le programme, et le processeur refait la même lecture." };
    case "done":
      return {
        en: `Page ${p} is in frame ${s.frame}, so the read goes to physical address ${hex4(s.paddr)}.${faulted ? " None of the program's own code ran during the page fault. To the program, the read only took longer." : ""}`,
        ja: `ページ${p}はフレーム${s.frame}にあるので、読み出しは物理アドレス ${hex4(s.paddr)} に届きます。${faulted ? "ページフォールトの間、プログラム自身のコードは1行も動いていません。プログラムから見ると、読み出しに時間がかかっただけです。" : ""}`,
        fr: `La page ${p} est dans le cadre ${s.frame} : la lecture va donc à l’adresse physique ${hex4(s.paddr)}.${faulted ? " Aucune ligne du code du programme ne s’est exécutée pendant le défaut de page. Pour le programme, la lecture a seulement pris plus de temps." : ""}`,
      };
    case "segfault":
      return p === 0
        ? {
            en: "Address 0 is the null pointer. Page 0 is never mapped, so the OS stops the program with a segmentation fault.",
            ja: "アドレス0はヌルポインタです。ページ0はどこにも対応していないので、OSはセグメンテーション違反としてプログラムを止めます。",
            fr: "L’adresse 0 est le pointeur nul. La page 0 n’est jamais associée à un cadre : l’OS arrête donc le programme avec une erreur de segmentation.",
          }
        : {
            en: `Page ${p} was never given to this program. The OS stops the program with a segmentation fault.`,
            ja: `ページ${p}は、このプログラムに一度も割り当てられていません。OSはセグメンテーション違反としてプログラムを止めます。`,
            fr: `La page ${p} n’a jamais été donnée à ce programme. L’OS arrête le programme avec une erreur de segmentation.`,
          };
  }
}

const BADGE: Partial<Record<Step["kind"], { text: Bi; tone: string }>> = {
  fault: { text: { en: "Page fault", ja: "ページフォールト", fr: "Défaut de page" }, tone: "fault" },
  load: { text: { en: "Page fault", ja: "ページフォールト", fr: "Défaut de page" }, tone: "fault" },
  done: { text: { en: "Read done", ja: "読み出し完了", fr: "Lecture terminée" }, tone: "ok" },
  segfault: { text: { en: "Segmentation fault", ja: "セグメンテーション違反", fr: "Erreur de segmentation" }, tone: "kill" },
};

const ROW_H = 28;
const TOP = 66;
const rowY = (i: number) => TOP + i * ROW_H;
const TABLE_X = 6;
const TABLE_W = 150;
const PAGE_W = 40;
const RAM_X = 186;
const RAM_W = 134;
const DISK_X = 350;
const DISK_W = 124;
const diskY = (i: number) => 90 + i * 40;

type Run = { id: number; vaddr: number; steps: readonly Step[]; next: Process; at: number };

export function FaultDemo() {
  const t = useT();
  const [proc, setProc] = useState<Process>(FAULT_START);
  const [run, setRun] = useState<Run | null>(null);
  const current = run ? run.steps[run.at]! : null;
  const running = run !== null && run.at < run.steps.length - 1;
  const stopped = current?.kind === "segfault";
  useTicker(running, 1300, () => setRun((r) => (r ? { ...r, at: Math.min(r.at + 1, r.steps.length - 1) } : r)));

  const loaded = run !== null && run.steps.slice(0, run.at + 1).some((s) => s.kind === "load");
  const shown = loaded ? run.next : proc;
  const uses = frameUses(shown);
  const page = current?.page ?? null;
  const loadStep = current?.kind === "load" ? current : null;
  const done = current?.kind === "done" ? current : null;
  const rowTone =
    current?.kind === "segfault" ? "var(--bad)" : current?.kind === "fault" || current?.kind === "load" ? "var(--warn)" : PAGE_COLOR;

  const read = (vaddr: number) => {
    const base = run?.next ?? proc;
    setProc(base);
    setRun({ id: (run?.id ?? 0) + 1, vaddr, at: 0, ...accessPage(base, vaddr) });
  };
  const reset = () => {
    setProc(FAULT_START);
    setRun(null);
  };
  const badge = current ? BADGE[current.kind] : undefined;

  return (
    <Stage
      title={{ en: "Page fault and segfault", ja: "ページフォールトとセグメンテーション違反", fr: "Défaut de page et erreur de segmentation" }}
      hint={{
        en: "Try every address. Read a page from disk twice and see what changes the second time.",
        ja: "全部のアドレスを試しましょう。ディスクにあるページを2回読んで、2回目に何が変わるか見てみましょう。",
        fr: "Essayez chaque adresse. Lisez deux fois une page qui est sur le disque, et regardez ce qui change la deuxième fois.",
      }}
    >
      <svg
        viewBox="0 0 480 300"
        width="100%"
        role="img"
        aria-label={t({
          en: `A page table with ${PAGES} pages, ${FRAMES} frames of RAM, and a disk.`,
          ja: `${PAGES}ページのページテーブル、${FRAMES}個のフレームのRAM、ディスク。`,
          fr: `Une table des pages de ${PAGES} pages, ${FRAMES} cadres de RAM et un disque.`,
        })}
      >
        <motion.g animate={{ opacity: stopped ? 0.35 : 1 }}>
          <text x={TABLE_X + TABLE_W / 2} y={22} textAnchor="middle" fontSize={15} fontWeight={800} style={{ fill: "var(--accent)" }}>
            {t({ en: "page table", ja: "ページテーブル", fr: "table des pages" })}
          </text>
          <text x={TABLE_X + PAGE_W / 2} y={TOP - 8} textAnchor="middle" fontSize={11} style={{ fill: "var(--muted)" }}>
            {t({ en: "page", ja: "ページ", fr: "page" })}
          </text>
          <text x={TABLE_X + PAGE_W + (TABLE_W - PAGE_W) / 2} y={TOP - 8} textAnchor="middle" fontSize={11} style={{ fill: "var(--muted)" }}>
            {t({ en: "where it is", ja: "置き場所", fr: "emplacement" })}
          </text>
          {shown.table.map((e, p) => {
            const lit = p === page;
            const where: Bi =
              e.kind === "ram" ? { en: `frame ${e.frame}`, ja: `フレーム${e.frame}`, fr: `cadre ${e.frame}` } : e.kind === "disk" ? { en: "on disk", ja: "ディスク", fr: "sur le disque" } : { en: "not given", ja: "割り当てなし", fr: "non donnée" };
            return (
              <g key={p}>
                <rect
                  x={TABLE_X}
                  y={rowY(p)}
                  width={TABLE_W}
                  height={ROW_H - 4}
                  rx={5}
                  strokeWidth={lit ? 2.5 : 1}
                  style={{ fill: "var(--panel-2)", stroke: lit ? rowTone : "var(--line)" }}
                />
                <text x={TABLE_X + PAGE_W / 2} y={rowY(p) + 17} textAnchor="middle" fontSize={14} fontWeight={700} style={{ fill: lit ? rowTone : "var(--text)", fontFamily: "var(--mono)" }}>
                  {p}
                </text>
                <text
                  x={TABLE_X + PAGE_W + (TABLE_W - PAGE_W) / 2}
                  y={rowY(p) + 17}
                  textAnchor="middle"
                  fontSize={13}
                  style={{ fill: e.kind === "ram" ? "var(--text)" : e.kind === "disk" ? "var(--warn)" : "var(--muted)" }}
                >
                  {t(where)}
                </text>
              </g>
            );
          })}

          <text x={RAM_X + RAM_W / 2} y={22} textAnchor="middle" fontSize={15} fontWeight={800} style={{ fill: "var(--text)" }}>
            RAM
          </text>
          {uses.map((use, f) => {
            const lit = done?.frame === f || loadStep?.frame === f;
            return (
              <g key={f}>
                <rect
                  x={RAM_X}
                  y={rowY(f)}
                  width={RAM_W}
                  height={ROW_H - 4}
                  rx={5}
                  strokeWidth={lit ? 3 : 1.5}
                  style={{ fill: `color-mix(in srgb, ${USE[use].color} ${lit ? 38 : 16}%, var(--panel))`, stroke: lit ? FRAME_COLOR : USE[use].color }}
                />
                <text x={RAM_X + 8} y={rowY(f) + 17} fontSize={12} style={{ fill: "var(--text)", fontFamily: "var(--mono)" }}>
                  {f}
                </text>
                <text x={RAM_X + RAM_W - 8} y={rowY(f) + 17} textAnchor="end" fontSize={12} fontWeight={700} style={{ fill: use === "free" ? "var(--muted)" : USE[use].color }}>
                  {t(USE[use].name)}
                </text>
              </g>
            );
          })}

          <text x={DISK_X + DISK_W / 2} y={22} textAnchor="middle" fontSize={15} fontWeight={800} style={{ fill: "var(--text)" }}>
            {t({ en: "disk", ja: "ディスク", fr: "disque" })}
          </text>
          <text x={DISK_X + DISK_W / 2} y={42} textAnchor="middle" fontSize={12} style={{ fill: "var(--muted)" }}>
            {t({ en: "the program file", ja: "プログラムのファイル", fr: "fichier du programme" })}
          </text>
          <rect x={DISK_X} y={TOP - 4} width={DISK_W} height={rowY(PAGES) - TOP} rx={12} style={{ fill: "var(--panel-2)", stroke: "var(--line)" }} />
          {DISK_PAGES.map((p, i) => (
            <g key={p}>
              <rect x={DISK_X + 15} y={diskY(i)} width={DISK_W - 30} height={28} rx={6} style={{ fill: "color-mix(in srgb, var(--warn) 25%, var(--panel))", stroke: "var(--warn)" }} />
              <text x={DISK_X + DISK_W / 2} y={diskY(i) + 19} textAnchor="middle" fontSize={13} style={{ fill: "var(--text)" }}>
                {t({ en: `page ${p}`, ja: `ページ${p}`, fr: `page ${p}` })}
              </text>
            </g>
          ))}
        </motion.g>

        {loadStep && (
          <g style={{ fill: "color-mix(in srgb, var(--warn) 45%, var(--panel))", stroke: "var(--warn)" }}>
            <motion.rect
              key={`load-${loadStep.page}`}
              x={DISK_X + 15}
              y={diskY(DISK_PAGES.indexOf(loadStep.page))}
              width={DISK_W - 30}
              height={24}
              rx={6}
              initial={{ x: 0, y: 0, opacity: 1 }}
              animate={{ x: RAM_X + 10 - (DISK_X + 15), y: rowY(loadStep.frame) - diskY(DISK_PAGES.indexOf(loadStep.page)), opacity: 0.2 }}
              transition={{ duration: 0.9, ease: "easeInOut" }}
            />
          </g>
        )}
        {done && (
          <g style={{ stroke: FRAME_COLOR, fill: "none" }}>
            <motion.path
              key={`done-${run?.id}`}
              d={`M${TABLE_X + TABLE_W} ${rowY(done.page) + 12} C${RAM_X - 20} ${rowY(done.page) + 12}, ${TABLE_X + TABLE_W + 20} ${rowY(done.frame) + 12}, ${RAM_X} ${rowY(done.frame) + 12}`}
              strokeWidth={3}
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.5 }}
            />
          </g>
        )}
        {stopped && (
          <motion.g initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}>
            <rect x={90} y={120} width={300} height={64} rx={12} style={{ fill: "var(--panel)", stroke: "var(--bad)" }} strokeWidth={3} />
            <text x={240} y={148} textAnchor="middle" fontSize={17} fontWeight={800} style={{ fill: "var(--bad)" }}>
              {t({ en: "Program stopped", ja: "プログラムは停止しました", fr: "Programme arrêté" })}
            </text>
            <text x={240} y={170} textAnchor="middle" fontSize={12} style={{ fill: "var(--muted)", fontFamily: "var(--mono)" }}>
              {SEGFAULT_OUTPUT}
            </text>
          </motion.g>
        )}
      </svg>

      <div className="virtual-pickers">
        <div className="virtual-picker">
          {ADDRESSES.map((a) => (
            <button key={a} type="button" className={run?.vaddr === a ? "btn mono virtual-picked" : "btn mono"} disabled={running || stopped} onClick={() => read(a)}>
              {hex4(a)}
              {a === 0 && <span className="virtual-null"> NULL</span>}
            </button>
          ))}
          <button type="button" className="btn" onClick={reset}>
            {stopped ? t({ en: "Start the program again", ja: "プログラムをもう一度動かす", fr: "Relancer le programme" }) : t({ en: "Reset", ja: "リセット", fr: "Réinitialiser" })}
          </button>
        </div>
      </div>
      <div className="virtual-badge-line">
        <AnimatePresence mode="wait">
          {badge && (
            <motion.span
              key={`${badge.tone}-${run?.id}`}
              className={`virtual-badge ${badge.tone}`}
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
            >
              {t(badge.text)}
            </motion.span>
          )}
        </AnimatePresence>
      </div>
      <p className="virtual-status" aria-live="polite">
        {t(caption(current, run?.vaddr ?? 0, loaded))}
      </p>
    </Stage>
  );
}
