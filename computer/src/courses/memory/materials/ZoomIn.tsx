import { useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Stage } from "../../../components/ui";
import { T, useT, type Bi } from "../../../i18n";
import { ZOOM_LEVELS, ZOOM_VIEW, formatNm, type Box, type Size, type ZoomLevelId } from "./stick";

type LevelText = { name: Bi; what: Bi; fact: Bi };

const LEVEL_TEXT: Record<ZoomLevelId, LevelText> = {
  stick: {
    name: { en: "RAM stick", ja: "RAMスティック" },
    what: {
      en: "Eight DRAM chips sit in a row on the circuit board.",
      ja: "基板の上に、8個のDRAMチップが1列に並んでいます。",
    },
    fact: { en: "16 GB, which is about 137 billion bits.", ja: "16 GB、つまり約1370億ビットです。" },
  },
  chip: {
    name: { en: "One DRAM chip", ja: "DRAMチップ1個" },
    what: {
      en: "Here the black plastic is drawn see-through. The silicon die sits inside it.",
      ja: "ここでは黒いプラスチックを透かして描いています。中にシリコンのダイが入っています。",
    },
    fact: { en: "Each chip holds 2 GB, one eighth of the stick.", ja: "チップ1個で2 GB、スティック全体の8分の1を記憶します。" },
  },
  die: {
    name: { en: "The silicon die", ja: "シリコンのダイ" },
    what: {
      en: "The die is split into 32 blocks called banks. The strip in the middle holds the circuits that connect the banks to the outside.",
      ja: "ダイは、バンクと呼ばれる32個のブロックに分かれています。真ん中の帯には、バンクを外部とつなぐ回路があります。",
    },
    fact: { en: "One die holds about 17 billion cells.", ja: "ダイ1枚に、約170億個のセルがあります。" },
  },
  array: {
    name: { en: "Cells inside a bank", ja: "バンクの中のセル" },
    what: {
      en: "Word lines run across and bit lines run down. Each cell sits next to where one word line meets one bit line.",
      ja: "ワード線が横に、ビット線が縦に走っています。セルは、ワード線とビット線が交わるところに1つずつあります。",
    },
    fact: { en: "A bank has tens of thousands of rows of cells.", ja: "1つのバンクには、セルの行が何万本もあります。" },
  },
  cell: {
    name: { en: "One cell", ja: "セル1個" },
    what: {
      en: "A cell is one transistor and one capacitor. The capacitor holds one bit as electric charge.",
      ja: "トランジスタ1個とコンデンサ1個でできています。コンデンサが、1ビットを電荷としてためています。",
    },
    fact: {
      en: "More than 500 cells in a row would fit across one human hair.",
      ja: "セルを500個以上1列に並べても、髪の毛1本の太さにおさまります。",
    },
  },
};

const SIZE_WORD: Record<Size["bound"], Bi<(s: string) => string>> = {
  about: { en: (s) => `about ${s}`, ja: (s) => `約${s}` },
  under: { en: (s) => `under ${s}`, ja: (s) => `${s}未満` },
};

const W = ZOOM_VIEW.w;
const H = ZOOM_VIEW.h;
const FILL = { stick: "#1d6b45", chip: "#1c1c22", die: "#5d6d96", bank: "#8193bf", gold: "#e3b341" } as const;

function Frame({ children }: { children: ReactNode }) {
  return (
    <>
      <rect width={W} height={H} fill="var(--bg)" />
      {children}
    </>
  );
}

function Tag({ x, y, children, anchor = "start" }: { x: number; y: number; children: ReactNode; anchor?: "start" | "middle" | "end" }) {
  return (
    <text x={x} y={y} textAnchor={anchor} fontSize={13} fontWeight={700} fill="var(--muted)">
      {children}
    </text>
  );
}

const STICK_CHIPS = [124, 170, 216, 262, 342, 388, 434, 480];

