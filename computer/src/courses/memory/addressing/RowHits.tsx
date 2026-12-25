import { useState, type KeyboardEvent } from "react";
import { motion } from "motion/react";
import { Stage, useTicker } from "../../../components/ui";
import { useT, type Bi } from "../../../i18n";
import {
  COLS,
  COMMAND_NS,
  IDLE_RUN,
  ROWS,
  enqueue,
  openRow,
  rowBits,
  tickRun,
  type Access,
  type AccessKind,
  type Command,
  type Run,
} from "./logic";

const MAX_READS = 8;
const SAME_ROW = [3, 3, 3, 3, 3, 3];
const JUMPING = [3, 6, 1, 6, 3, 1];

const KIND: Readonly<Record<AccessKind, { name: Bi; color: string }>> = {
  hit: { name: { en: "hit", ja: "ヒット", fr: "succès" }, color: "var(--good)" },
  empty: { name: { en: "closed", ja: "閉じていた", fr: "fermée" }, color: "var(--warn)" },
  miss: { name: { en: "miss", ja: "ミス", fr: "défaut" }, color: "var(--bad)" },
};

const COMMAND: Readonly<Record<Command, { name: Bi; does: Bi; color: string }>> = {
  precharge: {
    name: { en: "precharge", ja: "プリチャージ", fr: "précharge" },
    does: { en: "close the open row", ja: "開いている行を閉じる", fr: "ferme la rangée ouverte" },
    color: "var(--bad)",
  },
  activate: {
    name: { en: "activate", ja: "アクティベート", fr: "activation" },
    does: { en: "open a row", ja: "行を開く", fr: "ouvre une rangée" },
    color: "var(--warn)",
  },
  read: {
    name: { en: "read", ja: "リード", fr: "lecture" },
    does: { en: "pick a column", ja: "列を選ぶ", fr: "choisit une colonne" },
    color: "var(--good)",
  },
};
const COMMANDS: readonly Command[] = ["precharge", "activate", "read"];

function caption(run: Run, ns: number): Bi {
  const cur = run.current;
  if (!cur) {
    const n = run.done.length;
    if (n === 0)
      return {
        en: "No row in the bank is open. Click a row to read from it, or press one of the first two buttons.",
        ja: "バンクの行はどれも閉じています。行をクリックして読み出すか、最初の2つのボタンのどちらかを押しましょう。",
        fr: "Aucune rangée du banc n’est ouverte. Cliquez sur une rangée pour la lire, ou appuyez sur l’un des deux premiers boutons.",
      };
    const count = (k: AccessKind) => run.done.filter((a) => a.kind === k).length;
    return {
      en: `${n} reads gave ${count("hit")} hits, ${count("empty")} with every row closed, and ${count("miss")} misses. Total ${ns} ns.`,
      ja: `${n}回の読み出しは、ヒット${count("hit")}回、行がすべて閉じていたのが${count("empty")}回、ミス${count("miss")}回でした。合計 ${ns} ns です。`,
      fr: `${n} lectures : ${count("hit")} succès, ${count("empty")} avec toutes les rangées fermées et ${count("miss")} défauts. Total : ${ns} ns.`,
    };
  }
  const { row, kind } = cur.access;
  const command = cur.access.commands[cur.step]!;
  if (command === "precharge")
    return {
      en: `Row miss. Row ${run.bank.open} is open, but this read needs row ${row}. Precharge closes row ${run.bank.open}.`,
      ja: `行ミスです。いま開いているのは行${run.bank.open}ですが、この読み出しには行${row}が必要です。プリチャージで行${run.bank.open}を閉じます。`,
      fr: `Défaut de rangée. La rangée ${run.bank.open} est ouverte, mais cette lecture a besoin de la rangée ${row}. La commande Précharge ferme la rangée ${run.bank.open}.`,
    };
  if (command === "activate")
    return {
      en: `Activate opens row ${row} and copies it into the row buffer.`,
      ja: `アクティベートで行${row}を開き、行バッファに写します。`,
      fr: `La commande Activation ouvre la rangée ${row} et la copie dans le tampon de rangée.`,
    };
  return kind === "hit"
    ? {
        en: `Row hit! Row ${row} is already in the row buffer, so the chip only picks the column.`,
        ja: `行ヒット！ 行${row}はもう行バッファにあるので、チップは列を選ぶだけです。`,
        fr: `Succès de rangée ! La rangée ${row} est déjà dans le tampon de rangée, donc la puce n’a plus qu’à choisir la colonne.`,
      }
    : { en: `Read picks the column out of the row buffer.`, ja: `リードで、行バッファから列を選び出します。`, fr: `La commande Lecture choisit la colonne dans le tampon de rangée.` };
}

