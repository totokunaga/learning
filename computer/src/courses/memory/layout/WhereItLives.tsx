import { useLayoutEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Stage } from "../../../components/ui";
import { useLang, useT, type Bi } from "../../../i18n";
import { CodeListing } from "./CodeListing";
import { MAP_H, MAP_W, MemoryMap, SEGMENT_COLOR, SEGMENT_NAME, layoutChips, type Chip, type SegmentLook } from "./MemoryMap";
import { ITEMS, MAP_ORDER, SOURCE, linePieces, placeOf, type CodeItemId, type SegmentId } from "./program";

const PAD = 4;

/** C code stays as it is in both languages. Only the size of the malloc'd block is translated. */
const CHIP_LABEL: Record<CodeItemId, string | Bi> = {
  count: "count = 5",
  total: "total = 0",
  name: "name",
  ada: '"Ada"',
  square: "square",
  main: "main",
  n: "n",
  box: "box",
  block: { en: "8 bytes", ja: "8バイト", fr: "8 octets" },
};

const WHY: Record<CodeItemId, Bi> = {
  count: {
    en: "count is a global with a starting value, 5. It goes in the data segment. The 5 is stored in the program file, and the loader copies it in.",
    ja: "count は初期値 5 を持つグローバル変数です。データセグメントに入ります。5 という値はプログラムのファイルに入っていて、ローダがそれを写します。",
    fr: "count est une variable globale avec une valeur de départ, 5. Elle va dans le segment de données. Le 5 est stocké dans le fichier du programme, et le chargeur le recopie en mémoire.",
  },
  total: {
    en: "total is a global with no starting value, so C starts it at 0. It goes in the BSS segment, which starts out as all zeros.",
    ja: "total は初期値のないグローバル変数なので、C言語では 0 から始まります。最初はすべて 0 で埋まっている、BSSセグメントに入ります。",
    fr: "total est une variable globale sans valeur de départ : le C la met donc à 0. Elle va dans le segment BSS, qui démarre rempli de zéros.",
  },
  name: {
    en: 'name is a global pointer. Its starting value is the address of "Ada", so it goes in the data segment, next to count.',
    ja: 'name はグローバル変数のポインタです。初期値として "Ada" のアドレスを持つので、count と同じデータセグメントに入ります。',
    fr: `name est un pointeur global. Sa valeur de départ est l’adresse de "Ada" : il va donc dans le segment de données, à côté de count.`,
  },
  ada: {
    en: 'The string "Ada" is a constant: 4 bytes, A, d, a, and a null terminator. Constants are in the read-only part of the text segment, next to the code.',
    ja: '文字列 "Ada" は定数です。A、d、a とヌル終端の4バイトです。定数は、テキストセグメントの中の読み取り専用の部分に、コードと並んで置かれます。',
    fr: `La chaîne "Ada" est une constante : 4 octets, A, d, a et un caractère nul de fin. Les constantes sont dans la partie en lecture seule du segment de code, à côté du code.`,
  },
  square: {
    en: "The machine code for square goes in the text segment. The CPU fetches its instructions from here.",
    ja: "square の機械語は、テキストセグメントに入ります。CPUはここから命令を読み出します。",
    fr: "Le code machine de square va dans le segment de code. C’est là que le processeur va chercher ses instructions.",
  },
  main: {
    en: "main is a function too, so its machine code also goes in the text segment.",
    ja: "main も関数なので、その機械語もテキストセグメントに入ります。",
    fr: "main est aussi une fonction : son code machine va donc lui aussi dans le segment de code.",
  },
  n: {
    en: "n is a local variable. It is in main's stack frame and goes away when main returns.",
    ja: "n はローカル変数です。main のスタックフレームの中にあり、main が戻ると消えます。",
    fr: "n est une variable locale. Elle se trouve dans le cadre de pile de main et disparaît quand main se termine.",
  },
  box: {
    en: "box is a local variable too, so the pointer itself is on the stack. It holds the address of a block somewhere else.",
    ja: "box もローカル変数なので、ポインタそのものはスタックにあります。中身は、別の場所にあるブロックのアドレスです。",
    fr: "box est aussi une variable locale : le pointeur lui-même est donc sur la pile. Il contient l’adresse d’un bloc situé ailleurs.",
  },
  block: {
    en: "malloc(8) reserves 8 bytes on the heap and returns their address. They stay reserved until free(box), even after the function that asked for them returns.",
    ja: "malloc(8) はヒープに8バイトを確保して、そのアドレスを返します。確保した関数が戻ったあとも、free(box) を呼ぶまで確保されたままです。",
    fr: "malloc(8) réserve 8 octets sur le tas et renvoie leur adresse. Ils restent réservés jusqu’à free(box), même après la fin de la fonction qui les a demandés.",
  },
};

