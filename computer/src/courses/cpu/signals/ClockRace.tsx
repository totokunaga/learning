import { useEffect, useState } from "react";
import { motion, useAnimationFrame, useReducedMotion } from "motion/react";
import { T, useT, type Bi } from "../../../i18n";
import {
  DELAY,
  SLOWEST,
  UNCLOCKED_GAP,
  clockedReadings,
  levelAt,
  sendsEvery,
  unclockedReadings,
  wrong,
  type Bit,
  type Reading,
  type Send,
} from "./timing";

type Mode = "none" | "clock";

const X0 = 128;
const X1 = 620;
const ROW = { clock: 34, sent: 92, long: 142, short: 200, read: 262 } as const;
const WIRE_H = 26;
const PLAY_SECONDS = 5;

const MODES: readonly { mode: Mode; label: Bi }[] = [
  { mode: "none", label: { en: "No clock", ja: "クロックなし", fr: "Sans horloge" } },
  { mode: "clock", label: { en: "With a clock", ja: "クロックあり", fr: "Avec horloge" } },
];

function scene(mode: Mode, period: number): { sends: Send[]; readings: Reading[]; end: number } {
  if (mode === "none") {
    const sends = sendsEvery(UNCLOCKED_GAP);
    const readings = unclockedReadings(sends);
    return { sends, readings, end: readings.at(-1)!.t + 0.25 };
  }
  const { sends, readings } = clockedReadings(period);
  return { sends, readings, end: readings.at(-1)!.t + period * 0.5 };
}

function wirePath(sends: readonly Send[], bit: Bit, now: number, x: (t: number) => number, y: number): string {
  const yOf = (level: Bit) => (level ? y - WIRE_H / 2 : y + WIRE_H / 2);
  let d = `M${x(0)} ${yOf(0)}`;
  for (const s of sends) {
    const t = s.t + DELAY[bit];
    if (t > now) break;
    d += ` H${x(t)} V${yOf(levelAt(sends, bit, t))}`;
  }
  return `${d} H${x(now)}`;
}

function clockPath(period: number, now: number, x: (t: number) => number): string {
  const hi = ROW.clock - 12;
  const lo = ROW.clock + 12;
  let d = `M${x(0)} ${lo} V${hi}`;
  for (let k = 0; k * period < now; k++) {
    const fall = Math.min(now, k * period + period / 2);
    const rise = Math.min(now, (k + 1) * period);
    d += ` H${x(fall)}`;
    if (fall < now) d += ` V${lo} H${x(rise)}`;
    if (rise < now) d += ` V${hi}`;
  }
  return d;
}

function caption(mode: Mode, period: number, bad: number): Bi {
  const p = period.toFixed(2);
  if (mode === "none")
    return {
      en: `No clock, so the receiver reads the wires every time one changes. When 1 (01) turns into 2 (10), the short-path bit changes first, so for 0.2 ns the wires show 00 and the receiver reads 0. It made ${bad} wrong readings, and it had no way to tell which ones were wrong.`,
      ja: `クロックがないので、受信側は配線が変わるたびに読み取ります。1（01）が2（10）に変わるとき、短い経路のビットが先に変わるので、0.2 nsの間だけ配線は00になり、受信側は0と読んでしまいます。間違った読み取りは${bad}回でしたが、どれが間違いなのかを受信側が知る方法はありません。`,
      fr: `Sans horloge, le récepteur lit les fils chaque fois que l’un d’eux change. Quand 1 (01) devient 2 (10), le bit du chemin court change en premier : pendant 0,2 ns, les fils montrent 00 et le récepteur lit 0. Il a fait ${bad} lectures fausses, sans aucun moyen de savoir lesquelles.`,
    };
  if (bad === 0)
    return {
      en: `With a clock. The sender changes on one tick, and the receiver reads on the next tick, ${p} ns later. Both bits have arrived by then, so every reading is right.`,
      ja: `クロックあり。送信側はあるティックで値を変え、受信側は${p} ns後の次のティックで読み取ります。そのころには両方のビットが届いているので、読み取りはすべて正しくなります。`,
      fr: `Avec horloge. L’émetteur change sur un tic, et le récepteur lit au tic suivant, ${p.replace(".", ",")} ns plus tard. Les deux bits sont arrivés entre-temps : chaque lecture est juste.`,
    };
  return {
    en: `The clock is too fast. One tick lasts ${p} ns, shorter than the ${SLOWEST} ns the long path takes, so the receiver reads before the 2s bit arrives. ${bad} readings are wrong. The slowest path sets a chip's top speed.`,
    ja: `クロックが速すぎます。1ティックは${p} nsで、長い経路にかかる${SLOWEST} nsより短いので、受信側は2の位のビットが届く前に読み取ってしまいます。間違いは${bad}回です。チップの最高速度は、いちばん遅い経路で決まります。`,
    fr: `L’horloge est trop rapide. Un tic dure ${p.replace(".", ",")} ns, moins que les ${String(SLOWEST).replace(".", ",")} ns du chemin long : le récepteur lit avant l’arrivée du bit des 2. ${bad} lectures sont fausses. C’est le chemin le plus lent qui fixe la vitesse maximale d’une puce.`,
  };
}

