import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Stage } from "../../components/ui";
import { T, useT, type Bi } from "../../i18n";
import { BOARD, BOARD_LAYERS, NOTCH, PARTS, PART_IDS, STICK_VIEW, partBounds, type BoardLayer, type PartId } from "./stick";

type PartText = { name: Bi; madeOf: Bi; job: Bi };

const PART_TEXT: Record<PartId, PartText> = {
  board: {
    name: { en: "Circuit board", ja: "基板" },
    madeOf: {
      en: "Sheets of fiberglass cloth glued with epoxy, with thin sheets of copper between them. A green coating covers the outside.",
      ja: "ガラス繊維の布をエポキシ樹脂で固めたシートと、薄い銅のシートを交互に重ねたものです。外側は緑色のコーティングでおおわれています。",
    },
    job: {
      en: "The copper is cut into thin paths called traces. They carry power and signals between the gold contacts and the chips. Fiberglass does not conduct, so it keeps the copper layers apart.",
      ja: "銅は、配線パターンと呼ばれる細い道の形に切り抜かれています。配線パターンは、金の端子とチップの間で電気と信号を運びます。ガラス繊維は電気を通さないので、銅の層どうしが触れ合いません。",
    },
  },
  chips: {
    name: { en: "DRAM chips", ja: "DRAMチップ" },
    madeOf: {
      en: "A thin piece of silicon, called a die, sealed in black epoxy plastic. Tiny balls of solder underneath join each chip to the copper in the board.",
      ja: "ダイと呼ばれる薄いシリコンの板を、黒いエポキシ樹脂で包んだものです。チップの裏にある小さなはんだの粒が、チップを基板の銅につないでいます。",
    },
    job: {
      en: "The die stores the bits. This stick has eight chips of 2 GB each, 16 GB in all.",
      ja: "ダイがビットを記憶します。このスティックには2 GBのチップが8個あり、全部で16 GBです。",
    },
  },
  contacts: {
    name: { en: "Gold contacts", ja: "金の端子" },
    madeOf: {
      en: "Copper pads plated with a layer of nickel, then a thin layer of gold on top.",
      ja: "銅の端子にニッケルの層をめっきし、その上に薄い金の層をめっきしたものです。",
    },
    job: {
      en: "They press against springs inside the motherboard slot. A DDR5 stick has 288 of them, 144 on each side. The notch fits only a DDR5 slot, so the stick cannot go in backwards.",
      ja: "マザーボードのスロットの中にあるばねに押し当てられます。DDR5のスティックには288個あり、片面に144個ずつ並んでいます。切り欠きはDDR5のスロットにしか合わないので、逆向きには差し込めません。",
    },
  },
  spd: {
    name: { en: "SPD chip", ja: "SPDチップ" },
    madeOf: {
      en: "A tiny silicon chip in a plastic package, much smaller than the DRAM chips.",
      ja: "プラスチックのパッケージに入った小さなシリコンのチップで、DRAMチップよりずっと小さいものです。",
    },
    job: {
      en: "A small memory that describes the stick, such as how big it is and how fast it can run. The computer reads it when it starts up. On DDR5 sticks, this chip also measures the temperature.",
      ja: "スティックの説明を記録した小さなメモリです。容量や、どれだけ速く動けるかが書かれています。コンピュータは起動するときにこれを読みます。DDR5のスティックでは、このチップが温度も測ります。",
    },
  },
};

const LAYER_STYLE: Record<BoardLayer, { fill: string; label: Bi }> = {
  coating: { fill: "#1d6b45", label: { en: "green coating", ja: "緑のコーティング" } },
  copper: { fill: "#c8773a", label: { en: "copper", ja: "銅" } },
  fiberglass: { fill: "#d8cc96", label: { en: "fiberglass", ja: "ガラス繊維" } },
};

const GOLD = "#e3b341";
const SPRING = { type: "spring", stiffness: 120, damping: 18 } as const;

/** The board outline with the notch cut out of the bottom edge. */
const BOARD_PATH = (() => {
  const { x, y, w, h } = BOARD;
  const bottom = y + h;
  return `M${x} ${y} H${x + w} V${bottom} H${NOTCH.x + NOTCH.w} V${NOTCH.y} H${NOTCH.x} V${bottom} H${x} Z`;
})();

