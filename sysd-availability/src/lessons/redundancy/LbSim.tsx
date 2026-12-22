import { useState } from "react";
import { motion } from "motion/react";
import { useTicker } from "../../components/ui";
import { T, useT, type Bi } from "../../i18n";
import { useNarrow } from "../outages/CascadeGraph";
import { healthCheck, makeLb, send, setChecks, setUp, type Lb, type Mode } from "./lb";

const SERVERS = 3;
const TICK_MS = 550;
/** A health check runs on every fourth request. */
const CHECK_EVERY = 4;
const FLY_S = 0.9;

type Flight = { id: number; to: number | null; ok: boolean };
type Sim = {
  lb: Lb;
  tick: number;
  flights: readonly Flight[];
  ping: { tick: number; answered: readonly boolean[] } | null;
  ok: number;
  failed: number;
};

const start = (): Sim => ({ lb: makeLb(SERVERS, false), tick: 0, flights: [], ping: null, ok: 0, failed: 0 });

function step(s: Sim, mode: Mode): Sim {
  const tick = s.tick + 1;
  const checking = s.lb.checks && tick % CHECK_EVERY === 0;
  const lb = checking ? healthCheck(s.lb) : s.lb;
  const sent = send(lb, mode);
  return {
    lb: sent.lb,
    tick,
    flights: [...s.flights.filter((f) => f.id > tick - 4), { id: tick, to: sent.to, ok: sent.ok }],
    ping: checking ? { tick, answered: s.lb.up } : s.ping,
    ok: s.ok + (sent.ok ? 1 : 0),
    failed: s.failed + (sent.ok ? 0 : 1),
  };
}

const serverName = (i: number): Bi => ({ en: `Server ${i + 1}`, ja: `サーバー${i + 1}` });

function caption(lb: Lb, mode: Mode): Bi {
  const dead = lb.up.flatMap((u, i) => (u ? [] : [i]));
  if (dead.length === lb.up.length)
    return {
      en: "Every server is down. No load balancer can route around that.",
      ja: "すべてのサーバーが止まっています。これではロードバランサにも打つ手がありません。",
    };
  const first = dead[0];
  if (first === undefined)
    return mode === "active-active"
      ? {
          en: "All three servers are up and take turns answering requests. Click a server to crash it.",
          ja: "3台のサーバーがすべて動いていて、交代でリクエストに答えています。サーバーをクリックして、故障させてみましょう。",
        }
      : {
          en: "Server 1 answers every request while the other two wait as standbys. Click Server 1 to crash it.",
          ja: "サーバー1がすべてのリクエストに答え、ほかの2台は待機系として控えています。サーバー1をクリックして、故障させてみましょう。",
        };
  const name = serverName(first);
  if (!lb.checks && lb.inRotation[first])
    return {
      en: `The load balancer has no way to know that ${name.en} crashed, so it keeps sending requests there. Every one of them fails.`,
      ja: `ロードバランサには、${name.ja}が故障したことを知る手段がありません。そのため${name.ja}にリクエストを送り続け、その1つ1つが失敗します。`,
    };
  if (lb.inRotation[first])
    return {
      en: `${name.en} has crashed, but the load balancer has not checked yet. Requests sent there fail until the next health check.`,
      ja: `${name.ja}が故障しましたが、ロードバランサはまだ確認していません。次のヘルスチェックまでは、${name.ja}へ送ったリクエストは失敗します。`,
    };
  return mode === "active-passive"
    ? {
        en: `The health check found that ${name.en} did not answer. The load balancer failed over to the next standby, and requests succeed again.`,
        ja: `ヘルスチェックで、${name.ja}が応答しないことがわかりました。ロードバランサは次の待機系へフェイルオーバーし、リクエストはまた成功するようになりました。`,
      }
    : {
        en: `The health check found that ${name.en} did not answer, so the load balancer took it out of rotation. The other servers now share its work.`,
        ja: `ヘルスチェックで、${name.ja}が応答しないことがわかりました。ロードバランサは${name.ja}を振り分け先から外しました。いまは残りのサーバーが、その分の仕事を分け合っています。`,
      };
}

