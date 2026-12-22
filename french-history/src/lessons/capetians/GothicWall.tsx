import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { T, useT } from "../../i18n";
import { GLASS_MAX, GLASS_MIN, lean, PART_IDS, PARTS, push, stands, type Arch, type Design, type PartId } from "./gothic";

const GROUND = 350;
const TOP = 130;
const NAVE_L = 238;
const NAVE_R = 402;
const WALL = 20;
const CLEAR_TOP = 142;
const CLEAR_H = 70;

const VAULT: Record<Arch, string> = {
  round: `M${NAVE_L + WALL} ${TOP} A62 62 0 0 1 ${NAVE_R - WALL} ${TOP}`,
  pointed: `M${NAVE_L + WALL} ${TOP} A99 99 0 0 1 320 38 A99 99 0 0 1 ${NAVE_R - WALL} ${TOP}`,
};

function NaveWall({ x, side, d, part, pick }: { x: number; side: -1 | 1; d: Design; part: PartId | null; pick: (p: PartId) => void }) {
  const h = d.glass * CLEAR_H;
  const tilt = lean(d) * side;
  return (
    <motion.g
      initial={false}
      animate={{ rotate: tilt }}
      transition={{ type: "spring", stiffness: 40, damping: 9 }}
      style={{ transformOrigin: `${x + WALL / 2}px ${GROUND}px`, transformBox: "view-box" }}
    >
      <rect x={x} y={TOP} width={WALL} height={GROUND - TOP} className="cp-stone" />
      <rect
        x={x + 4}
        y={CLEAR_TOP}
        width={WALL - 8}
        height={h}
        rx={d.arch === "pointed" ? 6 : 4}
        className={part === "glass" ? "cp-glass selected" : "cp-glass"}
        onClick={() => pick("glass")}
      />
    </motion.g>
  );
}

function Buttress({ side, part, pick }: { side: -1 | 1; part: PartId | null; pick: (p: PartId) => void }) {
  const px = side < 0 ? 96 : 510;
  const fly =
    side < 0
      ? `M130 205 Q 168 150 ${NAVE_L} 158 L ${NAVE_L} 170 Q 176 166 130 220 Z`
      : `M510 205 Q 472 150 ${NAVE_R} 158 L ${NAVE_R} 170 Q 464 166 510 220 Z`;
  return (
    <motion.g initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }} transition={{ duration: 0.45 }}>
      <rect x={px} y={190} width={34} height={GROUND - 190} className="cp-stone" />
      <path
        d={`M${px} 190 L${px + 17} 128 L${px + 34} 190 Z`}
        className={part === "pinnacle" ? "cp-stone cp-part selected" : "cp-stone cp-part"}
        onClick={() => pick("pinnacle")}
      />
      <path d={fly} className={part === "flying" ? "cp-stone cp-part selected" : "cp-stone cp-part"} onClick={() => pick("flying")} />
    </motion.g>
  );
}

function Arrow({ x1, y1, x2, y2, cls }: { x1: number; y1: number; x2: number; y2: number; cls: string }) {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const head = `M${x2} ${y2} L${x2 - 10 * Math.cos(a - 0.45)} ${y2 - 10 * Math.sin(a - 0.45)} L${x2 - 10 * Math.cos(a + 0.45)} ${y2 - 10 * Math.sin(a + 0.45)} Z`;
  return (
    <g className={cls}>
      <motion.line initial={false} animate={{ x1, y1, x2, y2 }} />
      <motion.path initial={false} animate={{ d: head }} />
    </g>
  );
}

