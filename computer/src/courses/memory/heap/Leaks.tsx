import { useState } from "react";
import { motion } from "motion/react";
import { Stage } from "../../../components/ui";
import { useT, type Bi } from "../../../i18n";
import { CodeListing } from "../layout/CodeListing";
import { LEAK_SCRIPT, VARS, bytesAt, codeOf, exec, freeBytes, leaked, newWorld, reachable, sweep, type World } from "./allocator";
import { HeapStrip, STRIP_W, STRIP_X, addr } from "./HeapStrip";

const SIZE = 64;
const WORLDS: readonly World[] = LEAK_SCRIPT.reduce<World[]>((ws, line) => [...ws, exec(ws.at(-1)!, line)], [newWorld(SIZE)]);
const FULL = WORLDS.at(-1)!;
const SWEPT = sweep(FULL);
const MARKED = reachable(FULL);
const SOURCE = LEAK_SCRIPT.map(codeOf);

const VAR_W = 100;
const VAR_H = 46;
const VAR_Y = 28;
const varX = (i: number) => 20 + i * 130;
const STRIP_Y = 168;

type Gc = "none" | "marked" | "swept";

const list = (starts: readonly number[]) => starts.map(addr).join(", ");

function narrate(lines: number, gc: Gc): Bi {
  if (gc === "marked")
    return {
      en: `A garbage collector starts from the variables on the stack and follows each pointer. It marks every block it reaches: ${list(MARKED)}.`,
      ja: `ガベージコレクタは、スタックにある変数から出発して、それぞれのポインタをたどります。たどり着いたブロックすべてに印をつけます。${list(MARKED)} です。`,
      fr: `Un ramasse-miettes part des variables de la pile et suit chaque pointeur. Il marque chaque bloc qu’il atteint : ${list(MARKED)}.`,
    };
  if (gc === "swept")
    return {
      en: `Then it sweeps. It frees every block it did not mark. ${freeBytes(SWEPT.next.heap)} bytes are free again, so the next malloc(16) would work.`,
      ja: `次にスイープします。印のついていないブロックを、すべて解放します。空きが${freeBytes(SWEPT.next.heap)}バイトに戻ったので、次の malloc(16) は成功します。`,
      fr: `Puis il balaie. Il libère chaque bloc qu’il n’a pas marqué. ${freeBytes(SWEPT.next.heap)} octets sont de nouveau libres : le prochain malloc(16) réussirait donc.`,
    };
  if (lines === 0)
    return {
      en: "main has three pointer variables on the stack, and the heap is empty. Press Next line to run the program.",
      ja: "main には、スタック上にポインタ変数が3つあります。ヒープは空っぽです。「次の行へ」を押して、プログラムを実行しましょう。",
      fr: "main a trois variables pointeurs sur la pile, et le tas est vide. Appuyez sur Ligne suivante pour exécuter le programme.",
    };
  const line = LEAK_SCRIPT[lines - 1]!;
  const before = WORLDS[lines - 1]!;
  const after = WORLDS[lines]!;
  const target = after.vars[line.v];
  const fresh = leaked(after).filter((b) => !leaked(before).includes(b));
  const leakedBytes = bytesAt(after.heap, leaked(after));

  const what: Bi =
    line.kind === "copy"
      ? { en: `${line.v} = ${line.from} copies the address. Now ${line.v} and ${line.from} point at the same block.`, ja: `${line.v} = ${line.from} でアドレスを写します。これで ${line.v} と ${line.from} は同じブロックを指します。`, fr: `${line.v} = ${line.from} copie l’adresse. ${line.v} et ${line.from} pointent maintenant sur le même bloc.` }
      : target === null || target === undefined
        ? {
            en: `malloc returns NULL, so ${line.v} is NULL. The heap is full, yet ${leakedBytes} of its ${SIZE} bytes are blocks no variable points at.`,
            ja: `malloc が NULL を返したので、${line.v} は NULL です。ヒープはいっぱいですが、${SIZE}バイトのうち${leakedBytes}バイトは、どの変数からも指されていないブロックです。`,
            fr: `malloc renvoie NULL : ${line.v} vaut donc NULL. Le tas est plein, et pourtant ${leakedBytes} de ses ${SIZE} octets sont des blocs vers lesquels aucune variable ne pointe.`,
          }
        : { en: `${line.v} gets a ${line.size}-byte block at ${addr(target)}.`, ja: `${line.v} が、${addr(target)} にある${line.size}バイトのブロックを受け取ります。`, fr: `${line.v} reçoit un bloc de ${line.size} octets à ${addr(target)}.` };
  const leak: Bi = fresh.length
    ? {
        en: ` Nothing points at the block at ${list(fresh)} anymore, so the program can never free it. That block has leaked.`,
        ja: `${list(fresh)} のブロックは、もうどこからも指されていないので、プログラムは二度と解放できません。このブロックはリークしました。`,
        fr: ` Plus rien ne pointe vers le bloc situé à ${list(fresh)} : le programme ne pourra jamais le libérer. C’est une fuite.`,
      }
    : { en: "", ja: "", fr: "" };
  const full: Bi =
    line.kind === "malloc" && target !== null && freeBytes(after.heap) === 0 ? { en: " The heap is now full.", ja: "これでヒープはいっぱいです。", fr: " Le tas est maintenant plein." } : { en: "", ja: "", fr: "" };
  return { en: what.en + leak.en + full.en, ja: what.ja + leak.ja + full.ja, fr: what.fr + leak.fr + full.fr };
}