function StickLevel() {
  const fingers = Array.from({ length: 84 }, (_, i) => 112 + i * 5).filter((x) => x + 3 < 281 || x > 291);
  return (
    <Frame>
      <path d="M104 100 H536 V201 H291 V186 H281 V201 H104 Z" fill={FILL.stick} />
      <g fill={FILL.gold}>
        {fingers.map((x) => (
          <rect key={x} x={x} y={185} width={3} height={16} />
        ))}
      </g>
      {STICK_CHIPS.map((x) => (
        <rect key={x} x={x} y={132} width={36} height={42} rx={2} fill={FILL.chip} stroke="#3a3a46" />
      ))}
      <rect x={306} y={142} width={20} height={14} rx={2} fill={FILL.chip} stroke="#3a3a46" />
      <g stroke="var(--muted)" strokeWidth={1.5}>
        <path d="M104 78 H536 M104 72 V84 M536 72 V84" />
      </g>
      <Tag x={320} y={66} anchor="middle">
        133 mm
      </Tag>
    </Frame>
  );
}

function ChipLevel() {
  const t = useT();
  return (
    <Frame>
      <rect x={170} y={50} width={300} height={200} rx={10} fill={FILL.chip} stroke="#4b4b58" strokeWidth={2} />
      <rect x={214} y={92} width={212} height={116} rx={3} fill={FILL.die} opacity={0.9} />
      <g stroke="#9fb0d8" strokeOpacity={0.35}>
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <path key={i} d={`M${230 + i * 30} 100 V200`} />
        ))}
      </g>
      <path d="M160 72 H176" stroke="var(--muted)" />
      <Tag x={154} y={77} anchor="end">
        {t({ en: "epoxy plastic", ja: "エポキシ樹脂" })}
      </Tag>
      <path d="M420 150 H486" stroke="var(--muted)" />
      <Tag x={492} y={155}>
        {t({ en: "silicon die", ja: "シリコンのダイ" })}
      </Tag>
    </Frame>
  );
}

const BANK = { x0: 82, w: 54.25, gap: 6, h: 37, rows: [52, 95, 168, 211] } as const;

function DieLevel() {
  const t = useT();
  return (
    <Frame>
      <defs>
        <pattern id="materials-bank-lines" width={4} height={4} patternUnits="userSpaceOnUse">
          <path d="M0 2 H4" stroke="#5d6d96" strokeWidth={1} />
        </pattern>
      </defs>
      <rect x={70} y={40} width={500} height={220} rx={4} fill={FILL.die} />
      {BANK.rows.flatMap((y) =>
        Array.from({ length: 8 }, (_, c) => {
          const x = BANK.x0 + c * (BANK.w + BANK.gap);
          return (
            <g key={`${y}-${c}`}>
              <rect x={x} y={y} width={BANK.w} height={BANK.h} fill={FILL.bank} />
              <rect x={x} y={y} width={BANK.w} height={BANK.h} fill="url(#materials-bank-lines)" />
              <rect x={x} y={y + BANK.h - 5} width={BANK.w} height={5} fill="#4a587d" />
            </g>
          );
        }),
      )}
      <rect x={82} y={138} width={476} height={24} fill="#46557c" />
      <g fill="#c9ced9">
        {Array.from({ length: 10 }, (_, i) => (
          <rect key={i} x={92 + i * 12} y={147} width={6} height={6} />
        ))}
        {Array.from({ length: 10 }, (_, i) => (
          <rect key={i} x={430 + i * 12} y={147} width={6} height={6} />
        ))}
      </g>
      <text x={320} y={154} textAnchor="middle" fontSize={11} fontWeight={700} fill="#e6ebff">
        {t({ en: "control circuits and pads", ja: "制御回路とパッド" })}
      </text>
      <Tag x={320} y={28} anchor="middle">
        {t({ en: "32 banks", ja: "32個のバンク" })}
      </Tag>
    </Frame>
  );
}

const BIT_XS = Array.from({ length: 8 }, (_, i) => 40 + 64 * i);
const WORD_YS = Array.from({ length: 5 }, (_, j) => 50 + 50 * j);
const charged = (i: number, j: number) => (i * 7 + j * 3) % 5 < 3;

