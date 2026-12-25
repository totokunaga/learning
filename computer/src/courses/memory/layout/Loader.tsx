import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Stage } from "../../../components/ui";
import { useT, type Bi } from "../../../i18n";
import { MAP_H, MAP_W, MemoryMap, SEGMENT_COLOR, bandOf, type Chip, type SegmentLook } from "./MemoryMap";
import {
  LOAD_STEPS,
  MAP_ORDER,
  PROGRAM_FILE,
  loadSnapshots,
  sectionOf,
  segmentOf,
  type Cell,
  type FileSection,
  type SegmentId,
} from "./program";

const SNAPSHOTS = loadSnapshots(PROGRAM_FILE);
const FLIGHT = 0.7;

const FILE_X = 4;
const FILE_W = 150;
const MAP_X = 204;
const VIEW_W = MAP_X + MAP_W + 2;

type Box = { x: number; y: number; w: number; h: number };
const SECTION_BOX: Record<FileSection, Box> = {
  header: { x: FILE_X + 8, y: 40, w: FILE_W - 16, h: 40 },
  text: { x: FILE_X + 8, y: 88, w: FILE_W - 16, h: 92 },
  data: { x: FILE_X + 8, y: 188, w: FILE_W - 16, h: 92 },
  bss: { x: FILE_X + 8, y: 288, w: FILE_W - 16, h: 54 },
};
const SECTION_COLOR: Record<FileSection, string> = {
  header: "var(--muted)",
  text: SEGMENT_COLOR.text,
  data: SEGMENT_COLOR.data,
  bss: SEGMENT_COLOR.bss,
};
const SECTION_NAME: Record<FileSection, Bi> = {
  header: { en: "header", ja: "ヘッダ", fr: "en-tête" },
  text: { en: "text", ja: "テキスト", fr: "code" },
  data: { en: "data", ja: "データ", fr: "données" },
  bss: { en: "BSS", ja: "BSS", fr: "BSS" },
};

const label = (c: Cell) => (c.value === null ? c.name : `${c.name} = ${c.value}`);

const STEP_TEXT: readonly Bi[] = [
  {
    en: "The program file is on the disk. The operating system has made a new, empty address space for it. Press Next to load the program.",
    ja: "プログラムのファイルはディスクの上にあります。OSは、このプログラムのために新しい空っぽのアドレス空間を用意しました。「次へ」を押して読み込みましょう。",
    fr: "Le fichier du programme est sur le disque. Le système d’exploitation lui a créé un nouvel espace d’adressage, vide. Appuyez sur Suivant pour charger le programme.",
  },
  {
    en: "The loader reads the file's header. The header says how big each part is and where in memory it goes.",
    ja: "ローダが、ファイルのヘッダを読みます。ヘッダには、それぞれの部分の大きさと、メモリのどこに置くかが書いてあります。",
    fr: "Le chargeur lit l’en-tête du fichier. L’en-tête indique la taille de chaque partie et l’endroit de la mémoire où elle va.",
  },
  {
    en: 'The loader copies the text section into the text segment. That section holds the machine code for square and main, and the constant "Ada". This segment is read-only, so a bug cannot overwrite the code.',
    ja: 'ローダは、テキストのセクションをテキストセグメントに写します。セクションに入っているのは、square と main の機械語と、定数 "Ada" です。このセグメントは読み取り専用なので、バグがあってもコードを書き換えられません。',
    fr: `Le chargeur copie la section de code dans le segment de code. Cette section contient le code machine de square et de main, ainsi que la constante "Ada". Ce segment est en lecture seule : un bug ne peut donc pas écraser le code.`,
  },
  {
    en: "Next it copies the data section. count gets its starting value, 5. name gets the address of \"Ada\".",
    ja: '次に、データのセクションを写します。count には初期値の 5 が入り、name には "Ada" のアドレスが入ります。',
    fr: `Il copie ensuite la section de données. count reçoit sa valeur de départ, 5. name reçoit l’adresse de "Ada".`,
  },
  {
    en: "The file stores only how big BSS is. total needs 4 bytes, so the loader sets aside 4 bytes and fills them with zeros.",
    ja: "ファイルには、BSSの大きさしか入っていません。total には4バイト必要なので、ローダは4バイトを用意して、0で埋めます。",
    fr: "Le fichier ne stocke que la taille du BSS. total a besoin de 4 octets : le chargeur réserve donc 4 octets et les remplit de zéros.",
  },
  {
    en: "The heap starts out empty, above BSS. It grows upward when malloc needs more room.",
    ja: "ヒープは、BSSより上に空っぽの状態で用意されます。malloc がもっと場所を必要とすると、上に向かって伸びます。",
    fr: "Le tas commence vide, au-dessus du BSS. Il grandit vers le haut quand malloc a besoin de plus de place.",
  },
  {
    en: "The stack goes near the top of the address space. It is empty for now and grows downward.",
    ja: "スタックは、アドレス空間のいちばん上のあたりに置かれます。今は空っぽで、下に向かって伸びます。",
    fr: "La pile se place près du haut de l’espace d’adressage. Elle est vide pour l’instant et grandit vers le bas.",
  },
  {
    en: "Finally the CPU jumps to the program's start code, which calls main. main's stack frame is the first one on the stack. The program is running.",
    ja: "最後に、CPUはプログラムの起動コードにジャンプし、起動コードが main を呼びます。main のスタックフレームが、スタックの最初のフレームです。これでプログラムが動き出しました。",
    fr: "Enfin, le processeur saute au code de démarrage du programme, qui appelle main. Le cadre de pile de main est le premier sur la pile. Le programme tourne.",
  },
];