const FINGER_PITCH = 6;
const contacts = PARTS.contacts[0]!.box;
const FINGERS = Array.from({ length: Math.floor(contacts.w / FINGER_PITCH) }, (_, i) => contacts.x + i * FINGER_PITCH + 1).filter(
  (x) => x + 4 < NOTCH.x - 2 || x > NOTCH.x + NOTCH.w + 2,
);

function offsetOf(piece: { apart: { dx: number; dy: number } }, apart: boolean) {
  return apart ? { x: piece.apart.dx, y: piece.apart.dy } : { x: 0, y: 0 };
}

function BoardSheets({ apart, onPick }: { apart: boolean; onPick: () => void }) {
  const t = useT();
  const sheets = PARTS.board.map((piece, i) => ({ piece, layer: BOARD_LAYERS[i]!, i })).reverse();
  return (
    <g onClick={onPick} style={{ cursor: "pointer" }}>
      {sheets.map(({ piece, layer, i }) => (
        <motion.g key={i} initial={false} animate={offsetOf(piece, apart)} transition={SPRING}>
          <g fill={LAYER_STYLE[layer].fill} stroke="rgb(0 0 0 / .35)" strokeWidth={1}>
            <path d={BOARD_PATH} />
          </g>
          {i > 0 && (
            <AnimatePresence>
              {apart && (
                <motion.text
                  x={BOARD.x + BOARD.w - 8}
                  y={BOARD.y + BOARD.h - 3}
                  textAnchor="end"
                  fontSize={12}
                  fontWeight={700}
                  fill={layer === "fiberglass" ? "#3b3520" : "#2a1406"}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1, transition: { delay: 0.35 } }}
                  exit={{ opacity: 0 }}
                >
                  {t(LAYER_STYLE[layer].label)}
                </motion.text>
              )}
            </AnimatePresence>
          )}
          {i === 0 && <Traces />}
        </motion.g>
      ))}
    </g>
  );
}

function Traces() {
  return (
    <g stroke="#c8773a" strokeOpacity={0.55} strokeWidth={1.2} fill="none">
      {PARTS.chips.flatMap(({ box }) =>
        [10, 20, 30, 40].map((dx) => <path key={`${box.x}-${dx}`} d={`M${box.x + dx} ${box.y + box.h} V${contacts.y - 2}`} />),
      )}
      <path d={`M${BOARD.x + 14} ${BOARD.y + 12} H${BOARD.x + BOARD.w - 14}`} />
      <path d={`M${BOARD.x + 14} ${BOARD.y + 17} H${BOARD.x + BOARD.w - 14}`} />
      <g fill="#c8773a" fillOpacity={0.35} stroke="none">
        {PARTS.chips.map(({ box }) => (
          <rect key={box.x} x={box.x + 3} y={box.y + 3} width={box.w - 6} height={box.h - 6} rx={2} />
        ))}
      </g>
      <g fill="#a88b6a" stroke="none">
        {PARTS.chips.map(({ box }) => (
          <rect key={box.x} x={box.x + 18} y={box.y - 12} width={12} height={5} rx={1} />
        ))}
      </g>
    </g>
  );
}

function Chip({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={3} fill="#1c1c22" stroke="#3a3a46" />
      <circle cx={x + 6} cy={y + 6} r={2} fill="#3a3a46" />
      <rect x={x + 9} y={y + h / 2 - 6} width={w - 18} height={3} rx={1} fill="#4b4b58" />
      <rect x={x + 12} y={y + h / 2 + 2} width={w - 24} height={3} rx={1} fill="#4b4b58" />
    </g>
  );
}

function Label({ x, y, text, anchor = "middle" }: { x: number; y: number; text: string; anchor?: "middle" | "start" | "end" }) {
  return (
    <motion.text
      x={x}
      y={y}
      textAnchor={anchor}
      fontSize={15}
      fontWeight={700}
      fill="var(--text)"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1, transition: { delay: 0.35 } }}
      exit={{ opacity: 0 }}
    >
      {text}
    </motion.text>
  );
}

