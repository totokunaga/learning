import { useState } from "react";
import { motion } from "motion/react";
import { useTicker } from "../../components/ui";
import { T, useT, type Bi } from "../../i18n";
import { POLICIES, SIM, allServedAt, simulate, topples, type Frame, type Policy } from "./retry";

const FRAME_MS = 110;
const W = 640;
const H = 250;
const PLOT = { left: 44, right: W - 10, top: 16, bottom: H - 30 };
const Y_MAX = 320;
const barW = (PLOT.right - PLOT.left) / SIM.seconds;
const x = (t: number) => PLOT.left + t * barW;
const y = (v: number) => PLOT.bottom - (v / Y_MAX) * (PLOT.bottom - PLOT.top);

const POLICY_TEXT: Record<Policy, Bi> = {
  immediate: { en: "Retry immediately", ja: "すぐにリトライ" },
  fixed: { en: `Wait ${SIM.fixedDelay} s, then retry`, ja: `${SIM.fixedDelay}秒待ってリトライ` },
  backoff: { en: "Exponential backoff with jitter", ja: "指数バックオフ＋ジッター" },
};

function summary(policy: Policy, frames: readonly Frame[]): Bi {
  const done = allServedAt(frames);
  const n = topples(frames);
  const last = frames.at(-1)!;
  if (done === null)
    return {
      en: `After ${SIM.seconds} seconds, ${last.waiting} of ${SIM.clients} clients still have no answer. The server came back at second ${SIM.outage}, and the retries knocked it over ${n} times.`,
      ja: `${SIM.seconds}秒たっても、${SIM.clients}台のクライアントのうち${last.waiting}台は、まだ応答をもらえていません。サーバーは${SIM.outage}秒目に復旧しましたが、押し寄せたリトライで${n}回倒れました。`,
    };
  return policy === "backoff"
    ? {
        en: `Every client had its answer by second ${done}. The random waits spread the retries out, so the load stayed under the server's capacity and it never fell over.`,
        ja: `${done}秒目までに、すべてのクライアントが応答をもらいました。ランダムな待ち時間でリトライがばらけたので、負荷は処理能力の範囲におさまり、サーバーは一度も倒れませんでした。`,
      }
    : { en: `Every client had its answer by second ${done}.`, ja: `${done}秒目までに、すべてのクライアントが応答をもらいました。` };
}

