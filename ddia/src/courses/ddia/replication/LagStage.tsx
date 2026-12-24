import { useRef, useState, type PointerEvent } from "react";
import { T, useT } from "../../../i18n";
import { expectedStale, staleShare, trials } from "./lag";

const USERS = 100;
const MAX_X_MS = 6000;
const W = 440;
const H = 230;
const PAD = { left: 44, right: 14, top: 30, bottom: 40 };
const PLOT_W = W - PAD.left - PAD.right;
const PLOT_H = H - PAD.top - PAD.bottom;
const x = (ms: number) => PAD.left + (ms / MAX_X_MS) * PLOT_W;
const y = (share: number) => PAD.top + (1 - share) * PLOT_H;

export function LagStage() {
  const t = useT();
  const [meanLagMs, setMean] = useState(1500);
  const [reloadAfterMs, setReload] = useState(1000);
  const [ownFromLeader, setFix] = useState(false);
  const svg = useRef<SVGSVGElement>(null);

  const ts = trials({ meanLagMs, reloadAfterMs, users: USERS, ownFromLeader });
  const share = staleShare(ts);
  const stale = ts.filter((tr) => tr.stale).length;
  const curve = Array.from({ length: 61 }, (_, i) => {
    const ms = (i / 60) * MAX_X_MS;
    return `${i ? "L" : "M"}${x(ms).toFixed(1)},${y(ownFromLeader ? 0 : expectedStale(meanLagMs, ms)).toFixed(1)}`;
  }).join("");

  const scrub = (e: PointerEvent<SVGSVGElement>) => {
    if (e.type === "pointermove" && e.buttons === 0) return;
    const r = svg.current!.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * W;
    const ms = Math.round((((px - PAD.left) / PLOT_W) * MAX_X_MS) / 100) * 100;
    setReload(Math.min(MAX_X_MS, Math.max(100, ms)));
  };

  return (
    <div className="repl-lag-stage">
      <div className="repl-lag-row">
        <svg
          ref={svg}
          className="repl-chart"
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={t({
            en: `Share of reloads that miss the user's own comment, against how long the user waits before reloading. At ${reloadAfterMs / 1000} s it is ${Math.round(share * 100)}%.`,
            ja: `再読み込みまでの待ち時間と、自分のコメントが見えない再読み込みの割合のグラフ。${reloadAfterMs / 1000}秒では${Math.round(share * 100)}%です。`,
          })}
          onPointerDown={scrub}
          onPointerMove={scrub}
        >
          {[0, 0.25, 0.5, 0.75, 1].map((v) => (
            <g key={v}>
              <line className="repl-grid" x1={PAD.left} x2={W - PAD.right} y1={y(v)} y2={y(v)} />
              <text className="repl-tick" x={PAD.left - 6} y={y(v) + 4} textAnchor="end">
                {v * 100}%
              </text>
            </g>
          ))}
          {[0, 1, 2, 3, 4, 5, 6].map((s) => (
            <text key={s} className="repl-tick" x={x(s * 1000)} y={H - PAD.bottom + 16} textAnchor={s === 0 ? "start" : "middle"}>
              {s} s
            </text>
          ))}
          <text className="repl-axis" x={PAD.left + PLOT_W / 2} y={H - 4} textAnchor="middle">
            {t({ en: "Time before the reload", ja: "再読み込みまでの時間" })}
          </text>
          <text className="repl-axis" x={PAD.left - 36} y={14}>
            {t({ en: "Reloads that miss the comment", ja: "コメントが見えない再読み込み" })}
          </text>
          <path className="repl-curve" d={curve} />
          <line className="repl-marker" x1={x(reloadAfterMs)} x2={x(reloadAfterMs)} y1={PAD.top} y2={PAD.top + PLOT_H} />
          <circle className="repl-dot" cx={x(reloadAfterMs)} cy={y(share)} r={5} />
          <text
            className="repl-value"
            x={x(reloadAfterMs) + (reloadAfterMs > MAX_X_MS * 0.7 ? -8 : 8)}
            y={Math.max(PAD.top + 12, y(share) - 8)}
            textAnchor={reloadAfterMs > MAX_X_MS * 0.7 ? "end" : "start"}
          >
            {Math.round(share * 100)}%
          </text>
        </svg>

        <div className="repl-users">
          <div className="repl-users-title">
            <T en={`${USERS} simulated users`} ja={`シミュレーションした${USERS}人`} />
          </div>
          <div className="repl-users-grid" aria-hidden>
            {ts.map((tr, i) => (
              <span key={i} className={tr.stale ? "stale" : ""} />
            ))}
          </div>
          <ul className="repl-users-key">
            <li className="saw">
              <T en={`${USERS - stale} saw their comment`} ja={`${USERS - stale}人は自分のコメントが見えた`} />
            </li>
            <li className="stale">
              <T en={`${stale} did not`} ja={`${stale}人は見えなかった`} />
            </li>
          </ul>
        </div>
      </div>

      <div className="repl-sliders">
        <label>
          <span>
            <T en="Average replication lag" ja="レプリケーションラグの平均" /> <b className="mono">{(meanLagMs / 1000).toFixed(1)} s</b>
          </span>
          <input type="range" min={200} max={4000} step={100} value={meanLagMs} onChange={(e) => setMean(Number(e.target.value))} />
        </label>
        <label>
          <span>
            <T en="User reloads after" ja="ユーザーが再読み込みするまで" /> <b className="mono">{(reloadAfterMs / 1000).toFixed(1)} s</b>
          </span>
          <input type="range" min={100} max={MAX_X_MS} step={100} value={reloadAfterMs} onChange={(e) => setReload(Number(e.target.value))} />
        </label>
        <label className="repl-check">
          <input type="checkbox" checked={ownFromLeader} onChange={(e) => setFix(e.target.checked)} />
          <span>
            <T en="Read each user's own comments from the leader" ja="自分のコメントはリーダーから読む" />
          </span>
        </label>
      </div>
    </div>
  );
}