const STRIP_X = 40;
const STRIP_W = 190;
const stripY = (r: number) => 34 + r * 22;
const BUFFER_Y = stripY(ROWS) + 16;
const BIT_W = STRIP_W / COLS;

function BankView({ run, onRow, full }: { run: Run; onRow: (row: number) => void; full: boolean }) {
  const t = useT();
  const open = openRow(run);
  const command = run.current ? run.current.access.commands[run.current.step] : null;
  const target = run.current?.access.row ?? null;
  const closing = command === "precharge" ? run.bank.open : null;
  const key = (row: number) => (e: KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onRow(row);
    }
  };
  const bits = (row: number, y: number, h: number) =>
    rowBits(0, row).map((bit, c) => (
      <rect
        key={c}
        x={STRIP_X + c * BIT_W + 3}
        y={y + 3}
        width={BIT_W - 6}
        height={h - 6}
        rx={2}
        style={{ fill: bit ? "color-mix(in srgb, var(--electron) 55%, var(--panel))" : "var(--off)" }}
      />
    ));

  return (
    <svg viewBox="0 0 250 290" className="addressing-bank" role="group" aria-label={t({ en: "One bank with 8 rows", ja: "8行のバンク1つ", fr: "Un banc de 8 rangées" })}>
      <text x={STRIP_X + STRIP_W / 2} y={20} textAnchor="middle" fontSize={15} fontWeight={800} style={{ fill: "var(--text)" }}>
        {t({ en: "Bank", ja: "バンク", fr: "Banc" })}
      </text>
      {Array.from({ length: ROWS }, (_, r) => {
        const lit = r === target && command === "activate";
        return (
          <g
            key={r}
            className={full ? "addressing-row full" : "addressing-row"}
            role="button"
            tabIndex={full ? -1 : 0}
            aria-label={t({ en: `Read row ${r}`, ja: `行${r}を読み出す`, fr: `Lire la rangée ${r}` })}
            aria-disabled={full}
            onClick={() => !full && onRow(r)}
            onKeyDown={key(r)}
          >
            <text x={STRIP_X - 10} y={stripY(r) + 13} textAnchor="end" fontSize={12} style={{ fill: "var(--muted)", fontFamily: "var(--mono)" }}>
              {r}
            </text>
            <rect
              x={STRIP_X}
              y={stripY(r)}
              width={STRIP_W}
              height={18}
              rx={4}
              strokeWidth={lit || r === open ? 2 : 1}
              style={{ fill: "var(--panel-2)", stroke: lit ? COMMAND.activate.color : r === open ? "var(--accent)" : "var(--line)" }}
            />
            {bits(r, stripY(r), 18)}
          </g>
        );
      })}

      <rect
        x={STRIP_X - 4}
        y={BUFFER_Y - 4}
        width={STRIP_W + 8}
        height={30}
        rx={6}
        strokeWidth={command === "read" ? 2.5 : 1.5}
        strokeDasharray={open === null ? "4 4" : undefined}
        style={{ fill: "none", stroke: command === "read" ? COMMAND.read.color : "var(--accent)" }}
      />
      {open !== null && (
        <motion.g
          key={`buffer-${open}-${run.done.length}`}
          initial={command === "activate" ? { y: stripY(open) - BUFFER_Y, opacity: 0.4 } : false}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
        >
          {bits(open, BUFFER_Y, 22)}
        </motion.g>
      )}
      {closing !== null && closing !== undefined && (
        <motion.g
          key={`writeback-${closing}-${run.done.length}`}
          initial={{ y: 0, opacity: 1 }}
          animate={{ y: stripY(closing) - BUFFER_Y, opacity: 0 }}
          transition={{ duration: 0.5, ease: "easeIn" }}
        >
          {bits(closing, BUFFER_Y, 22)}
        </motion.g>
      )}
      <text x={STRIP_X + STRIP_W / 2} y={BUFFER_Y + 46} textAnchor="middle" fontSize={13} style={{ fill: "var(--muted)" }}>
        {open === null
          ? t({ en: "row buffer: empty", ja: "行バッファ：空", fr: "tampon de rangée : vide" })
          : t({ en: `row buffer: row ${open}`, ja: `行バッファ：行${open}`, fr: `tampon de rangée : rangée ${open}` })}
      </text>
    </svg>
  );
}

