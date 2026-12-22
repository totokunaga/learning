import { useState } from "react";
import { motion } from "motion/react";
import { T, useT } from "../../i18n";
import { bitsOf, byteOf, lightLeft, LOSS_DB_PER_KM, MIN_SHARE, receive } from "./pulses";

const X0 = 100;
const X1 = 660;
const FIBER_Y = 132;
/** The light meter shows 0 dB at the top and -30 dB at the bottom. */
const DB_TOP = 22;
const DB_PX = 2.4;
const PULSE_S = 2.2;
const GAP_S = 0.22;

const printable = (c: string) => c.length === 1 && c >= " " && c <= "~";

export function BlinkByte() {
  const t = useT();
  const [letter, setLetter] = useState("H");
  const [km, setKm] = useState(60);
  const [amps, setAmps] = useState(0);
  const [run, setRun] = useState(0);
  const bits = bitsOf(letter.charCodeAt(0));
  const share = lightLeft(km, amps);
  const got = receive(bits, share);
  const ok = byteOf(got) === byteOf(bits);
  const span = (X1 - X0) / (amps + 1);
  const spanDb = LOSS_DB_PER_KM * (km / (amps + 1));
  const dbY = (db: number) => DB_TOP + Math.min(30, db) * DB_PX;

  /** Brightness of a pulse at each amplifier and at the far end, starting from 1. */
  const dim = Math.max(0.04, 10 ** (-spanDb / 10));
  const xs = [0];
  const ops = [1];
  for (let k = 1; k <= amps + 1; k++) {
    xs.push(span * k);
    ops.push(dim);
    if (k <= amps) {
      xs.push(span * k + 0.5);
      ops.push(1);
    }
  }

  return (
    <div className="fb-blink">
      <div className="fb-blink-controls">
        <label className="fb-letter">
          <span>
            <T en="Letter" ja="文字" />
          </span>
          <input
            value={letter}
            maxLength={1}
            onChange={(e) => {
              const c = e.target.value.slice(-1);
              if (printable(c)) {
                setLetter(c);
                setRun(run + 1);
              }
            }}
            aria-label={t({ en: "Letter to send", ja: "送る文字" })}
          />
        </label>
        <label className="fb-slider">
          <span>
            <T en="Fiber length" ja="光ファイバーの長さ" />
            <b className="mono">{km} km</b>
          </span>
          <input type="range" min={10} max={400} step={10} value={km} onChange={(e) => setKm(Number(e.target.value))} />
        </label>
        <div className="fb-amps">
          <span>
            <T en="Amplifiers" ja="増幅器" />
          </span>
          <button type="button" className="btn" disabled={amps === 0} onClick={() => setAmps(amps - 1)} aria-label={t({ en: "Remove an amplifier", ja: "増幅器を減らす" })}>
            −
          </button>
          <b className="mono">{amps}</b>
          <button type="button" className="btn" disabled={amps === 3} onClick={() => setAmps(amps + 1)} aria-label={t({ en: "Add an amplifier", ja: "増幅器を増やす" })}>
            +
          </button>
        </div>
      </div>

      <svg viewBox="0 0 760 200" className="fb-blink-svg" role="img" aria-label={t({ en: `The sensor reads ${got.join("")}.`, ja: `受光器は ${got.join("")} と読みます。` })}>
        <text x={X0 - 8} y={DB_TOP + 4} textAnchor="end" className="fb-axis-text">
          100%
        </text>
        <text x={X0 - 8} y={dbY(20) + 4} textAnchor="end" className="fb-axis-text">
          1%
        </text>
        <line x1={X0} x2={X1} y1={dbY(20)} y2={dbY(20)} className="fb-threshold" />
        <text x={X1} y={dbY(20) - 6} textAnchor="end" className="fb-axis-text warn">
          {t({ en: "The sensor needs 1%", ja: "受光器に必要な1%" })}
        </text>
        {Array.from({ length: amps + 1 }, (_, k) => (
          <line key={k} x1={X0 + span * k} x2={X0 + span * (k + 1)} y1={dbY(0)} y2={dbY(spanDb)} className={spanDb > 20 ? "fb-level bad" : "fb-level"} />
        ))}

        <line x1={X0} x2={X1} y1={FIBER_Y} y2={FIBER_Y} className="fb-fiber" />
        {Array.from({ length: amps }, (_, k) => (
          <g key={k}>
            <rect x={X0 + span * (k + 1) - 14} y={FIBER_Y - 12} width={28} height={24} rx={5} className="fb-amp" />
            <text x={X0 + span * (k + 1)} y={FIBER_Y + 5} textAnchor="middle" className="fb-amp-text">
              ▶
            </text>
          </g>
        ))}
        <rect x={8} y={FIBER_Y - 16} width={X0 - 14} height={32} rx={6} className="fb-laser" />
        <text x={X0 / 2 + 1} y={FIBER_Y + 5} textAnchor="middle" className="fb-laser-text">
          {t({ en: "Laser", ja: "レーザー" })}
        </text>
        <rect x={X1 + 6} y={FIBER_Y - 16} width={88} height={32} rx={6} className="fb-eye" />
        <text x={X1 + 50} y={FIBER_Y + 5} textAnchor="middle" className="fb-laser-text">
          {t({ en: "Sensor", ja: "受光器" })}
        </text>

        <g className="fb-light">
          {bits.map(
            (b, k) =>
              b === 1 && (
                <motion.rect
                  key={`${run}-${k}`}
                  x={X0}
                  y={FIBER_Y - 5}
                  width={22}
                  height={10}
                  rx={5}
                  className="fb-blip"
                  initial={{ x: 0, opacity: 0 }}
                  animate={{ x: xs.map((x) => x - 11), opacity: ops }}
                  transition={{ duration: PULSE_S, delay: k * GAP_S, ease: "linear", times: xs.map((x) => x / (X1 - X0)) }}
                />
              ),
          )}
        </g>
        {bits.map((b, k) => (
          <text key={k} x={X0 + 30 + k * 26} y={188} textAnchor="middle" className={b ? "fb-bit on" : "fb-bit"}>
            {b}
          </text>
        ))}
        <text x={X0} y={188} textAnchor="end" className="fb-axis-text">
          {t({ en: "Sent", ja: "送信" })}
        </text>
      </svg>

      <div className="fb-received" aria-live="polite">
        <span className="fb-received-label">
          <T en="Sensor reads" ja="受光器が読んだビット" />
        </span>
        <div className="fb-received-bits">
          {got.map((b, k) => (
            <motion.span
              key={`${run}-${k}-${b}`}
              className={b === bits[k] ? (b ? "fb-cell lit" : "fb-cell") : "fb-cell wrong"}
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: PULSE_S + k * GAP_S }}
            >
              {b}
            </motion.span>
          ))}
        </div>
        <motion.b key={`${run}-${ok}`} className={ok ? "fb-letter-out good" : "fb-letter-out bad"} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: PULSE_S + 8 * GAP_S }}>
          {ok ? `"${letter}"` : t({ en: "Too dark to read", ja: "暗すぎて読めない" })}
        </motion.b>
      </div>
      <div className="controls">
        <button type="button" className="btn primary" onClick={() => setRun(run + 1)}>
          <T en="Send again" ja="もう一度送る" />
        </button>
        <span className="fb-share">
          {t({
            en: `The sensor gets ${(share * 100).toPrecision(2)}% of the light that left the laser${share < MIN_SHARE ? ", which is too little" : ""}.`,
            ja: `受光器に届く光は、レーザーを出た光の${(share * 100).toPrecision(2)}%${share < MIN_SHARE ? "で、これでは足りません" : "です"}。`,
          })}
        </span>
      </div>
    </div>
  );
}