export function Leaks() {
  const t = useT();
  const [lines, setLines] = useState(0);
  const [gc, setGc] = useState<Gc>("none");
  const world = gc === "swept" ? SWEPT.next : WORLDS[lines]!;
  const lost = leaked(world);
  const px = STRIP_W / SIZE;
  const blockCenter = (start: number) => {
    const b = world.heap.blocks.find((b) => b.start === start)!;
    return STRIP_X + (b.start + b.size / 2) * px;
  };

  const next = () => {
    if (lines < LEAK_SCRIPT.length) setLines(lines + 1);
    else if (gc === "none") setGc("marked");
    else setGc("swept");
  };
  const nextLabel: Bi =
    lines < LEAK_SCRIPT.length
      ? { en: "Next line ▶", ja: "次の行へ ▶", fr: "Ligne suivante ▶" }
      : gc === "none"
        ? { en: "Garbage collector: mark ✓", ja: "ガベージコレクタ：マーク ✓", fr: "Ramasse-miettes : marquer ✓" }
        : { en: "Garbage collector: sweep 🧹", ja: "ガベージコレクタ：スイープ 🧹", fr: "Ramasse-miettes : balayer 🧹" };

  return (
    <Stage
      title={{ en: "Pointers and leaks", ja: "ポインタとリーク", fr: "Pointeurs et fuites" }}
      hint={{
        en: "Run the program line by line, and watch for blocks that lose their last arrow. Then pretend this program ran in a language with a garbage collector, and run one to free them.",
        ja: "プログラムを1行ずつ実行して、最後の矢印をなくしたブロックに注目しましょう。そのあと、この言語にガベージコレクタがあるつもりで動かして、それらを解放しましょう。",
        fr: "Exécutez le programme ligne par ligne, et repérez les blocs qui perdent leur dernière flèche. Imaginez ensuite que ce programme tourne dans un langage doté d’un ramasse-miettes, et lancez-en un pour les libérer.",
      }}
    >
      <div className="heap-split">
        <div className="heap-code">
          <CodeListing
            lines={SOURCE}
            label={{ en: "A C program that leaks memory", ja: "メモリリークするC言語のプログラム", fr: "Un programme C qui a des fuites de mémoire" }}
            active={gc === "none" && lines > 0 ? lines - 1 : null}
          />
        </div>
        <svg
          viewBox="0 0 400 236"
          width={440}
          className="heap-leaks"
          role="img"
          aria-label={t({
            en: `Three pointer variables on the stack and a 64-byte heap. ${lost.length} blocks leaked.`,
            ja: `スタック上の3つのポインタ変数と、64バイトのヒープ。リークしたブロックは${lost.length}個。`,
            fr: `Trois variables pointeurs sur la pile et un tas de 64 octets. Blocs perdus : ${lost.length}.`,
          })}
        >
          <text x={STRIP_X} y={16} fontSize={12} fontWeight={800} style={{ fill: "var(--accent-2)" }}>
            {t({ en: "stack: main's frame", ja: "スタック：main のフレーム", fr: "pile : cadre de main" })}
          </text>
          {VARS.map((v, i) => {
            const value = world.vars[v];
            const x = varX(i);
            return (
              <g key={v} style={{ opacity: value === undefined ? 0.35 : 1, transition: "opacity .3s" }}>
                <rect x={x} y={VAR_Y} width={VAR_W} height={VAR_H} rx={8} strokeWidth={1.5} style={{ fill: "color-mix(in srgb, var(--accent-2) 14%, var(--panel))", stroke: "var(--accent-2)" }} />
                <text x={x + 8} y={VAR_Y + 16} fontSize={12} fontWeight={800} style={{ fill: "var(--accent-2)", fontFamily: "var(--mono)" }}>
                  {v}
                </text>
                <text x={x + VAR_W / 2} y={VAR_Y + 36} textAnchor="middle" fontSize={13} fontWeight={700} style={{ fill: value === null ? "var(--bad)" : "var(--text)", fontFamily: "var(--mono)" }}>
                  {value === undefined ? "" : value === null ? "NULL" : addr(value)}
                </text>
              </g>
            );
          })}

          <text x={STRIP_X} y={STRIP_Y - 10} fontSize={12} fontWeight={800} style={{ fill: "var(--warn)" }}>
            {t({ en: "heap", ja: "ヒープ", fr: "tas" })}
          </text>
          <HeapStrip
            heap={world.heap}
            y={STRIP_Y}
            h={44}
            look={(b) => (lost.includes(b.start) ? "leaked" : gc === "marked" && MARKED.includes(b.start) ? "marked" : "used")}
            tag={(b) =>
              lost.includes(b.start)
                ? t({ en: "leaked", ja: "リーク", fr: "fuite" })
                : gc === "marked" && MARKED.includes(b.start)
                  ? t({ en: "✓ marked", ja: "✓ 印あり", fr: "✓ marqué" })
                  : null
            }
          />

          <g style={{ color: "var(--accent-2)" }}>
            {VARS.map((v, i) => {
              const target = world.vars[v];
              if (target === null || target === undefined) return null;
              const x1 = varX(i) + VAR_W / 2;
              const y1 = VAR_Y + VAR_H;
              const x2 = blockCenter(target);
              const y2 = STRIP_Y - 2;
              const d = `M${x1},${y1} C${x1},${y1 + 46} ${x2},${y2 - 46} ${x2},${y2}`;
              const head = `M${x2 - 6},${y2 - 9} L${x2},${y2} L${x2 + 6},${y2 - 9}`;
              return (
                <g key={v} style={{ fill: "none", stroke: "currentColor", strokeWidth: 2.5, strokeLinecap: "round", strokeLinejoin: "round" }}>
                  <motion.path initial={{ pathLength: 0, d }} animate={{ pathLength: 1, d }} transition={{ duration: 0.5, ease: "easeInOut" }} />
                  <motion.path initial={{ opacity: 0, d: head }} animate={{ opacity: 1, d: head }} transition={{ duration: 0.5, ease: "easeInOut" }} />
                </g>
              );
            })}
          </g>
        </svg>
      </div>
      <p className={lost.length ? "heap-say bad" : "heap-say"} aria-live="polite">
        {t(narrate(lines, gc))}
      </p>
      <div className="controls">
        <button className="btn primary" onClick={next} disabled={gc === "swept"}>
          {t(nextLabel)}
        </button>
        <button
          className="btn"
          onClick={() => {
            setLines(0);
            setGc("none");
          }}
          disabled={lines === 0}
        >
          {t({ en: "Start over", ja: "最初から", fr: "Recommencer" })}
        </button>
        <span className="heap-readout-inline">
          {t({ en: `Leaked: ${bytesAt(world.heap, lost)} B`, ja: `リーク：${bytesAt(world.heap, lost)}B`, fr: `Fuite : ${bytesAt(world.heap, lost)} B` })}
        </span>
      </div>
    </Stage>
  );
}