type Arrow = { d: string; head: string };

function arrowBetween(from: DOMRect, to: DOMRect, box: DOMRect, sideBySide: boolean): Arrow {
  const s = sideBySide
    ? { x: from.right - box.left + PAD, y: from.top - box.top + from.height / 2 }
    : { x: from.left - box.left + from.width / 2, y: from.bottom - box.top + PAD };
  const e = sideBySide
    ? { x: to.left - box.left - PAD, y: to.top - box.top + to.height / 2 }
    : { x: to.left - box.left + to.width / 2, y: to.top - box.top - PAD };
  const bend = sideBySide ? Math.max(40, (e.x - s.x) / 2) : Math.max(40, (e.y - s.y) / 2);
  const c1 = sideBySide ? { x: s.x + bend, y: s.y } : { x: s.x, y: s.y + bend };
  const c2 = sideBySide ? { x: e.x - bend, y: e.y } : { x: e.x, y: e.y - bend };
  const angle = Math.atan2(e.y - c2.y, e.x - c2.x);
  const wing = (a: number) => `${e.x - 10 * Math.cos(angle + a)},${e.y - 10 * Math.sin(angle + a)}`;
  return {
    d: `M${s.x},${s.y} C${c1.x},${c1.y} ${c2.x},${c2.y} ${e.x},${e.y}`,
    head: `M${wing(0.45)} L${e.x},${e.y} L${wing(-0.45)}`,
  };
}