export function RetryStorm() {
  const t = useT();
  const [policy, setPolicy] = useState<Policy>("immediate");
  const [seed, setSeed] = useState(7);
  const [shown, setShown] = useState(0);
  const frames = simulate(policy, seed);
  const playing = shown > 0 && shown < frames.length;
  useTicker(playing, FRAME_MS, () => setShown((s) => Math.min(frames.length, s + 1)));

  const visible = frames.slice(0, shown);
  const waitingPath = visible.map((f, i) => `${i === 0 ? "M" : "L"}${x(f.t) + barW / 2} ${y(f.waiting)}`).join("");
  const choose = (p: Policy) => {
    setPolicy(p);
    setShown(0);
  };

  return (
    <>
      <div className="dg-pills" role="radiogroup" aria-label={t({ en: "Retry rule", ja: "リトライのしかた" })}>
        {POLICIES.map((p) => (
          <button key={p} type="button" role="radio" aria-checked={p === policy} className={p === policy ? "dg-pill on" : "dg-pill"} onClick={() => choose(p)}>
            {t(POLICY_TEXT[p])}
          </button>
        ))}
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="dg-chart" role="img" aria-label={t({ en: "Requests per second over one minute", ja: "1分間のリクエスト数（1秒ごと）" })}>
        {visible.map((f) =>
          f.up ? null : <rect key={`down-${f.t}`} x={x(f.t)} y={PLOT.top} width={barW} height={PLOT.bottom - PLOT.top} className="dg-down" />,
        )}
        {[0, 100, 200, 300].map((v) => (
          <g key={v}>
            <line x1={PLOT.left} x2={PLOT.right} y1={y(v)} y2={y(v)} className="dg-grid" />
            <text x={PLOT.left - 6} y={y(v) + 4} textAnchor="end" className="dg-axis">
              {v}
            </text>
          </g>
        ))}
        {[0, 10, 20, 30, 40, 50].map((s) => (
          <text key={s} x={x(s)} y={PLOT.bottom + 16} className="dg-axis">
            {t({ en: `${s} s`, ja: `${s}秒` })}
          </text>
        ))}
        {visible.map((f) => (
          <g key={f.t}>
            <motion.rect
              x={x(f.t) + 1}
              width={barW - 2}
              initial={{ y: PLOT.bottom, height: 0 }}
              animate={{ y: y(f.arrivals), height: PLOT.bottom - y(f.arrivals) }}
              transition={{ duration: 0.2 }}
              className="dg-bar failed"
            />
            <motion.rect
              x={x(f.t) + 1}
              width={barW - 2}
              initial={{ y: PLOT.bottom, height: 0 }}
              animate={{ y: y(f.served), height: PLOT.bottom - y(f.served) }}
              transition={{ duration: 0.2 }}
              className="dg-bar served"
            />
            {f.toppled && (
              <text x={x(f.t) + barW / 2} y={y(f.arrivals) - 4} textAnchor="middle" className="dg-boom">
                💥
              </text>
            )}
          </g>
        ))}
        <line x1={PLOT.left} x2={PLOT.right} y1={y(SIM.capacity)} y2={y(SIM.capacity)} className="dg-capacity" />
        <line x1={PLOT.left} x2={PLOT.right} y1={y(SIM.capacity * SIM.topple)} y2={y(SIM.capacity * SIM.topple)} className="dg-topple" />
        <path d={waitingPath} className="dg-waiting" />
      </svg>
      <ul className="dg-legend">
        <li>
          <span className="dg-key served" />
          <T en="answered" ja="応答できたリクエスト" />
        </li>
        <li>
          <span className="dg-key failed" />
          <T en="failed" ja="失敗したリクエスト" />
        </li>
        <li>
          <span className="dg-key waiting" />
          <T en="clients still waiting" ja="まだ待っているクライアント" />
        </li>
        <li>
          <span className="dg-key capacity" />
          <T en={`capacity, ${SIM.capacity} per second`} ja={`処理能力（1秒に${SIM.capacity}件）`} />
        </li>
        <li>
          <span className="dg-key topple" />
          <T en={`above ${SIM.capacity * SIM.topple} per second, the server falls over`} ja={`1秒に${SIM.capacity * SIM.topple}件をこえるとサーバーが倒れる`} />
        </li>
        <li>
          <span className="dg-key down" />
          <T en="server down" ja="サーバー停止中" />
        </li>
      </ul>
      <div className="controls">
        <button
          type="button"
          className="btn primary"
          disabled={playing}
          onClick={() => {
            if (shown >= frames.length) setSeed((s) => s + 1);
            setShown(1);
          }}
        >
          {shown >= frames.length ? <T en="Run again" ja="もう一度" /> : <T en="Play one minute" ja="1分間を再生" />}
        </button>
        <button type="button" className="btn" disabled={shown >= frames.length} onClick={() => setShown(frames.length)}>
          <T en="Skip to the end" ja="最後まで飛ばす" />
        </button>
        <span className="dg-clock mono">
          {t({ en: `second ${Math.max(0, shown - 1)}`, ja: `${Math.max(0, shown - 1)}秒目` })}
        </span>
      </div>
      <p className="dg-caption" aria-live="polite">
        {shown >= frames.length
          ? t(summary(policy, frames))
          : t({
              en: `The server is down for the first ${SIM.outage} seconds. All ${SIM.clients} clients were using it, so all of them fail at second 0 and start retrying.`,
              ja: `サーバーは最初の${SIM.outage}秒間止まっています。${SIM.clients}台のクライアントはみなこのサーバーを使っていたので、0秒目にそろって失敗し、リトライを始めます。`,
            })}
      </p>
    </>
  );
}
