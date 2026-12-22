import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { T, useT, type Bi } from "../../i18n";
import { bitsPerSymbol, constellation, MODS, noisyPoints, pickModulation, requiredSnrDb, snrAtDistance, type Mod } from "./modulation";

const NAME: Record<Mod, string> = { bpsk: "BPSK", qpsk: "QPSK", qam16: "16-QAM", qam64: "64-QAM", qam256: "256-QAM", qam1024: "1024-QAM" };
const MAX_M = 60;
const COUNT = 360;
const BOX = 300;
const px = (v: number) => BOX / 2 + (v * BOX) / 3.1;

export function DistanceNoise() {
  const t = useT();
  const [meters, setMeters] = useState(4);
  const [forced, setForced] = useState<Mod | null>(null);
  const snr = snrAtDistance(meters);
  const auto = pickModulation(snr);
  const mod = forced ?? auto ?? "bpsk";
  const ideal = useMemo(() => constellation(mod), [mod]);
  const points = useMemo(() => noisyPoints(mod, snr, 3, COUNT), [mod, snr]);
  const wrong = points.filter((p) => p.wrong).length;
  const dense = ideal.length >= 256;
  const phoneX = 60 + (meters / MAX_M) * 540;

  const verdict: Bi = !auto
    ? { en: "The signal is too weak even for BPSK. The phone loses the connection.", ja: "BPSKでも足りないほど信号が弱く、スマホの接続は切れてしまいます。" }
    : forced && forced !== auto
      ? requiredSnrDb(forced) > snr
        ? { en: `There is too much noise for ${NAME[forced]}. Left to choose, the radios would drop back to ${NAME[auto]}.`, ja: `${NAME[forced]}には雑音が多すぎます。無線機にまかせれば、${NAME[auto]}に切りかえます。` }
        : { en: `${NAME[forced]} works here, but ${NAME[auto]} would carry more bits.`, ja: `ここでは${NAME[forced]}も使えますが、${NAME[auto]}ならもっと多くのビットを運べます。` }
      : { en: `The radios picked ${NAME[auto]}. It carries ${bitsPerSymbol(auto)} ${bitsPerSymbol(auto) === 1 ? "bit" : "bits"} per symbol.`, ja: `無線機は${NAME[auto]}を選びました。シンボル1つで${bitsPerSymbol(auto)}ビットを運びます。` };

  return (
    <div className="wf-noise">
      <svg viewBox="0 0 640 104" className="wf-room" aria-hidden>
        {[1, 2, 3].map((k) => {
          const r = 10 + k * 13;
          const dx = r * Math.cos(Math.PI / 4);
          return (
            <path
              key={k}
              d={`M${52 + dx},${44 - dx} A${r},${r} 0 0 1 ${52 + dx},${44 + dx}`}
              className="wf-arc"
              style={{ opacity: Math.max(0.15, 1 - meters / 45) / (0.6 + k * 0.4) }}
            />
          );
        })}
        <line x1={28} x2={24} y1={50} y2={22} className="wf-antenna" />
        <line x1={52} x2={56} y1={50} y2={22} className="wf-antenna" />
        <rect x={16} y={48} width={48} height={20} rx={5} className="wf-device" />
        <circle cx={26} cy={58} r={2.5} className="wf-led" />
        <circle cx={34} cy={58} r={2.5} className="wf-led" />
        <line x1={60} x2={604} y1={80} y2={80} className="wf-floor" />
        {[0, 10, 20, 30, 40, 50, 60].map((m) => (
          <text key={m} x={60 + (m / MAX_M) * 540} y={98} textAnchor="middle" className="wf-floor-text">
            {m === MAX_M ? `${m} m` : m}
          </text>
        ))}
        <motion.g initial={false} animate={{ x: phoneX }} transition={{ type: "spring", stiffness: 200, damping: 26 }}>
          <rect x={-11} y={36} width={22} height={38} rx={5} className="wf-device" />
          <rect x={-8} y={40} width={16} height={28} rx={2} className="wf-screen" />
        </motion.g>
      </svg>
      <label className="wf-slider">
        <span>
          <T en="Distance from the router" ja="ルーターからの距離" />
          <b className="mono">{meters} m</b>
        </span>
        <input type="range" min={1} max={MAX_M} step={1} value={meters} onChange={(e) => setMeters(Number(e.target.value))} />
      </label>

      <div className="wf-meter">
        <span>
          <T en="Signal above the noise" ja="雑音にくらべた信号の強さ" />
        </span>
        <div className="wf-meter-track">
          <motion.div className="wf-meter-fill" initial={false} animate={{ width: `${Math.max(0, Math.min(1, snr / 64)) * 100}%` }} />
        </div>
        <b className="mono">{Math.max(0, snr).toFixed(0)} dB</b>
      </div>

      <div className="wf-noise-grid">
        <figure className="wf-plot">
          <svg viewBox={`0 0 ${BOX} ${BOX}`} className="wf-constellation" role="img" aria-label={t({ en: `${NAME[mod]}: ${wrong} of ${COUNT} symbols wrong`, ja: `${NAME[mod]}：${COUNT}個中${wrong}個のシンボルがまちがい` })}>
            <rect width={BOX} height={BOX} className="wf-plot-bg" />
            <line x1={BOX / 2} x2={BOX / 2} y1={0} y2={BOX} className="wf-axis" />
            <line x1={0} x2={BOX} y1={BOX / 2} y2={BOX / 2} className="wf-axis" />
            {ideal.map((p, k) => (
              <circle key={k} cx={px(p.i)} cy={px(-p.q)} r={dense ? 1.1 : 5} className="wf-ideal" />
            ))}
            {points.map((p, k) => (
              <circle key={k} cx={px(p.got.i)} cy={px(-p.got.q)} r={dense ? 1.6 : 2.6} className={p.wrong ? "wf-dot bad" : "wf-dot"} />
            ))}
          </svg>
          <figcaption>
            {t({
              en: `${wrong} of ${COUNT} symbols landed closer to a wrong point than to the right one.`,
              ja: `${COUNT}個のシンボルのうち${wrong}個が、本来とちがう点の近くに届きました。`,
            })}
          </figcaption>
        </figure>

        <div className="wf-ladder">
          <div className="wf-ladder-head">
            <span>
              <T en="Code" ja="方式" />
            </span>
            <span>
              <T en="Bits per symbol" ja="1シンボルのビット数" />
            </span>
            <span>
              <T en="Needs" ja="必要な強さ" />
            </span>
          </div>
          {[...MODS].reverse().map((m) => {
            const ok = requiredSnrDb(m) <= snr;
            return (
              <button
                key={m}
                type="button"
                className={`wf-rung${m === mod ? " on" : ""}${ok ? " ok" : ""}`}
                aria-pressed={m === mod}
                onClick={() => setForced(m === auto ? null : m)}
              >
                <b>{NAME[m]}</b>
                <span className="wf-rung-bits">
                  {Array.from({ length: bitsPerSymbol(m) }, (_, k) => (
                    <i key={k} />
                  ))}
                  <span className="mono">{bitsPerSymbol(m)}</span>
                </span>
                <span className="mono">{requiredSnrDb(m).toFixed(0)} dB</span>
              </button>
            );
          })}
          <button type="button" className="btn" disabled={!forced} onClick={() => setForced(null)}>
            <T en="Let the radios choose" ja="無線機にまかせる" />
          </button>
        </div>
      </div>
      <p className={auto ? "wf-verdict" : "wf-verdict lost"} aria-live="polite">
        {t(verdict)}
      </p>
    </div>
  );
}
