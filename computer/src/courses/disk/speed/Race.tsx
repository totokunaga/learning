import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { T, useLang, useT, type Bi } from "../../../i18n";
import { HDD, NVME, busyChips, doneBy, hddFinishTimes, readOrder, ssdFinishTimes, type Pattern } from "./timing";

const N = 1024;
const SIDE = 32;
const RACE_MS = 5000;

type Fit = "hdd" | "ssd";

function formatMs(ms: number, locale = "en"): string {
  const fixed = (n: number, digits: number) => n.toLocaleString(locale, { minimumFractionDigits: digits, maximumFractionDigits: digits });
  if (ms >= 1000) return `${fixed(ms / 1000, 1)} s`;
  if (ms >= 10) return `${fixed(ms, 1)} ms`;
  return `${fixed(ms, 2)} ms`;
}

function useRaceClock(startedAt: number | null, length: number): number {
  const [frame, setFrame] = useState({ startedAt, elapsed: 0 });
  useEffect(() => {
    if (startedAt === null) return;
    let id = 0;
    const loop = (now: number) => {
      const elapsed = Math.max(0, Math.min(now - startedAt, length));
      setFrame({ startedAt, elapsed });
      if (elapsed < length) id = requestAnimationFrame(loop);
    };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, [startedAt, length]);
  return frame.startedAt === startedAt ? frame.elapsed : 0;
}

const cell = (i: number) => `M${(i % SIDE) * 6} ${Math.floor(i / SIDE) * 6}h5v5h-5z`;
const ALL_CELLS = Array.from({ length: N }, (_, i) => cell(i)).join("");

function Grid({ order, done, color }: { order: readonly number[]; done: number; color: string }) {
  return (
    <svg viewBox={`0 0 ${SIDE * 6} ${SIDE * 6}`} className="sp-grid" aria-hidden>
      <path d={ALL_CELLS} fill="var(--panel-2)" />
      <path d={order.slice(0, done).map(cell).join("")} fill={color} />
    </svg>
  );
}

function Platter({ radius, active }: { radius: number; active: boolean }) {
  const head = { x: 50 + radius * Math.cos(-0.9), y: 50 + radius * Math.sin(-0.9) };
  return (
    <svg viewBox="0 0 120 100" className="sp-drive" aria-hidden>
      <g className={active ? "sp-spin on" : "sp-spin"}>
        <circle cx={50} cy={50} r={44} fill="#334155" stroke="#475569" />
        <circle cx={50} cy={50} r={12} fill="#64748b" />
        <line x1={50} y1={38} x2={50} y2={8} stroke="#475569" strokeWidth={2} />
      </g>
      <circle cx={112} cy={14} r={6} fill="#64748b" />
      <motion.line x1={112} y1={14} initial={false} animate={{ x2: head.x, y2: head.y }} transition={{ type: "spring", stiffness: 400, damping: 30 }} stroke="#cbd5e1" strokeWidth={3} strokeLinecap="round" />
      <motion.circle r={3.5} fill="var(--warn)" initial={false} animate={{ cx: head.x, cy: head.y }} transition={{ type: "spring", stiffness: 400, damping: 30 }} />
    </svg>
  );
}

function Chips({ busy }: { busy: ReadonlySet<number> }) {
  return (
    <svg viewBox="0 0 100 100" className="sp-drive" aria-hidden>
      {Array.from({ length: NVME.chips }, (_, c) => (
        <rect key={c} x={6 + (c % 4) * 23} y={6 + Math.floor(c / 4) * 23} width={19} height={19} rx={3} fill={busy.has(c) ? "var(--accent)" : "#1e293b"} stroke="#475569" />
      ))}
    </svg>
  );
}

const PATTERN_TEXT: Record<Pattern, Bi> = {
  sequential: { en: "In order", ja: "順番に", fr: "Dans l’ordre" },
  random: { en: "Scattered", ja: "ばらばら", fr: "Dispersés" },
};

export function Race() {
  const t = useT();
  const lang = useLang();
  const [pattern, setPattern] = useState<Pattern>("random");
  const [fit, setFit] = useState<Fit>("hdd");
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const elapsed = useRaceClock(startedAt, RACE_MS);

  const hdd = hddFinishTimes(HDD, pattern, N);
  const ssd = ssdFinishTimes(NVME, pattern, N);
  const order = readOrder(pattern, N);
  const hddTotal = hdd.at(-1)!;
  const ssdTotal = ssd.at(-1)!;
  const scale = (fit === "hdd" ? hddTotal : ssdTotal) / RACE_MS;
  const now = elapsed * scale;
  const started = startedAt !== null;
  const over = started && elapsed >= RACE_MS;
  const running = started && !over;

  const hddDone = started ? doneBy(hdd, now) : 0;
  const ssdDone = started ? doneBy(ssd, now) : 0;
  const hddCell = order[Math.min(hddDone, N - 1)]!;
  const radius = pattern === "sequential" ? 36 - (hddDone / N) * 3 : 16 + ((hddCell * 0.618034) % 1) * 24;
  const busy = new Set(running && ssdDone < N ? busyChips(NVME, pattern, ssdDone) : []);

  const choose = <V,>(set: (v: V) => void, v: V) => {
    set(v);
    setStartedAt(null);
  };
  const shown = (total: number) => formatMs(Math.min(now, total), lang);
  const slow = scale < 1 ? Math.round(1 / scale) : null;

  return (
    <>
      <div className="sp-pickers">
        <div className="sp-pills" role="radiogroup" aria-label={t({ en: "How the blocks sit", ja: "ブロックの並び方", fr: "Disposition des blocs" })}>
          <span className="sp-pills-label">
            <T en="1,024 blocks of 4 KB" ja="4 KBのブロック1,024個" fr="1 024 blocs de 4 KB" />
          </span>
          {(["sequential", "random"] as const).map((p) => (
            <button key={p} type="button" role="radio" aria-checked={p === pattern} className={p === pattern ? "sp-pill on" : "sp-pill"} onClick={() => choose(setPattern, p)}>
              {t(PATTERN_TEXT[p])}
            </button>
          ))}
        </div>
        <div className="sp-pills" role="radiogroup" aria-label={t({ en: "Playback speed", ja: "再生の速さ", fr: "Vitesse de l’animation" })}>
          <span className="sp-pills-label">
            <T en="Match the playback speed to" ja="どちらに合わせて再生するか" fr="Caler l’animation sur" />
          </span>
          {(["hdd", "ssd"] as const).map((f) => (
            <button key={f} type="button" role="radio" aria-checked={f === fit} className={f === fit ? "sp-pill on" : "sp-pill"} onClick={() => choose(setFit, f)}>
              {f === "hdd" ? t({ en: "the HDD", ja: "HDD", fr: "le disque dur" }) : t({ en: "the SSD", ja: "SSD", fr: "le SSD" })}
            </button>
          ))}
        </div>
      </div>

      <div className="sp-lanes">
        <div className="sp-lane">
          <div className="sp-lane-head">
            <strong>HDD</strong>
            <span className="mono">{shown(started ? hddTotal : 0)}</span>
          </div>
          <div className="sp-lane-body">
            <Platter radius={radius} active={running && hddDone < N} />
            <Grid order={order} done={hddDone} color="var(--warn)" />
          </div>
          <div className="sp-lane-count mono">
            {hddDone} / {N}
          </div>
        </div>
        <div className="sp-lane">
          <div className="sp-lane-head">
            <strong>NVMe SSD</strong>
            <span className="mono">{shown(started ? ssdTotal : 0)}</span>
          </div>
          <div className="sp-lane-body">
            <Chips busy={busy} />
            <Grid order={order} done={ssdDone} color="var(--accent)" />
          </div>
          <div className="sp-lane-count mono">
            {ssdDone} / {N}
          </div>
        </div>
      </div>

      <div className="controls">
        <button type="button" className="btn primary" disabled={running} onClick={() => setStartedAt(performance.now())}>
          🏁 {over ? <T en="Race again" ja="もう一度" fr="Recommencer la course" /> : <T en="Start the race" ja="レースを始める" fr="Lancer la course" />}
        </button>
        <button type="button" className="btn" disabled={!running} onClick={() => setStartedAt(performance.now() - RACE_MS)}>
          <T en="Skip to the end" ja="最後まで飛ばす" fr="Aller à la fin" />
        </button>
        <span className="sp-note">
          {slow
            ? t({ en: `The race plays back ${slow.toLocaleString("en-US")} times slower. The clocks show real drive time.`, ja: `${slow.toLocaleString("en-US")}倍のスロー再生です。時計は本物のドライブの時間を示します。`, fr: `La course est jouée ${slow.toLocaleString("fr")} fois plus lentement. Les chronomètres montrent le vrai temps du disque.` })
            : t({ en: `The race plays back ${(scale).toFixed(1)} times faster. The clocks show real drive time.`, ja: `${scale.toFixed(1)}倍の早送りです。時計は本物のドライブの時間を示します。`, fr: `La course est jouée ${scale.toLocaleString("fr", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} fois plus vite. Les chronomètres montrent le vrai temps du disque.` })}
        </span>
      </div>
      <p className="sp-caption" aria-live="polite">
        {over &&
          t({
            en: `The HDD took ${formatMs(hddTotal)} and the SSD took ${formatMs(ssdTotal)}. The SSD finished ${Math.round(hddTotal / ssdTotal)} times sooner.`,
            ja: `HDDは${formatMs(hddTotal)}、SSDは${formatMs(ssdTotal)}かかりました。SSDのほうが${Math.round(hddTotal / ssdTotal)}倍早く終わりました。`,
            fr: `Le disque dur a mis ${formatMs(hddTotal, "fr")} et le SSD ${formatMs(ssdTotal, "fr")}. Le SSD a fini ${Math.round(hddTotal / ssdTotal)} fois plus tôt.`,
          })}
      </p>
    </>
  );
}
