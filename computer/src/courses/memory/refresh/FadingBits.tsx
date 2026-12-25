import { useState } from "react";
import { motion } from "motion/react";
import { Stage, useTicker } from "../../../components/ui";
import { T, useT, type Bi } from "../../../i18n";
import { HALF, readBit, startSim, step, wrongBits, type Sim } from "./refresh";

const ROWS = 6;
const COLS = 12;
const TICK_MS = 450;

const LEFT = 82;
const TOP = 12;
const CELL_W = 40;
const CELL_H = 42;
const GAP = 8;
const PITCH_X = CELL_W + GAP;
const PITCH_Y = CELL_H + GAP;
const W = LEFT + COLS * PITCH_X;
const H = TOP + ROWS * PITCH_Y;
const BAR = { inset: 4, top: 14 };

function describe(sim: Sim, refreshOn: boolean, wrong: number): Bi {
  if (sim.ticks === 0)
    return {
      en: "Every cell holds the bit that was written. The dashed line marks half charge. Press Play and watch the charge leak.",
      ja: "どのセルにも、書き込んだとおりのビットが入っています。点線は電荷が半分の位置です。「再生」を押して、電荷が漏れていく様子を見ましょう。",
      fr: "Chaque cellule garde le bit qu’on y a écrit. Le trait pointillé marque la moitié de la charge. Appuyez sur « Lancer » et regardez la charge fuir.",
    };
  if (refreshOn && wrong === 0)
    return {
      en: "Refresh rewrites one row per step. Each cell gets back to full charge before it drops below the line. Every bit is still right.",
      ja: "リフレッシュが1ステップに1行ずつ書き戻しています。どのセルも、点線より下がる前に満タンに戻ります。ビットはすべて正しいままです。",
      fr: "Le rafraîchissement réécrit une rangée par étape. Chaque cellule retrouve sa pleine charge avant de passer sous le trait. Tous les bits restent justes.",
    };
  if (refreshOn)
    return {
      en: `Refresh is on again, but it writes back what it reads. The ${wrong} bits that already flipped stay wrong.`,
      ja: `リフレッシュは再びONですが、読んだ値をそのまま書き戻します。すでに反転した${wrong}個のビットは、まちがったままです。`,
      fr: `Le rafraîchissement est de nouveau activé, mais il réécrit ce qu’il lit. Les ${wrong} bits déjà inversés restent faux.`,
    };
  if (wrong === 0)
    return {
      en: "Refresh is off. The charge keeps leaking, and nothing restores it.",
      ja: "リフレッシュはOFFです。電荷は漏れ続け、満タンには戻りません。",
      fr: "Le rafraîchissement est désactivé. La charge continue de fuir, et rien ne la restaure.",
    };
  return {
    en: `${wrong} cells have dropped below the line. They now read as 0, but a 1 was written there. Turn refresh on and see if it helps.`,
    ja: `${wrong}個のセルが点線より下がりました。1を書いたのに、いまは0と読まれます。リフレッシュをONにすると直るでしょうか？`,
    fr: `${wrong} cellules sont passées sous le trait. Elles se lisent maintenant comme des 0, alors qu’on y avait écrit un 1. Activez le rafraîchissement : est-ce que cela aide ?`,
  };
}

function Cell({ charge, written, x, y }: { charge: number; written: number; x: number; y: number }) {
  const bit = readBit(charge);
  const wrong = bit !== written;
  const innerH = CELL_H - BAR.top - BAR.inset;
  const color = wrong ? "var(--bad)" : "var(--accent)";
  return (
    <g>
      <rect x={x} y={y} width={CELL_W} height={CELL_H} rx={6} fill="var(--bg)" style={{ stroke: wrong ? "var(--bad)" : "var(--line)", transition: "stroke .3s" }} strokeWidth={wrong ? 2 : 1} />
      <rect
        x={x + BAR.inset}
        y={y + BAR.top}
        width={CELL_W - 2 * BAR.inset}
        height={innerH}
        rx={3}
        style={{
          fill: color,
          transformBox: "fill-box",
          transformOrigin: "bottom",
          transform: `scaleY(${charge})`,
          transition: `transform ${TICK_MS}ms linear, fill .3s`,
        }}
      />
      <path d={`M${x + 2} ${y + BAR.top + innerH * (1 - HALF)} H${x + CELL_W - 2}`} stroke="var(--warn)" strokeWidth={1.2} strokeDasharray="3 3" />
      <text x={x + 5} y={y + 11} fontSize={10} fontWeight={800} fontFamily="var(--mono)" style={{ fill: wrong ? "var(--bad)" : "var(--muted)" }}>
        {bit}
        {wrong ? "✕" : ""}
      </text>
    </g>
  );
}