export function LbSim() {
  const t = useT();
  const narrow = useNarrow();
  const [mode, setMode] = useState<Mode>("active-active");
  const [running, setRunning] = useState(true);
  const [sim, setSim] = useState(start);
  const { lb } = sim;

  useTicker(running, TICK_MS, () => setSim((s) => step(s, mode)));

  const width = narrow ? 360 : 640;
  const height = narrow ? 400 : 300;
  const users = narrow ? { x: 180, y: 36 } : { x: 60, y: 150 };
  const balancer = narrow ? { x: 180, y: 150 } : { x: 250, y: 150 };
  const server = (i: number) => (narrow ? { x: 65 + i * 115, y: 310 } : { x: 505, y: 60 + i * 90 });
  const box = narrow ? { w: 106, h: 92 } : { w: 170, h: 74 };
  const active = mode === "active-passive" ? lb.inRotation.findIndex(Boolean) : -1;

  const role = (i: number): Bi => {
    if (!lb.inRotation[i]) return { en: "out of rotation", ja: "除外中" };
    if (mode === "active-active") return { en: "in rotation", ja: "振り分け先" };
    return i === active ? { en: "active", ja: "稼働系" } : { en: "standby", ja: "待機系" };
  };

  return (
    <>
      <svg viewBox={`0 0 ${width} ${height}`} className="rd-lb" role="group" aria-label={t({ en: "A load balancer and three servers", ja: "ロードバランサと3台のサーバー" })}>
        {[0, 1, 2].map((i) => (
          <line
            key={i}
            x1={balancer.x}
            y1={balancer.y}
            x2={server(i).x}
            y2={server(i).y}
            className={lb.inRotation[i] ? "rd-wire" : "rd-wire off"}
          />
        ))}
        <line x1={users.x} y1={users.y} x2={balancer.x} y2={balancer.y} className="rd-wire" />
        {sim.ping &&
          sim.ping.tick > sim.tick - 2 &&
          sim.ping.answered.map((answered, i) => (
            <g key={`${sim.ping!.tick}-${i}`} className={answered ? "rd-ping ok" : "rd-ping fail"}>
              <motion.circle
                r={5}
                initial={{ cx: balancer.x, cy: balancer.y, opacity: 0.9 }}
                animate={{ cx: [balancer.x, server(i).x, balancer.x], cy: [balancer.y, server(i).y, balancer.y], opacity: [0.9, 0.9, 0] }}
                transition={{ duration: 0.8 }}
              />
            </g>
          ))}
        {sim.flights.map((f) => {
          const end = f.to === null ? balancer : server(f.to);
          const xs = f.to === null ? [users.x, balancer.x] : [users.x, balancer.x, end.x];
          const ys = f.to === null ? [users.y, balancer.y] : [users.y, balancer.y, end.y];
          const mark = narrow ? { x: end.x, y: end.y - box.h / 2 - 12 } : { x: end.x - box.w / 2 - 16, y: end.y };
          return (
            <g key={f.id}>
              <g className="rd-dot">
                <motion.circle
                  r={7}
                  initial={{ cx: users.x, cy: users.y, opacity: 1 }}
                  animate={{ cx: xs, cy: ys, opacity: [...xs.slice(1).map(() => 1), 0] }}
                  transition={{ duration: f.to === null ? FLY_S / 2 : FLY_S, ease: "linear" }}
                />
              </g>
              <g className={f.ok ? "rd-mark ok" : "rd-mark fail"}>
                <motion.text
                  x={f.to === null ? balancer.x + 70 : mark.x}
                  y={f.to === null ? balancer.y - 40 : mark.y}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize={20}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: [0, 1, 1, 0] }}
                  transition={{ delay: f.to === null ? FLY_S / 2 : FLY_S, duration: 1.1, times: [0, 0.1, 0.7, 1] }}
                >
                  {f.ok ? "✓" : "✕"}
                </motion.text>
              </g>
            </g>
          );
        })}
        <g transform={`translate(${users.x} ${users.y})`} className="rd-users">
          <circle r={26} />
          <text textAnchor="middle" dominantBaseline="central" fontSize={24}>
            👥
          </text>
        </g>
        <g transform={`translate(${balancer.x} ${balancer.y})`} className={lb.checks ? "rd-balancer checks" : "rd-balancer"}>
          <rect x={-62} y={-30} width={124} height={60} rx={12} />
          <text y={-9} textAnchor="middle" dominantBaseline="central" fontSize={18}>
            ⚖️
          </text>
          <text y={14} textAnchor="middle" dominantBaseline="central" fontSize={12} className="rd-name">
            {t({ en: "Load balancer", ja: "ロードバランサ" })}
          </text>
        </g>
        {[0, 1, 2].map((i) => {
          const p = server(i);
          const up = lb.up[i]!;
          const toggle = () => setSim((s) => ({ ...s, lb: setUp(s.lb, i, !up) }));
          return (
            <g
              key={i}
              transform={`translate(${p.x} ${p.y})`}
              className={`rd-server${up ? "" : " down"}${lb.inRotation[i] ? "" : " out"}${i === active ? " active" : ""}`}
              role="button"
              tabIndex={0}
              aria-pressed={!up}
              aria-label={t({
                en: `${serverName(i).en}, ${up ? "running" : "crashed"}. Click to ${up ? "crash" : "restart"} it.`,
                ja: `${serverName(i).ja}、${up ? "動作中" : "故障中"}。クリックで${up ? "故障させる" : "再起動する"}。`,
              })}
              onClick={toggle}
              onKeyDown={(e) => {
                if (e.key !== "Enter" && e.key !== " ") return;
                e.preventDefault();
                toggle();
              }}
            >
              <rect x={-box.w / 2} y={-box.h / 2} width={box.w} height={box.h} rx={12} />
              {narrow ? (
                <>
                  <text y={-24} textAnchor="middle" dominantBaseline="central" fontSize={20}>
                    {up ? "🖥️" : "💥"}
                  </text>
                  <text y={4} textAnchor="middle" dominantBaseline="central" fontSize={13} className="rd-name">
                    {t(serverName(i))}
                  </text>
                  <text y={26} textAnchor="middle" dominantBaseline="central" fontSize={12} className="rd-role">
                    {t(role(i))}
                  </text>
                </>
              ) : (
                <>
                  <text x={-box.w / 2 + 26} textAnchor="middle" dominantBaseline="central" fontSize={24}>
                    {up ? "🖥️" : "💥"}
                  </text>
                  <text x={-box.w / 2 + 50} y={-11} dominantBaseline="central" fontSize={14} className="rd-name">
                    {t(serverName(i))}
                  </text>
                  <text x={-box.w / 2 + 50} y={13} dominantBaseline="central" fontSize={12} className="rd-role">
                    {t(role(i))}
                  </text>
                </>
              )}
            </g>
          );
        })}
      </svg>
      <div className="controls">
        <button
          type="button"
          className={lb.checks ? "btn rd-toggle on" : "btn rd-toggle"}
          aria-pressed={lb.checks}
          onClick={() => setSim((s) => ({ ...s, lb: setChecks(s.lb, !s.lb.checks) }))}
        >
          {lb.checks ? <T en="💓 Health checks: on" ja="💓 ヘルスチェック：オン" /> : <T en="Health checks: off" ja="ヘルスチェック：オフ" />}
        </button>
        <div className="rd-seg" role="radiogroup" aria-label={t({ en: "Mode", ja: "方式" })}>
          {(["active-active", "active-passive"] as const).map((m) => (
            <button
              key={m}
              type="button"
              role="radio"
              aria-checked={m === mode}
              className={m === mode ? "rd-seg-btn active" : "rd-seg-btn"}
              onClick={() => setMode(m)}
            >
              {m === "active-active" ? <T en="Active-active" ja="アクティブ・アクティブ" /> : <T en="Active-passive" ja="アクティブ・パッシブ" />}
            </button>
          ))}
        </div>
        <button type="button" className="btn" onClick={() => setRunning(!running)}>
          {running ? <T en="Pause" ja="一時停止" /> : <T en="Resume" ja="再開" />}
        </button>
        <button type="button" className="btn" onClick={() => setSim((s) => ({ ...s, ok: 0, failed: 0 }))}>
          <T en="Reset the count" ja="回数をリセット" />
        </button>
      </div>
      <div className="rd-score" aria-live="off">
        <span className="rd-score-ok">
          <T en={`✓ ${sim.ok} answered`} ja={`✓ 成功 ${sim.ok}`} />
        </span>
        <span className="rd-score-fail">
          <T en={`✕ ${sim.failed} failed`} ja={`✕ 失敗 ${sim.failed}`} />
        </span>
      </div>
      <p className="rd-caption" aria-live="polite">
        {t(caption(lb, mode))}
      </p>
    </>
  );
}
