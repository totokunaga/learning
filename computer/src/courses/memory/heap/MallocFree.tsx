import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Stage, useTicker } from "../../../components/ui";
import { useT, type Bi } from "../../../i18n";
import { FRAGMENT_SCRIPT, freeBytes, largestHole, newSandbox, run, type Cmd, type Sandbox, type SandboxEvent } from "./allocator";
import { HeapStrip, STRIP_W, STRIP_X, addr } from "./HeapStrip";

const SIZE = 64;
const SIZES = [8, 16, 24, 32] as const;
const STRIP_Y = 52;

type LogLine = { id: number; code: string; result: string | null; bad: boolean };

function logLine(id: number, e: SandboxEvent): LogLine {
  switch (e.kind) {
    case "malloc":
      return { id, code: `char *${e.name} = malloc(${e.size});`, result: `// ${addr(e.at)}`, bad: false };
    case "malloc-fail":
      return { id, code: `char *${e.name} = malloc(${e.size});`, result: "// NULL", bad: true };
    case "free":
      return { id, code: `free(${e.name});`, result: null, bad: false };
  }
}

function say(e: SandboxEvent): Bi {
  switch (e.kind) {
    case "malloc": {
      const rest: Bi = e.split
        ? { en: " The hole was bigger, so malloc split it and the rest stays free.", ja: "穴のほうが大きかったので、malloc はそれを分けて、残りを空きのままにしました。", fr: " Le trou était plus grand : malloc l’a donc coupé, et le reste demeure libre." }
        : { en: "", ja: "", fr: "" };
      return {
        en: `malloc(${e.size}) returns ${addr(e.at)}, so ${e.name} points there. It took the first free hole big enough.${rest.en}`,
        ja: `malloc(${e.size}) は ${addr(e.at)} を返し、${e.name} はそこを指します。十分に大きい最初の空きを使いました。${rest.ja}`,
        fr: `malloc(${e.size}) renvoie ${addr(e.at)} : ${e.name} pointe donc là. Il a pris le premier trou libre assez grand.${rest.fr}`,
      };
    }
    case "malloc-fail":
      if (e.free < e.size)
        return {
          en: `malloc(${e.size}) returns NULL (the null pointer, 0). Only ${e.free} bytes are free.`,
          ja: `malloc(${e.size}) は NULL（ヌルポインタ、つまり0）を返します。空きが${e.free}バイトしかありません。`,
          fr: `malloc(${e.size}) renvoie NULL (le pointeur nul, 0). Seuls ${e.free} octets sont libres.`,
        };
      return {
        en: `malloc(${e.size}) returns NULL (the null pointer, 0)! ${e.free} bytes are free in total, but the biggest hole is only ${e.largest} bytes. A block must be in one piece. That is fragmentation.`,
        ja: `malloc(${e.size}) は NULL（ヌルポインタ、つまり0）を返します！ 空きは全部で${e.free}バイトあるのに、いちばん大きい穴は${e.largest}バイトしかありません。ブロックは1つながりでなければなりません。これが断片化です。`,
        fr: `malloc(${e.size}) renvoie NULL (le pointeur nul, 0) ! ${e.free} octets sont libres au total, mais le plus grand trou ne fait que ${e.largest} octets. Un bloc doit être d’un seul tenant. C’est la fragmentation.`,
      };
    case "free": {
      const merge: Bi =
        e.merged > 0
          ? {
              en: ` It merges with ${e.merged === 1 ? "the free block next to it" : "the free blocks on both sides"} into one bigger hole.`,
              ja: `${e.merged === 1 ? "となりの空き" : "両どなりの空き"}とつながって、1つの大きな穴になります。`,
              fr: ` Il fusionne avec ${e.merged === 1 ? "le bloc libre voisin" : "les blocs libres des deux côtés"} en un seul trou plus grand.`,
            }
          : { en: "", ja: "", fr: "" };
      return {
        en: `free(${e.name}) gives the ${e.size} bytes at ${addr(e.at)} back to the heap.${merge.en}`,
        ja: `free(${e.name}) で、${addr(e.at)} にある${e.size}バイトがヒープに返されます。${merge.ja}`,
        fr: `free(${e.name}) rend au tas les ${e.size} octets situés à ${addr(e.at)}.${merge.fr}`,
      };
    }
  }
}

const START: Bi = {
  en: "The heap has 64 bytes, all free. Call malloc to take a block. Click a block, or its free button, to give it back.",
  ja: "ヒープには64バイトあり、すべて空いています。malloc でブロックを確保しましょう。ブロックか、その free のボタンをクリックすると返せます。",
  fr: "Le tas fait 64 octets, tous libres. Appelez malloc pour prendre un bloc. Cliquez sur un bloc, ou sur son bouton free, pour le rendre.",
};