function Section({ d, part, pick }: { d: Design; part: PartId | null; pick: (p: PartId) => void }) {
  const t = useT();
  const ok = stands(d);
  const fall = lean(d);
  const len = push(d.arch) * 62;
  return (
    <svg viewBox="0 0 640 380" className="cp-section" role="img" aria-label={t({ en: "Cross-section of a church", ja: "教会の断面図" })}>
      <rect x={0} y={GROUND} width={640} height={30} className="cp-floor" />
      <polyline points={`${NAVE_L - 6},${TOP + 2} 320,10 ${NAVE_R + 6},${TOP + 2}`} className="cp-roof" />
      <g className={part === "aisle" ? "cp-part selected" : "cp-part"} onClick={() => pick("aisle")}>
        <rect x={150} y={250} width={16} height={GROUND - 250} className="cp-stone" />
        <rect x={474} y={250} width={16} height={GROUND - 250} className="cp-stone" />
        <path d={`M144 252 L${NAVE_L} 216`} className="cp-aisle-roof" />
        <path d={`M496 252 L${NAVE_R} 216`} className="cp-aisle-roof" />
      </g>
      <motion.g initial={false} animate={{ opacity: 0.15 + d.glass * 0.6 }} className="cp-light" aria-hidden>
        <polygon points={`${NAVE_L + WALL} ${CLEAR_TOP} ${NAVE_L + WALL} ${CLEAR_TOP + d.glass * CLEAR_H} 330 ${GROUND} 290 ${GROUND}`} />
        <polygon points={`${NAVE_R - WALL} ${CLEAR_TOP} ${NAVE_R - WALL} ${CLEAR_TOP + d.glass * CLEAR_H} 310 ${GROUND} 350 ${GROUND}`} />
      </motion.g>
      <AnimatePresence>
        {d.flying && <Buttress key="l" side={-1} part={part} pick={pick} />}
        {d.flying && <Buttress key="r" side={1} part={part} pick={pick} />}
      </AnimatePresence>
      <NaveWall x={NAVE_L} side={-1} d={d} part={part} pick={pick} />
      <NaveWall x={NAVE_R - WALL} side={1} d={d} part={part} pick={pick} />
      <motion.g
        initial={false}
        animate={{ y: ok ? 0 : 24 + fall * 3, opacity: ok ? 1 : 0.55 }}
        transition={{ type: "spring", stiffness: 50, damping: 10 }}
      >
        <path
          d={VAULT[d.arch]}
          className={part === "vault" || part === "arch" ? "cp-vault selected" : "cp-vault"}
          onClick={() => pick("vault")}
        />
        {!ok && (
          <motion.path
            d="M300 60 l8 12 l-6 8 l10 14 M336 58 l-6 14 l8 6 l-8 16"
            className="cp-crack"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.6 }}
          />
        )}
      </motion.g>
      <Arrow x1={NAVE_L} y1={TOP + 18} x2={NAVE_L - len} y2={TOP + 18} cls="cp-push" />
      <Arrow x1={NAVE_R} y1={TOP + 18} x2={NAVE_R + len} y2={TOP + 18} cls="cp-push" />
      {d.flying && (
        <>
          <Arrow x1={113} y1={215} x2={113} y2={320} cls="cp-carry" />
          <Arrow x1={527} y1={215} x2={527} y2={320} cls="cp-carry" />
        </>
      )}
      <text x={320} y={GROUND + 22} textAnchor="middle" className={ok ? "cp-verdict good" : "cp-verdict bad"}>
        {ok
          ? t({ en: "The walls hold", ja: "壁は持ちこたえた" })
          : t({ en: "The vault pushes the walls apart", ja: "ヴォールトが壁を押し広げてしまう" })}
      </text>
    </svg>
  );
}

export function GothicWall() {
  const t = useT();
  const [d, setD] = useState<Design>({ glass: 0.2, arch: "round", flying: false });
  const [part, setPart] = useState<PartId | null>(null);
  const pick = (p: PartId) => {
    setPart(p);
    if ((p === "flying" || p === "pinnacle") && !d.flying) setD({ ...d, flying: true });
    if (p === "arch" && d.arch === "round") setD({ ...d, arch: "pointed" });
  };
  return (
    <div>
      <Section d={d} part={part} pick={pick} />
      <div className="controls cp-gothic-controls">
        <label className="cp-slider">
          <T en="Windows" ja="窓" />
          <input
            type="range"
            min={GLASS_MIN}
            max={GLASS_MAX}
            step={0.05}
            value={d.glass}
            onChange={(e) => setD({ ...d, glass: Number(e.target.value) })}
          />
          <span className="cp-value">{Math.round(d.glass * 100)}%</span>
        </label>
        <div className="cp-pills" role="radiogroup" aria-label={t({ en: "Arch", ja: "アーチ" })}>
          {(["round", "pointed"] as const).map((a) => (
            <button
              key={a}
              type="button"
              role="radio"
              aria-checked={d.arch === a}
              className={d.arch === a ? "cp-pill active" : "cp-pill"}
              onClick={() => {
                setD({ ...d, arch: a });
                setPart("arch");
              }}
            >
              {a === "round" ? t({ en: "Round arch", ja: "半円アーチ" }) : t({ en: "Pointed arch", ja: "尖頭アーチ" })}
            </button>
          ))}
          <button
            type="button"
            aria-pressed={d.flying}
            className={d.flying ? "cp-pill active" : "cp-pill"}
            onClick={() => setD({ ...d, flying: !d.flying })}
          >
            {t({ en: "Flying buttresses", ja: "フライング・バットレス" })}
          </button>
        </div>
      </div>
      <div className="cp-pills cp-part-pills" aria-label={t({ en: "Parts of the church", ja: "教会の部分" })}>
        {PART_IDS.filter((p) => p !== "arch").map((p) => (
          <button key={p} type="button" className={part === p ? "cp-pill active" : "cp-pill"} onClick={() => pick(p)}>
            {t(PARTS[p].name)}
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait">
        {part && (
          <motion.div
            key={part}
            className="cp-card"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
          >
            <div className="cp-card-head">{t(PARTS[part].name)}</div>
            <p>{t(PARTS[part].text)}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