export function TakeApart() {
  const t = useT();
  const [apart, setApart] = useState(false);
  const [picked, setPicked] = useState<PartId | null>(null);
  const chipsApart = partBounds("chips", true);
  const spdApart = partBounds("spd", true);
  const contactsApart = partBounds("contacts", true);
  const outline = picked ? partBounds(picked, apart) : null;
  const text = picked ? PART_TEXT[picked] : null;

  return (
    <Stage
      title={{ en: "Take apart a RAM stick", ja: "RAMスティックを分解しよう" }}
      hint={{
        en: "Press “Take it apart”, then click any part to see what it is made of and what it does.",
        ja: "「分解する」を押してから、好きな部品をクリックしましょう。何でできていて、どんな役目なのかがわかります。",
      }}
    >
      <svg
        viewBox={`0 0 ${STICK_VIEW.w} ${STICK_VIEW.h}`}
        width={STICK_VIEW.w}
        role="img"
        aria-label={t({ en: "A DDR5 RAM stick drawn from the front", ja: "正面から見たDDR5のRAMスティック" })}
      >
        <BoardSheets apart={apart} onPick={() => setPicked("board")} />

        <motion.g initial={false} animate={offsetOf(PARTS.contacts[0]!, apart)} transition={SPRING} onClick={() => setPicked("contacts")} style={{ cursor: "pointer" }}>
          <g fill={GOLD}>
            {FINGERS.map((x) => (
              <rect key={x} x={x} y={contacts.y} width={4} height={contacts.h} rx={1} />
            ))}
          </g>
        </motion.g>

        <motion.g initial={false} animate={offsetOf(PARTS.chips[0]!, apart)} transition={SPRING} onClick={() => setPicked("chips")} style={{ cursor: "pointer" }}>
          {PARTS.chips.map(({ box }) => (
            <Chip key={box.x} {...box} />
          ))}
        </motion.g>

        <motion.g initial={false} animate={offsetOf(PARTS.spd[0]!, apart)} transition={SPRING} onClick={() => setPicked("spd")} style={{ cursor: "pointer" }}>
          <Chip {...PARTS.spd[0]!.box} />
        </motion.g>

        <AnimatePresence>
          {apart && (
            <g key="labels" pointerEvents="none">
              <Label x={chipsApart.x} y={chipsApart.y - 8} anchor="start" text={t({ en: "DRAM chips × 8", ja: "DRAMチップ × 8" })} />
              <Label x={spdApart.x + spdApart.w + 10} y={spdApart.y + 15} anchor="start" text={t(PART_TEXT.spd.name)} />
              <Label x={contactsApart.x} y={contactsApart.y + contactsApart.h + 15} anchor="start" text={t(PART_TEXT.contacts.name)} />
              <Label x={BOARD.x + 10} y={BOARD.y + BOARD.h - 8} anchor="start" text={t({ en: "circuit board", ja: "基板" })} />
            </g>
          )}
        </AnimatePresence>

        {outline && (
          <motion.rect
            key={`${picked}-${apart}`}
            x={outline.x - 5}
            y={outline.y - 5}
            width={outline.w + 10}
            height={outline.h + 10}
            rx={8}
            fill="none"
            stroke="var(--accent)"
            strokeWidth={2.5}
            strokeDasharray="6 5"
            pointerEvents="none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { delay: 0.45 } }}
          />
        )}
      </svg>

      <div className="controls">
        <button type="button" className="btn primary" onClick={() => setApart((a) => !a)}>
          {apart ? <T en="Put it back together" ja="元に戻す" /> : <T en="Take it apart" ja="分解する" />}
        </button>
        <div className="materials-pills" role="group" aria-label={t({ en: "Parts", ja: "部品" })}>
          {PART_IDS.map((id) => (
            <button
              key={id}
              type="button"
              className={picked === id ? "materials-pill active" : "materials-pill"}
              aria-pressed={picked === id}
              onClick={() => setPicked(id)}
            >
              {t(PART_TEXT[id].name)}
            </button>
          ))}
        </div>
      </div>

      <div className="materials-info" aria-live="polite">
        {text ? (
          <>
            <strong>{t(text.name)}</strong>
            <p>
              <span className="materials-info-key">
                <T en="Made of" ja="材料" />
              </span>
              {t(text.madeOf)}
            </p>
            <p>
              <span className="materials-info-key">
                <T en="Job" ja="役目" />
              </span>
              {t(text.job)}
            </p>
          </>
        ) : (
          <p className="materials-info-empty">
            <T en="Pick a part to read about it." ja="部品を選ぶと、ここに説明が出ます。" />
          </p>
        )}
      </div>
    </Stage>
  );
}