export function MallocFree() {
  const t = useT();
  const [box, setBox] = useState<Sandbox>(() => newSandbox(SIZE));
  const [log, setLog] = useState<readonly LogLine[]>([]);
  const [last, setLast] = useState<SandboxEvent | null>(null);
  const [queue, setQueue] = useState<readonly Cmd[]>([]);
  const busy = queue.length > 0;

  const apply = (s: Sandbox, cmd: Cmd) => {
    const { next, event } = run(s, cmd);
    setBox(next);
    setLast(event);
    setLog((l) => [...l, logLine((l.at(-1)?.id ?? 0) + 1, event)].slice(-6));
  };

  useTicker(busy, 900, () => {
    const [cmd, ...rest] = queue;
    if (cmd) apply(box, cmd);
    setQueue(rest);
  });

  const reset = () => {
    setBox(newSandbox(SIZE));
    setLog([]);
    setLast(null);
    setQueue([]);
  };

  const fail = last?.kind === "malloc-fail" ? last : null;
  const failKey = log.at(-1)?.id ?? 0;
  const px = STRIP_W / SIZE;

  return (
    <Stage
      title={{ en: "malloc and free", ja: "malloc と free", fr: "malloc et free" }}
      hint={{
        en: 'Press "Fragment the heap", then free b and try malloc(24) again.',
        ja: "「ヒープを断片化する」を押してから、b を free して、もう一度 malloc(24) を試しましょう。",
        fr: "Appuyez sur « Fragmenter le tas », puis libérez b et réessayez malloc(24).",
      }}
    >
      <svg
        viewBox="0 0 400 140"
        width={600}
        className="heap-strip"
        role="img"
        aria-label={t({
          en: `A 64-byte heap with ${box.ptrs.length} blocks in use and ${freeBytes(box.heap)} bytes free`,
          ja: `64バイトのヒープ。使用中のブロックが${box.ptrs.length}個、空きが${freeBytes(box.heap)}バイト`,
          fr: `Un tas de 64 octets avec ${box.ptrs.length} blocs utilisés et ${freeBytes(box.heap)} octets libres`,
        })}
      >
        <text x={STRIP_X} y={STRIP_Y - 10} fontSize={12} fontWeight={800} style={{ fill: "var(--warn)" }}>
          {t({ en: "heap", ja: "ヒープ", fr: "tas" })}
        </text>
        <HeapStrip
          heap={box.heap}
          y={STRIP_Y}
          blockLabel={(b) => box.ptrs.find((p) => p.at === b.start)?.name ?? ""}
          onBlock={busy ? undefined : (b) => {
            const p = box.ptrs.find((p) => p.at === b.start);
            if (p) apply(box, { kind: "free", name: p.name });
          }}
        />
        <AnimatePresence>
          {fail && (
            <motion.g
              key={failKey}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: [0, 1, 1, 0], y: 0, x: [0, -8, 8, -6, 6, 0] }}
              transition={{ duration: 1.6, opacity: { times: [0, 0.1, 0.8, 1], duration: 2.4 } }}
            >
              <rect x={STRIP_X + 2} y={6} width={fail.size * px - 4} height={26} rx={6} strokeDasharray="4 3" style={{ fill: "color-mix(in srgb, var(--bad) 25%, transparent)", stroke: "var(--bad)" }} />
              <text x={STRIP_X + (fail.size * px) / 2} y={23} textAnchor="middle" fontSize={11} fontWeight={800} style={{ fill: "var(--bad)" }}>
                {t({ en: `${fail.size} B: no fit`, ja: `${fail.size}B：入らない`, fr: `${fail.size} B : ne tient pas` })}
              </text>
            </motion.g>
          )}
        </AnimatePresence>
      </svg>

      <div className="heap-readout">
        <span>
          {t({ en: "Free: ", ja: "空き：", fr: "Libre : " })}
          <b>{freeBytes(box.heap)} B</b>
        </span>
        <span>
          {t({ en: "Largest hole: ", ja: "いちばん大きい穴：", fr: "Plus grand trou : " })}
          <b>{largestHole(box.heap)} B</b>
        </span>
      </div>

      <p className={fail ? "heap-say bad" : "heap-say"} aria-live="polite">
        {t(last ? say(last) : START)}
      </p>

      <div className="heap-panel">
        <div className="heap-buttons">
          <div className="controls">
            {SIZES.map((n) => (
              <button key={n} className="btn mono" onClick={() => apply(box, { kind: "malloc", size: n })} disabled={busy}>
                {`malloc(${n})`}
              </button>
            ))}
          </div>
          <div className="controls">
            {box.ptrs.map((p) => (
              <button key={p.name} className="btn mono" onClick={() => apply(box, { kind: "free", name: p.name })} disabled={busy}>
                {`free(${p.name})`}
              </button>
            ))}
          </div>
          <div className="controls">
            <button
              className="btn primary"
              onClick={() => {
                reset();
                setQueue(FRAGMENT_SCRIPT);
              }}
              disabled={busy}
            >
              {t({ en: "Fragment the heap", ja: "ヒープを断片化する", fr: "Fragmenter le tas" })}
            </button>
            <button className="btn" onClick={reset} disabled={busy || log.length === 0}>
              {t({ en: "Start over", ja: "最初から", fr: "Recommencer" })}
            </button>
          </div>
        </div>
        <ol className="heap-log" aria-label={t({ en: "The C calls so far", ja: "ここまでに実行したCの呼び出し", fr: "Les appels C jusqu’ici" })}>
          <AnimatePresence initial={false}>
            {log.map((l) => (
              <motion.li key={l.id} layout initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}>
                {l.code}
                {l.result && <span className={l.bad ? "heap-log-result bad" : "heap-log-result"}> {l.result}</span>}
              </motion.li>
            ))}
          </AnimatePresence>
          {log.length === 0 && <li className="heap-log-empty">{"// ..."}</li>}
        </ol>
      </div>
    </Stage>
  );
}
