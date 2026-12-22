import { useState } from "react";
import { useTicker } from "../../components/ui";
import { T, useT } from "../../i18n";
import { frameMs, rowFrames, scanAt } from "./screen";

const ROWS = 24;
const W = 120;
const H = 192;
const ROW_H = H / ROWS;
const BALL_R = 30;
/** The ball swings across and back once every 400 ms of real time. */
const SWING_MS = 400;
const ballX = (ms: number) => W / 2 + (W / 2 - BALL_R - 6) * Math.sin((2 * Math.PI * ms) / SWING_MS);
const RATES = [60, 120] as const;
const SLOWDOWNS = [50, 100, 200] as const;
const TICK = 30;

function Screen({ hz, t }: { hz: number; t: number }) {
  const tt = useT();
  const frames = rowFrames(t, hz, ROWS);
  const { frame, progress } = scanAt(t, hz);
  return (
    <figure className="pixels-refresh-screen">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={tt({ en: `A ${hz} Hz screen redrawing row by row`, ja: `${hz}Hzの画面が1行ずつ描き直すようす` })}>
        <rect width={W} height={H} className="pixels-refresh-bg" />
        {frames.map((f, i) => {
          const cx = ballX(Math.max(0, f) * frameMs(hz));
          const ym = (i + 0.5) * ROW_H;
          const dy = ym - H / 2;
          const half = Math.abs(dy) < BALL_R ? Math.sqrt(BALL_R * BALL_R - dy * dy) : 0;
          return (
            <g key={i}>
              {half > 0 && <rect x={cx - half} y={i * ROW_H} width={half * 2} height={ROW_H + 0.3} className={f === frame || f < 0 ? "pixels-ball new" : "pixels-ball"} />}
            </g>
          );
        })}
        <rect y={progress * H - 1} width={W} height={2} className="pixels-scan" />
      </svg>
      <figcaption>
        <b className="mono">{hz} Hz</b>
        <span>
          <T en={`a new picture every ${frameMs(hz).toFixed(1)} ms`} ja={`${frameMs(hz).toFixed(1)}msごとに新しい絵`} />
        </span>
        <span className="mono">
          <T en={`frame ${frame + 1}`} ja={`${frame + 1}枚目`} />
        </span>
      </figcaption>
    </figure>
  );
}

export function PixelRefresh() {
  const t = useT();
  const [time, setTime] = useState(0);
  const [running, setRunning] = useState(false);
  const [slow, setSlow] = useState(1);
  useTicker(running, TICK, () => setTime(time + TICK / SLOWDOWNS[slow]!));

  return (
    <>
      <div className="pixels-refresh">
        {RATES.map((hz) => (
          <Screen key={hz} hz={hz} t={time} />
        ))}
      </div>
      <p className="pixels-refresh-clock">
        <span className="mono">
          <T en={`Screen time: ${time.toFixed(1)} ms`} ja={`画面の時間：${time.toFixed(1)}ms`} />
        </span>
        <span className="pixels-legend new">
          <T en="rows already redrawn" ja="描き直した行" />
        </span>
        <span className="pixels-legend">
          <T en="rows still showing the last picture" ja="まだ前の絵の行" />
        </span>
      </p>
      <div className="controls">
        <button type="button" className="btn primary" onClick={() => setRunning(!running)}>
          {running ? <T en="Pause" ja="一時停止" /> : <T en="Play" ja="再生" />}
        </button>
        <button type="button" className="btn" onClick={() => setTime(time + frameMs(120))}>
          <T en={`Forward ${frameMs(120).toFixed(1)} ms`} ja={`${frameMs(120).toFixed(1)}ms進める`} />
        </button>
        <button type="button" className="btn" onClick={() => setTime(0)} disabled={time === 0}>
          <T en="Reset" ja="最初から" />
        </button>
        <div className="pixels-pills" role="radiogroup" aria-label={t({ en: "Slow motion", ja: "スローモーション" })}>
          {SLOWDOWNS.map((s, i) => (
            <button key={s} type="button" role="radio" aria-checked={i === slow} className={i === slow ? "pixels-pill on" : "pixels-pill"} onClick={() => setSlow(i)}>
              {t({ en: `${s}× slower`, ja: `${s}分の1の速さ` })}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