export function ClockRace() {
  const t = useT();
  const reduce = useReducedMotion();
  const [mode, setMode] = useState<Mode>("none");
  const [period, setPeriod] = useState(0.4);
  const { sends, readings, end } = scene(mode, period);
  const [now, setNow] = useState(0);
  useEffect(() => setNow(reduce ? Infinity : 0), [mode, period, reduce]);

  useAnimationFrame((_, delta) => {
    if (now >= end) return;
    setNow((n) => Math.min(end, n + (Math.min(delta, 50) / 1000) * (end / PLAY_SECONDS)));
  });

  const shown = Math.min(now, end);
  const x = (time: number) => X0 + (time / end) * (X1 - X0);
  const seen = readings.filter((r) => r.t <= shown);
  const bad = wrong(readings);
  const done = shown >= end;

  return (
    <>
      <div className="controls" style={{ marginTop: 0, marginBottom: 12 }} role="tablist">
        {MODES.map((m) => (
          <button key={m.mode} role="tab" aria-selected={m.mode === mode} className={m.mode === mode ? "btn primary" : "btn"} onClick={() => setMode(m.mode)}>
            {t(m.label)}
          </button>
        ))}
      </div>
      <svg
        viewBox="0 0 640 300"
        width="100%"
        role="img"
        aria-label={t({
          en: `Receiver readings: ${readings.map((r) => r.value).join(", ")}. ${bad} wrong.`,
          ja: `受信側の読み取り：${readings.map((r) => r.value).join("、")}。間違い${bad}回。`,
          fr: `Lectures du récepteur : ${readings.map((r) => r.value).join(", ")}. ${bad} fausses.`,
        })}
      >
        <text x={0} y={ROW.sent + 4} fontSize={12} fill="var(--muted)">
          <T en="sender sends" ja="送信側が送る値" fr="l’émetteur envoie" />
        </text>
        <text x={0} y={ROW.long - 2} fontSize={12} fill="var(--muted)">
          <tspan x={0}>
            <T en="2s bit" ja="2の位のビット" fr="bit des 2" />
          </tspan>
          <tspan x={0} dy={15}>
            <T en={`long path, ${DELAY[1]} ns`} ja={`長い経路 ${DELAY[1]} ns`} fr={`chemin long, ${String(DELAY[1]).replace(".", ",")} ns`} />
          </tspan>
        </text>
        <text x={0} y={ROW.short - 2} fontSize={12} fill="var(--muted)">
          <tspan x={0}>
            <T en="1s bit" ja="1の位のビット" fr="bit des 1" />
          </tspan>
          <tspan x={0} dy={15}>
            <T en={`short path, ${DELAY[0]} ns`} ja={`短い経路 ${DELAY[0]} ns`} fr={`chemin court, ${String(DELAY[0]).replace(".", ",")} ns`} />
          </tspan>
        </text>
        <text x={0} y={ROW.read + 4} fontSize={12} fontWeight={700} fill="var(--text)">
          <T en="receiver reads" ja="受信側が読む値" fr="le récepteur lit" />
        </text>

        {mode === "none" && (
          <text x={0} y={ROW.clock + 4} fontSize={12} fill="var(--muted)">
            <T en="no clock: the receiver reads whenever a wire changes" ja="クロックなし：配線が変わるたびに受信側が読み取る" fr="sans horloge : le récepteur lit dès qu’un fil change" />
          </text>
        )}
        {mode === "clock" && (
          <g>
            <text x={0} y={ROW.clock + 4} fontSize={12} fontWeight={700} fill="var(--accent-2)">
              <T en="clock" ja="クロック" fr="horloge" />
            </text>
            {sends.map((s, k) => (
              <line key={k} x1={x(s.t + period)} x2={x(s.t + period)} y1={ROW.clock + 14} y2={ROW.read + 18} stroke="var(--accent-2)" strokeDasharray="3 4" opacity={0.6} />
            ))}
            <path d={clockPath(period, shown, x)} fill="none" stroke="var(--accent-2)" strokeWidth={2.5} />
          </g>
        )}

        <line x1={X0} x2={X1} y1={ROW.read} y2={ROW.read} stroke="var(--line)" />
        {sends.map((s, k) =>
          s.t <= shown ? (
            <g key={k}>
              <rect x={x(s.t) - 11} y={ROW.sent - 13} width={22} height={22} rx={5} fill="var(--panel-2)" stroke="var(--line)" />
              <text x={x(s.t)} y={ROW.sent + 4} textAnchor="middle" fontSize={13} fontWeight={700} fontFamily="var(--mono)" fill="var(--text)">
                {s.value}
              </text>
            </g>
          ) : null,
        )}
        <path d={wirePath(sends, 1, shown, x, ROW.long)} fill="none" stroke="var(--electron)" strokeWidth={2.5} />
        <path d={wirePath(sends, 0, shown, x, ROW.short)} fill="none" stroke="var(--electron)" strokeWidth={2.5} />

        {seen.map((r) => {
          const ok = r.value === r.intended;
          return (
            <g key={r.t} style={{ color: ok ? "var(--good)" : "var(--bad)" }}>
              <motion.g initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
                <rect x={x(r.t) - 12} y={ROW.read - 13} width={24} height={26} rx={6} fill="var(--panel)" stroke="currentColor" strokeWidth={2.5} />
                <text x={x(r.t)} y={ROW.read + 5} textAnchor="middle" fontSize={14} fontWeight={800} fontFamily="var(--mono)" fill="currentColor">
                  {r.value}
                </text>
                {!ok && (
                  <text x={x(r.t)} y={ROW.read + 32} textAnchor="middle" fontSize={11} fontWeight={700} fill="currentColor">
                    ✕
                  </text>
                )}
              </motion.g>
            </g>
          );
        })}
        {!done && <line x1={x(shown)} x2={x(shown)} y1={ROW.sent - 20} y2={ROW.read + 18} stroke="var(--warn)" strokeWidth={2} />}
      </svg>

      <div className="controls">
        <button type="button" className="btn" onClick={() => setNow(reduce ? Infinity : 0)}>
          <T en="↻ Replay" ja="↻ もう一度" fr="↻ Rejouer" />
        </button>
        {mode === "clock" && (
          <label className="sg-race-slider" style={{ flexWrap: "wrap" }}>
            <span style={{ whiteSpace: "nowrap" }}>
              <T en="Tick length" ja="1ティックの長さ" fr="Durée d’un tic" />
            </span>
            <input type="range" min={0.15} max={0.6} step={0.01} value={period} onChange={(e) => setPeriod(Number(e.target.value))} />
            <span className="mono">
              {period.toFixed(2)} ns ≈ {(1 / period).toFixed(1)} GHz
            </span>
          </label>
        )}
      </div>
      <p className="sg-race-caption" style={{ visibility: done ? "visible" : "hidden" }}>
        {t(caption(mode, period, bad))}
      </p>
    </>
  );
}