export function WhereItLives() {
  const t = useT();
  const lang = useLang();
  const chipLabel = (l: string | Bi) => (typeof l === "string" ? l : t(l));
  const reduce = useReducedMotion();
  const [placed, setPlaced] = useState<readonly CodeItemId[]>([]);
  const [current, setCurrent] = useState<CodeItemId | null>(null);
  const [arrow, setArrow] = useState<Arrow | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const codeRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const tokens = useRef(new Map<CodeItemId, HTMLButtonElement>());

  const chips: Chip[] = ITEMS.filter((it) => placed.includes(it.id)).map((it) => ({
    key: it.id,
    place: placeOf(it.thing),
    label: chipLabel(CHIP_LABEL[it.id]),
    lit: it.id === current,
  }));
  const currentItem = ITEMS.find((it) => it.id === current);
  const currentSegment = currentItem ? placeOf(currentItem.thing).segment : null;
  const segments = Object.fromEntries(
    MAP_ORDER.map((id): [SegmentId, SegmentLook] => [id, { ready: true, lit: id === currentSegment }]),
  ) as Record<SegmentId, SegmentLook>;

  useLayoutEffect(() => {
    if (!current) return setArrow(null);
    const measure = () => {
      const box = boxRef.current, code = codeRef.current, svg = svgRef.current, token = tokens.current.get(current);
      if (!box || !code || !svg || !token) return;
      const target = layoutChips(chips).get(current)!;
      const svgRect = svg.getBoundingClientRect();
      const k = svgRect.width / MAP_W;
      const to = new DOMRect(svgRect.left + target.x * k, svgRect.top + target.y * k, target.w * k, target.h * k);
      const sideBySide = svgRect.left >= code.getBoundingClientRect().right - 1;
      setArrow(arrowBetween(token.getBoundingClientRect(), to, box.getBoundingClientRect(), sideBySide));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(boxRef.current!);
    return () => ro.disconnect();
  }, [current, placed, lang]);

  const pick = (id: CodeItemId) => {
    setCurrent(id);
    setPlaced((p) => (p.includes(id) ? p : [...p, id]));
  };

  const firstTime = current !== null && placed.at(-1) === current;
  const message: Bi = current
    ? WHY[current]
    : placed.length === ITEMS.length
      ? {
          en: "Every piece of the program is on the map. Code and constants are at the bottom, then globals, then the heap. The stack is at the top.",
          ja: "プログラムのすべての部品が地図に載りました。いちばん下にコードと定数、その上にグローバル変数、さらにその上にヒープがあります。スタックはいちばん上です。",
          fr: "Chaque morceau du programme est sur la carte. Le code et les constantes sont en bas, puis les variables globales, puis le tas. La pile est en haut.",
        }
      : {
          en: "Click any underlined part of the program to see where it goes in memory.",
          ja: "プログラムの下線のついた部分をクリックすると、それがメモリのどこに置かれるかがわかります。",
          fr: "Cliquez sur une partie soulignée du programme pour voir où elle va en mémoire.",
        };

  return (
    <Stage
      title={{ en: "Where does it go?", ja: "どこに置かれる？", fr: "Où va chaque morceau ?" }}
      hint={{
        en: "Click each underlined name. A label with that name moves to the segment where it lives and stays there. Reading the code: in a line that makes a variable, such as char *name, the * makes name a pointer. In x * x, the * means multiply. void means main takes no parameters. The line #include <stdlib.h> lets the program use malloc and free.",
        ja: "下線のついた名前を1つずつクリックしましょう。その名前の名札が置き場所のセグメントに入り、そのまま残ります。コードの読み方：char *name のように変数を作る行の * は、その変数をポインタにします。x * x の * はかけ算です。void は、main が引数を受け取らないという意味です。#include <stdlib.h> は、malloc と free を使うための1行です。",
        fr: "Cliquez sur chaque nom souligné. Une étiquette portant ce nom rejoint le segment où il se trouve et y reste. Pour lire le code : dans une ligne qui crée une variable, comme char *name, l’étoile * fait de name un pointeur. Dans x * x, le * veut dire multiplier. void signifie que main ne prend aucun paramètre. La ligne #include <stdlib.h> permet au programme d’utiliser malloc et free.",
      }}
    >
      <div className="layout-where" ref={boxRef}>
        <div className="layout-where-code" ref={codeRef}>
          <CodeListing
            lines={SOURCE}
            label={{ en: "A short C program", ja: "短いC言語のプログラム", fr: "Un court programme en C" }}
            render={(line) => {
              const pieces = linePieces(line);
              if (pieces.length === 0) return " ";
              return pieces.map((p, i) =>
                p.item === null ? (
                  <span key={i}>{p.text}</span>
                ) : (
                  <button
                    key={i}
                    type="button"
                    ref={(el) => {
                      if (el) tokens.current.set(p.item!, el);
                      else tokens.current.delete(p.item!);
                    }}
                    className={[
                      "layout-token",
                      placed.includes(p.item) ? "placed" : "",
                      p.item === current ? "current" : "",
                    ].join(" ")}
                    onClick={() => pick(p.item!)}
                    aria-label={t({ en: `Where does ${p.text} go?`, ja: `${p.text} はどこに置かれる？`, fr: `Où va ${p.text} ?` })}
                  >
                    {p.text}
                  </button>
                ),
              );
            }}
          />
        </div>
        <svg
          ref={svgRef}
          className="layout-where-map"
          viewBox={`0 0 ${MAP_W} ${MAP_H}`}
          width={MAP_W * 1.2}
          role="img"
          aria-label={t({
            en: `Memory map with five segments. ${chips.length} of ${ITEMS.length} parts placed.`,
            ja: `5つのセグメントがあるメモリマップ。${ITEMS.length}個のうち${chips.length}個を配置済み。`,
            fr: `Carte mémoire à cinq segments. ${chips.length} morceaux placés sur ${ITEMS.length}.`,
          })}
        >
          <MemoryMap segments={segments} chips={chips} chipDelay={firstTime && !reduce ? 0.45 : 0} />
        </svg>
        <svg className="layout-arrow" aria-hidden>
          {arrow && (
            <g key={current} style={{ color: currentSegment ? SEGMENT_COLOR[currentSegment] : undefined }}>
              <motion.path
                d={arrow.d}
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: reduce ? 0 : 0.45, ease: "easeInOut" }}
              />
              <motion.path d={arrow.head} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: reduce ? 0 : 0.4 }} />
            </g>
          )}
        </svg>
      </div>
      <p className="layout-why" aria-live="polite">
        {currentSegment && (
          <strong className="layout-seg-tag" style={{ color: SEGMENT_COLOR[currentSegment] }}>
            {t(SEGMENT_NAME[currentSegment])}
          </strong>
        )}
        {t(message)}
      </p>
      <div className="controls">
        <button
          className="btn"
          onClick={() => {
            setPlaced(ITEMS.map((it) => it.id));
            setCurrent(null);
          }}
          disabled={placed.length === ITEMS.length && current === null}
        >
          {t({ en: "Place them all", ja: "全部を配置する", fr: "Tout placer" })}
        </button>
        <button
          className="btn"
          onClick={() => {
            setPlaced([]);
            setCurrent(null);
          }}
          disabled={placed.length === 0}
        >
          {t({ en: "Clear the map", ja: "地図を空にする", fr: "Vider la carte" })}
        </button>
        <span className="layout-count">
          {placed.length} / {ITEMS.length}
        </span>
      </div>
    </Stage>
  );
}