const LANE_X = 112;
const LANE_W = 316;
const laneY = (i: number) => 36 + i * 28;
const AXIS_Y = laneY(MAX_READS) + 4;

function Timeline({ run }: { run: Run }) {
  const t = useT();
  const lanes: { access: Access; shown: number }[] = [
    ...run.done.map((access) => ({ access, shown: access.commands.length })),
    ...(run.current ? [{ access: run.current.access, shown: run.current.step + 1 }] : []),
  ];
  let end = 0;
  const starts = lanes.map(({ access }) => {
    const start = end;
    end += access.ns;
    return start;
  });
  const span = Math.max(250, Math.ceil(end / 50) * 50);
  const x = (ns: number) => LANE_X + (ns / span) * LANE_W;
  const ticks = Array.from({ length: span / 50 + 1 }, (_, i) => i * 50);
  const total = run.done.reduce((s, a) => s + a.ns, 0);

  return (
    <svg viewBox="0 0 440 300" className="addressing-timeline" role="img" aria-label={t({ en: `Timeline, ${total} ns so far`, ja: `タイムライン、ここまで ${total} ns`, fr: `Chronologie, ${total} ns jusqu’ici` })}>
      <text x={LANE_X} y={20} fontSize={13} fontWeight={700} style={{ fill: "var(--muted)" }}>
        {t({ en: "time for each read", ja: "読み出しごとの時間", fr: "temps de chaque lecture" })}
      </text>
      <text x={LANE_X + LANE_W} y={20} textAnchor="end" fontSize={15} fontWeight={800} style={{ fill: "var(--text)", fontFamily: "var(--mono)" }}>
        {t({ en: `total ${total} ns`, ja: `合計 ${total} ns`, fr: `total ${total} ns` })}
      </text>
      {ticks.map((ns) => (
        <g key={ns}>
          <line x1={x(ns)} x2={x(ns)} y1={laneY(0) - 4} y2={AXIS_Y} strokeDasharray="2 4" style={{ stroke: "var(--line)" }} />
          <text x={x(ns)} y={AXIS_Y + 16} textAnchor="middle" fontSize={11} style={{ fill: "var(--muted)", fontFamily: "var(--mono)" }}>
            {ns}
          </text>
        </g>
      ))}
      <text x={LANE_X + LANE_W} y={AXIS_Y + 34} textAnchor="end" fontSize={11} style={{ fill: "var(--muted)" }}>
        {t({ en: "nanoseconds", ja: "ナノ秒（ns）", fr: "nanosecondes" })}
      </text>
      {lanes.map(({ access, shown }, i) => {
        const y = laneY(i);
        let at = starts[i]!;
        return (
          <g key={i}>
            <text x={8} y={y + 15} fontSize={12} style={{ fill: "var(--muted)" }}>
              {t({ en: `row ${access.row}`, ja: `行${access.row}`, fr: `rangée ${access.row}` })}
            </text>
            <text x={LANE_X - 8} y={y + 15} textAnchor="end" fontSize={12} fontWeight={800} style={{ fill: KIND[access.kind].color }}>
              {t(KIND[access.kind].name)}
            </text>
            {access.commands.slice(0, shown).map((c, j) => {
              const from = at;
              at += COMMAND_NS[c];
              const fresh = run.current?.access === access && j === shown - 1;
              return (
                <g key={c} style={{ fill: COMMAND[c].color }}>
                  <motion.rect
                    x={x(from)}
                    y={y}
                    height={20}
                    rx={3}
                    initial={fresh ? { width: 0 } : false}
                    animate={{ width: x(from + COMMAND_NS[c]) - x(from) - 1.5 }}
                    transition={{ duration: 0.4 }}
                  />
                </g>
              );
            })}
          </g>
        );
      })}
    </svg>
  );
}