function ArrayLevel() {
  const t = useT();
  return (
    <Frame>
      <g stroke="var(--electron)" strokeWidth={3} strokeOpacity={0.8}>
        {BIT_XS.map((x) => (
          <path key={x} d={`M${x} 24 V266`} />
        ))}
      </g>
      <g stroke="var(--accent-2)" strokeWidth={3} strokeOpacity={0.8}>
        {WORD_YS.map((y) => (
          <path key={y} d={`M20 ${y} H548`} />
        ))}
      </g>
      {BIT_XS.flatMap((x, i) =>
        WORD_YS.map((y, j) => (
          <g key={`${i}-${j}`}>
            <rect x={x + 4} y={y - 5} width={13} height={10} rx={2} fill="var(--muted)" />
            <path d={`M${x + 17} ${y} H${x + 21}`} stroke="var(--muted)" strokeWidth={2} />
            <circle cx={x + 32} cy={y} r={11} fill={charged(i, j) ? "var(--accent)" : "var(--off)"} stroke="var(--bg)" strokeWidth={2} />
          </g>
        )),
      )}
      <rect x={20} y={268} width={528} height={22} rx={4} fill="var(--line)" />
      <text x={284} y={283} textAnchor="middle" fontSize={12} fontWeight={700} fill="var(--text)">
        {t({ en: "sense amplifiers", ja: "センスアンプ" })}
      </text>
      <Tag x={556} y={WORD_YS[0]! + 5}>
        {t({ en: "word line", ja: "ワード線" })}
      </Tag>
      <Tag x={BIT_XS[0]! + 6} y={18}>
        {t({ en: "bit line", ja: "ビット線" })}
      </Tag>
    </Frame>
  );
}

function CellLevel() {
  const t = useT();
  return (
    <Frame>
      <path d="M60 70 H600" stroke="var(--accent-2)" strokeWidth={5} />
      <path d="M150 36 V290" stroke="var(--electron)" strokeWidth={5} />
      <path d="M225 70 V138" stroke="var(--accent-2)" strokeWidth={4} />
      <rect x={196} y={138} width={58} height={10} rx={2} fill="var(--accent-2)" />
      <path d="M150 172 H196 M254 172 H330" stroke="var(--muted)" strokeWidth={4} />
      <rect x={190} y={156} width={70} height={30} rx={6} fill="var(--line)" stroke="var(--muted)" strokeWidth={2} />
      <rect x={330} y={96} width={64} height={178} rx={12} fill="var(--off)" stroke="var(--muted)" strokeWidth={2} />
      <rect x={336} y={130} width={52} height={138} rx={8} fill="var(--accent)" opacity={0.85} />
      <g fill="var(--bg)" fontSize={18} fontWeight={800} textAnchor="middle">
        {[160, 200, 240].map((y) => (
          <text key={y} x={362} y={y}>
            +
          </text>
        ))}
      </g>
      <Tag x={66} y={60}>
        {t({ en: "word line", ja: "ワード線" })}
      </Tag>
      <Tag x={160} y={286}>
        {t({ en: "bit line", ja: "ビット線" })}
      </Tag>
      <Tag x={225} y={212} anchor="middle">
        {t({ en: "transistor", ja: "トランジスタ" })}
      </Tag>
      <Tag x={408} y={180}>
        {t({ en: "capacitor", ja: "コンデンサ" })}
      </Tag>
      <Tag x={408} y={198}>
        {t({ en: "full of charge = 1", ja: "電荷が満タン = 1" })}
      </Tag>
    </Frame>
  );
}

const DRAWINGS: Record<ZoomLevelId, () => ReactNode> = {
  stick: StickLevel,
  chip: ChipLevel,
  die: DieLevel,
  array: ArrayLevel,
  cell: CellLevel,
};

/** A move between two levels zooms around the spot marked on the bigger one. */
type Move = { dir: 1 | -1; k: number; ox: number; oy: number };

function moveBetween(from: number, to: number): Move {
  const outer = ZOOM_LEVELS[Math.min(from, to)]!.focus!;
  return {
    dir: to > from ? 1 : -1,
    k: W / outer.w,
    ox: (outer.x + outer.w / 2) / W,
    oy: (outer.y + outer.h / 2) / H,
  };
}