const center = (b: Box) => ({ x: b.x + b.w / 2, y: b.y + b.h / 2 });

export function Loader() {
  const t = useT();
  const reduce = useReducedMotion();
  const [at, setAt] = useState(0);
  const mem = SNAPSHOTS[at]!;
  const step = at > 0 ? LOAD_STEPS[at - 1]! : null;
  const from = step ? sectionOf(step) : null;
  const into = step ? segmentOf(step) : null;
  const flying = step && from && into && from !== "header" ? { from, into } : null;

  const segments = Object.fromEntries(
    MAP_ORDER.map((id): [SegmentId, SegmentLook] => {
      const cells = mem[id];
      const empty = cells !== undefined && cells.length === 0;
      return [id, { ready: cells !== undefined, lit: id === into, note: empty ? t({ en: "empty", ja: "空", fr: "vide" }) : undefined }];
    }),
  ) as Record<SegmentId, SegmentLook>;

  const chips: Chip[] = MAP_ORDER.flatMap((id) =>
    (mem[id] ?? []).map((c) => ({
      key: `${id}/${c.name}`,
      place: { segment: id, part: c.part },
      label: id === "stack" ? t({ en: `${c.name}'s frame`, ja: `${c.name} のフレーム`, fr: `cadre de ${c.name}` }) : label(c),
    })),
  );

  const go = (to: number) => setAt(Math.max(0, Math.min(LOAD_STEPS.length, to)));

  const packet = flying && {
    from: center(SECTION_BOX[flying.from]),
    to: { x: MAP_X + MAP_W / 2, y: bandOf(flying.into).y + bandOf(flying.into).h / 2 },
    text: flying.from === "bss" ? t({ en: "4 bytes", ja: "4バイト", fr: "4 octets" }) : t(SECTION_NAME[flying.from]),
    color: SECTION_COLOR[flying.from],
  };

  return (
    <Stage
      title={{ en: "Step through the loader", ja: "ローダを動かそう", fr: "Le chargeur pas à pas" }}
      hint={{
        en: "Press Next to step through what the loader does, one part at a time.",
        ja: "「次へ」を押して、ローダの仕事を1つずつ見ていきましょう。",
        fr: "Appuyez sur Suivant pour suivre ce que fait le chargeur, une partie à la fois.",
      }}
    >
      <svg
        viewBox={`0 0 ${VIEW_W} ${MAP_H}`}
        width={Math.round(VIEW_W * 1.25)}
        className="layout-loader"
        role="img"
        aria-label={t({
          en: `A program file on the left and its memory map on the right. Step ${at} of ${LOAD_STEPS.length}.`,
          ja: `左にプログラムのファイル、右にそのメモリマップ。${LOAD_STEPS.length}手順のうち${at}番目。`,
          fr: `Un fichier de programme à gauche et sa carte mémoire à droite. Étape ${at} sur ${LOAD_STEPS.length}.`,
        })}
      >
        <text x={FILE_X + FILE_W / 2} y={14} textAnchor="middle" fontSize={12} fontWeight={700} style={{ fill: "var(--text)" }}>
          {t({ en: "📄 program file", ja: "📄 プログラムのファイル", fr: "📄 fichier du programme" })}
        </text>
        <rect x={FILE_X} y={26} width={FILE_W} height={326} rx={10} strokeWidth={1.5} style={{ fill: "var(--panel-2)", stroke: "var(--line)" }} />
        {(Object.keys(SECTION_BOX) as FileSection[]).map((id) => {
          const b = SECTION_BOX[id];
          const lit = id === from;
          const color = SECTION_COLOR[id];
          return (
            <g key={id}>
              <rect
                x={b.x}
                y={b.y}
                width={b.w}
                height={b.h}
                rx={7}
                strokeWidth={lit ? 2.5 : 1.2}
                strokeDasharray={id === "bss" ? "4 4" : undefined}
                style={{
                  fill: lit ? `color-mix(in srgb, ${color} 26%, var(--panel))` : "var(--panel)",
                  stroke: color,
                  transition: "fill .3s",
                }}
              />
              <text x={b.x + 8} y={b.y + 17} fontSize={12} fontWeight={800} style={{ fill: color }}>
                {t(SECTION_NAME[id])}
              </text>
              {id === "header" && (
                <text x={b.x + 8} y={b.y + 32} fontSize={10} style={{ fill: "var(--muted)" }}>
                  {t({ en: "sizes and addresses", ja: "大きさと置き場所", fr: "tailles et adresses" })}
                </text>
              )}
              {id === "bss" && (
                <text x={b.x + 8} y={b.y + 38} fontSize={11} style={{ fill: "var(--muted)" }}>
                  {t({ en: "size only: 4 bytes", ja: "大きさだけ：4バイト", fr: "taille : 4 octets" })}
                </text>
              )}
              {(id === "text" || id === "data") &&
                PROGRAM_FILE[id].map((c, i) => (
                  <g key={c.name}>
                    <rect x={b.x + 8} y={b.y + 26 + i * 21} width={b.w - 16} height={18} rx={5} style={{ fill: "var(--bg)", stroke: color, strokeWidth: 0.8 }} />
                    <text x={b.x + 16} y={b.y + 39 + i * 21} fontSize={11} style={{ fill: "var(--text)", fontFamily: "var(--mono)" }}>
                      {label(c)}
                    </text>
                  </g>
                ))}
            </g>
          );
        })}

        <MemoryMap x={MAP_X} segments={segments} chips={chips} chipDelay={flying && !reduce ? FLIGHT : 0.1} />

        {packet && (
          <g key={at} style={{ color: packet.color }}>
            <motion.g
              initial={{ x: packet.from.x, y: packet.from.y, opacity: 1 }}
              animate={{ x: packet.to.x, y: packet.to.y, opacity: [1, 1, 0] }}
              transition={{ duration: reduce ? 0 : FLIGHT, ease: "easeInOut", opacity: { duration: reduce ? 0 : FLIGHT + 0.3, times: [0, 0.75, 1] } }}
            >
              <rect x={-34} y={-13} width={68} height={26} rx={13} style={{ fill: "currentColor", filter: "drop-shadow(0 0 8px currentColor)" }} />
              <text y={4} textAnchor="middle" fontSize={11} fontWeight={800} style={{ fill: "var(--bg)" }}>
                {packet.text}
              </text>
            </motion.g>
          </g>
        )}
      </svg>
      <p className="layout-step-text" aria-live="polite">
        <span className="layout-step-num">
          {at} / {LOAD_STEPS.length}
        </span>
        {t(STEP_TEXT[at]!)}
      </p>
      <div className="controls">
        <button className="btn" onClick={() => go(at - 1)} disabled={at === 0}>
          {t({ en: "◀ Back", ja: "◀ 戻る", fr: "◀ Retour" })}
        </button>
        <button className="btn primary" onClick={() => go(at + 1)} disabled={at === LOAD_STEPS.length}>
          {t({ en: "Next ▶", ja: "次へ ▶", fr: "Suivant ▶" })}
        </button>
        <button className="btn" onClick={() => go(0)} disabled={at === 0}>
          {t({ en: "Start over", ja: "最初から", fr: "Recommencer" })}
        </button>
      </div>
    </Stage>
  );
}