export function RowHits() {
  const t = useT();
  const [run, setRun] = useState<Run>(IDLE_RUN);
  useTicker(run.current !== null, 650, () => setRun(tickRun));
  const reads = run.done.length + (run.current ? 1 : 0) + run.queue.length;
  const total = run.done.reduce((s, a) => s + a.ns, 0);

  return (
    <Stage
      title={{ en: "Row hit or row miss", ja: "行ヒットか、行ミスか", fr: "Succès ou défaut de rangée" }}
      hint={{
        en: 'Press "6 reads in row 3", then press "6 reads that change rows", and compare the totals. Each command takes the same time, so count how many commands each read needs. Then click rows yourself and try to get only hits.',
        ja: "「行3から6回読む」を押し、次に「行を変えながら6回読む」を押して、合計の時間を比べましょう。コマンド1つの時間はどれも同じなので、読み出しごとにコマンドがいくつ要るかを数えましょう。次は自分で行をクリックして、ヒットだけを狙ってみましょう。",
        fr: "Appuyez sur « 6 lectures dans la rangée 3 », puis sur « 6 lectures qui changent de rangée », et comparez les totaux. Chaque commande prend le même temps : comptez donc combien de commandes demande chaque lecture. Ensuite, cliquez vous-même sur des rangées et essayez de n’obtenir que des succès.",
      }}
    >
      <div className="addressing-hits">
        <BankView run={run} full={reads >= MAX_READS} onRow={(row) => setRun((r) => enqueue(r, [row]))} />
        <Timeline run={run} />
      </div>
      <div className="addressing-legend">
        {COMMANDS.map((c) => (
          <span key={c}>
            <i style={{ background: COMMAND[c].color }} />
            <strong>{t(COMMAND[c].name)}</strong> {t(COMMAND[c].does)}
            {t({ en: ", ", ja: "、", fr: ", " })}
            {COMMAND_NS[c]} ns
          </span>
        ))}
      </div>
      <div className="controls">
        <button type="button" className="btn" onClick={() => setRun(enqueue(IDLE_RUN, SAME_ROW))}>
          {t({ en: "6 reads in row 3", ja: "行3から6回読む", fr: "6 lectures dans la rangée 3" })}
        </button>
        <button type="button" className="btn" onClick={() => setRun(enqueue(IDLE_RUN, JUMPING))}>
          {t({ en: "6 reads that change rows", ja: "行を変えながら6回読む", fr: "6 lectures qui changent de rangée" })}
        </button>
        <button type="button" className="btn" onClick={() => setRun(IDLE_RUN)}>
          {t({ en: "Reset", ja: "リセット", fr: "Réinitialiser" })}
        </button>
      </div>
      <p className="addressing-status" aria-live="polite">
        {t(caption(run, total))}
        {reads >= MAX_READS && !run.current && t({ en: " Press Reset to start over.", ja: " 「リセット」で最初からやり直せます。", fr: " Appuyez sur « Réinitialiser » pour recommencer." })}
      </p>
    </Stage>
  );
}