const zoomVariants = {
  enter: (m: Move) => ({ scale: m.dir > 0 ? 1 / m.k : m.k, opacity: 0, originX: m.ox, originY: m.oy }),
  shown: { scale: 1, opacity: 1 },
  exit: (m: Move) => ({ scale: m.dir > 0 ? m.k : 1 / m.k, opacity: 0, originX: m.ox, originY: m.oy }),
};

function FocusMark({ box }: { box: Box }) {
  return (
    <motion.rect
      x={box.x - 4}
      y={box.y - 4}
      width={box.w + 8}
      height={box.h + 8}
      rx={6}
      fill="none"
      stroke="var(--warn)"
      strokeWidth={2.5}
      strokeDasharray="5 4"
      initial={{ opacity: 0 }}
      animate={{ opacity: [0, 1, 0.5, 1] }}
      transition={{ delay: 0.5, duration: 1.4 }}
    />
  );
}

export function ZoomIn() {
  const t = useT();
  const [level, setLevel] = useState(0);
  const [move, setMove] = useState<Move>(() => moveBetween(0, 1));
  const current = ZOOM_LEVELS[level]!;
  const Drawing = DRAWINGS[current.id];
  const text = LEVEL_TEXT[current.id];
  const last = ZOOM_LEVELS.length - 1;

  const go = (to: number) => {
    if (to === level || to < 0 || to > last) return;
    setMove(moveBetween(level, to));
    setLevel(to);
  };

  return (
    <Stage
      title={{ en: "Zoom in", ja: "ズームしてみよう" }}
      hint={{
        en: 'Press "Zoom in" to enlarge the yellow box. Keep zooming until you reach one cell.',
        ja: "「ズームイン」を押すと、黄色い枠の中が拡大されます。セル1個まで進んでみましょう。",
      }}
    >
      <svg
        viewBox={`0 0 ${W} ${H}`}
        width={W}
        role="img"
        aria-label={t({ en: `Zoom level: ${text.name.en}`, ja: `ズームの段階：${text.name.ja}` })}
        className="materials-zoom"
      >
        <defs>
          <clipPath id="materials-zoom-clip">
            <rect width={W} height={H} rx={10} />
          </clipPath>
        </defs>
        <g clipPath="url(#materials-zoom-clip)">
          <AnimatePresence initial={false} custom={move}>
            <motion.g
              key={current.id}
              custom={move}
              variants={zoomVariants}
              initial="enter"
              animate="shown"
              exit="exit"
              transition={{ duration: 0.9, ease: [0.4, 0, 0.2, 1] }}
            >
              <Drawing />
              {current.focus && <FocusMark box={current.focus} />}
            </motion.g>
          </AnimatePresence>
        </g>
      </svg>

      <div className="materials-levels" role="group" aria-label={t({ en: "Zoom levels", ja: "ズームの段階" })}>
        {ZOOM_LEVELS.map((l, i) => (
          <button
            key={l.id}
            type="button"
            className={i === level ? "materials-pill active" : "materials-pill"}
            aria-pressed={i === level}
            onClick={() => go(i)}
          >
            <span className="materials-pill-num">{i + 1}</span> {t(LEVEL_TEXT[l.id].name)}
          </button>
        ))}
      </div>

      <div className="materials-level-card" aria-live="polite">
        <div className="materials-level-head">
          <strong>{t(text.name)}</strong>
          <span className="materials-size">{t(SIZE_WORD[current.size.bound])(formatNm(current.size.nm))}</span>
        </div>
        <p>{t(text.what)}</p>
        <p className="materials-level-fact">{t(text.fact)}</p>
      </div>

      <div className="controls">
        <button type="button" className="btn" onClick={() => go(level - 1)} disabled={level === 0}>
          <T en="↑ Zoom out" ja="↑ ズームアウト" />
        </button>
        <button type="button" className="btn primary" onClick={() => go(level + 1)} disabled={level === last}>
          <T en="Zoom in ↓" ja="ズームイン ↓" />
        </button>
      </div>
    </Stage>
  );
}