export function FadingBits() {
  const t = useT();
  const [sim, setSim] = useState(() => startSim(ROWS, COLS));
  const [playing, setPlaying] = useState(false);
  const [refreshOn, setRefreshOn] = useState(true);
  const wrong = wrongBits(sim.bank);

  useTicker(playing, TICK_MS, () => setSim((s) => step(s, refreshOn)));

  const reset = () => {
    setSim(startSim(ROWS, COLS));
    setPlaying(false);
  };

  return (
    <Stage
      title={{ en: "Watch the bits fade", ja: "ビットが消えていく様子を見よう", fr: "Regardez les bits s’effacer" }}
      hint={{
        en: "Press Play with refresh on. Then turn refresh off and count the wrong bits. Turn refresh back on. Do the wrong bits become right again?",
        ja: "リフレッシュONのまま「再生」を押しましょう。次にリフレッシュをOFFにして、まちがったビットを数えましょう。もう一度ONにすると、まちがったビットは元に戻るでしょうか？",
        fr: "Appuyez sur « Lancer » avec le rafraîchissement activé. Puis désactivez-le et comptez les bits faux. Réactivez le rafraîchissement. Les bits faux redeviennent-ils justes ?",
      }}
    >
      <svg
        viewBox={`0 0 ${W} ${H}`}
        width={W}
        role="img"
        aria-label={t({ en: `${ROWS} rows of DRAM cells, ${wrong} bits wrong`, ja: `DRAMのセル${ROWS}行、まちがったビット${wrong}個`, fr: `${ROWS} rangées de cellules DRAM, ${wrong} bits faux` })}
      >
        {sim.refreshed !== null && (
          <g fill="var(--accent-2)">
            <motion.rect
              x={LEFT - 6}
              width={COLS * PITCH_X + 4}
              height={PITCH_Y}
              rx={8}
              opacity={0.22}
              initial={false}
              animate={{ y: TOP - GAP / 2 + sim.refreshed * PITCH_Y }}
              transition={{ duration: sim.refreshed === 0 ? 0 : 0.25 }}
            />
          </g>
        )}
        {Array.from({ length: ROWS }, (_, r) => {
          const y = TOP + r * PITCH_Y + CELL_H / 2 + 4;
          const active = sim.refreshed === r;
          return (
            <g key={r} fontSize={12} fontWeight={700} style={{ fill: active ? "var(--accent-2)" : "var(--muted)" }}>
              <text x={LEFT - 24} y={y} textAnchor="end">
                {t({ en: `row ${r}`, ja: `行 ${r}`, fr: `rangée ${r}` })}
              </text>
              {active && (
                <text x={LEFT - 8} y={y} textAnchor="end">
                  ▶
                </text>
              )}
            </g>
          );
        })}
        {sim.bank.charge.map((c, i) => (
          <Cell key={i} charge={c} written={sim.bank.written[i]!} x={LEFT + (i % COLS) * PITCH_X} y={TOP + Math.floor(i / COLS) * PITCH_Y} />
        ))}
      </svg>

      <div className="refresh-stats">
        <span>
          <T en="Time passed" ja="経過時間" fr="Temps écoulé" /> <strong className="mono">{sim.ticks}</strong>
        </span>
        <span className={wrong ? "refresh-bad" : undefined}>
          <T en="Wrong bits" ja="まちがったビット" fr="Bits faux" /> <strong className="mono">{wrong}</strong>
        </span>
      </div>

      <div className="controls">
        <button type="button" className="btn primary" onClick={() => setPlaying((p) => !p)}>
          {playing ? <T en="Pause" ja="一時停止" fr="Pause" /> : <T en="Play" ja="再生" fr="Lancer" />}
        </button>
        <button type="button" className={refreshOn ? "btn refresh-on" : "btn"} aria-pressed={refreshOn} onClick={() => setRefreshOn((r) => !r)}>
          {refreshOn ? <T en="Refresh: ON" ja="リフレッシュ：ON" fr="Rafraîchissement : ON" /> : <T en="Refresh: OFF" ja="リフレッシュ：OFF" fr="Rafraîchissement : OFF" />}
        </button>
        <button type="button" className="btn" onClick={() => setSim((s) => step(s, refreshOn))} disabled={playing}>
          <T en="One step" ja="1ステップ進める" fr="Une étape" />
        </button>
        <button type="button" className="btn" onClick={reset}>
          <T en="Write fresh data" ja="データを書き直す" fr="Réécrire les données" />
        </button>
      </div>
      <p className="refresh-status" aria-live="polite">
        {t(describe(sim, refreshOn, wrong))}
      </p>
    </Stage>
  );
}
