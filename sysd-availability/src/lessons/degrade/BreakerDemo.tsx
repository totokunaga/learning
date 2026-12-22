import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useTicker } from "../../components/ui";
import { T, useT, type Bi } from "../../i18n";
import { BREAKER, CLOSED, call, stateAt, type Breaker, type Call, type State } from "./breaker";

const SECOND_MS = 1000;
const LANE_Y = 64;
const PAGE_X = 112;
const BREAKER_X = 240;
const SERVICE_X = 360;

type Req = { readonly id: number; readonly at: number; readonly call: Call; readonly fallback: boolean };
type Sim = {
  readonly now: number;
  readonly breaker: Breaker;
  readonly reqs: readonly Req[];
  readonly done: number;
  readonly waited: number;
  readonly fast: number;
  readonly hitBroken: number;
};

const START: Sim = { now: 0, breaker: CLOSED, reqs: [], done: -1, waited: 0, fast: 0, hitBroken: 0 };

function step(s: Sim, serviceUp: boolean, fallback: boolean): Sim {
  const c = call(s.breaker, s.now, serviceUp);
  const req: Req = { id: s.now, at: s.now, call: c, fallback };
  return {
    ...s,
    now: s.now + 1,
    breaker: c.next,
    reqs: [...s.reqs.slice(-3), req],
    waited: s.waited + (c.outcome === "timeout" ? 1 : 0),
    fast: s.fast + (c.outcome === "short-circuit" ? 1 : 0),
    hitBroken: s.hitBroken + (c.reached && !serviceUp ? 1 : 0),
  };
}

/** Where the request dot goes, and when its answer turns visible. */
const TRIP: Record<Call["outcome"], { x: number[]; times: number[]; seconds: number }> = {
  ok: { x: [PAGE_X, BREAKER_X, SERVICE_X, PAGE_X], times: [0, 0.3, 0.5, 1], seconds: 1.2 },
  timeout: { x: [PAGE_X, BREAKER_X, SERVICE_X, SERVICE_X, PAGE_X], times: [0, 0.12, 0.25, 0.8, 1], seconds: 2.6 },
  "short-circuit": { x: [PAGE_X, BREAKER_X, PAGE_X], times: [0, 0.5, 1], seconds: 0.6 },
};
/** The fraction of the trip after which the dot shows the answer's color. */
const TURN: Record<Call["outcome"], number> = { ok: 0.5, timeout: 0.8, "short-circuit": 0.5 };

const STATE_TEXT: Record<State, Bi> = {
  closed: { en: "Closed", ja: "クローズ" },
  open: { en: "Open", ja: "オープン" },
  "half-open": { en: "Half-open", ja: "ハーフオープン" },
};

const NODE: Record<State, { x: number; y: number }> = {
  closed: { x: 70, y: 160 },
  open: { x: 290, y: 160 },
  "half-open": { x: 180, y: 42 },
};

type Edge = "trip" | "cool" | "heal" | "retrip";
const EDGES: Record<Edge, { d: string; label: Bi; at: { x: number; y: number; anchor: "start" | "middle" | "end" } }> = {
  trip: { d: "M118 160 H240", label: { en: `${BREAKER.threshold} failures in a row`, ja: `${BREAKER.threshold}回続けて失敗` }, at: { x: 180, y: 184, anchor: "middle" } },
  cool: { d: "M306 142 Q300 86 228 52", label: { en: `after ${BREAKER.cooldown} s`, ja: `${BREAKER.cooldown}秒後` }, at: { x: 300, y: 92, anchor: "start" } },
  retrip: { d: "M196 62 Q226 110 262 142", label: { en: "trial fails", ja: "試しが失敗" }, at: { x: 214, y: 120, anchor: "end" } },
  heal: { d: "M134 52 Q66 80 64 142", label: { en: "trial works", ja: "試しが成功" }, at: { x: 92, y: 96, anchor: "end" } },
};

function edgeOf(r: Req | undefined, current: State): Edge | null {
  if (current === "half-open") return "cool";
  if (!r) return null;
  const to = r.call.next.state;
  if (r.call.from === "closed" && to === "open") return "trip";
  if (r.call.from === "half-open") return to === "open" ? "retrip" : "heal";
  return null;
}

function Machine({ current, lit }: { current: State; lit: Edge | null }) {
  const t = useT();
  return (
    <svg viewBox="0 0 360 200" className="dg-machine" role="img" aria-label={t({ en: `Breaker state: ${STATE_TEXT[current].en}`, ja: `ブレーカーの状態：${STATE_TEXT[current].ja}` })}>
      <defs>
        <marker id="dg-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0L10 5L0 10z" className="dg-arrowhead" />
        </marker>
      </defs>
      {(Object.keys(EDGES) as Edge[]).map((e) => (
        <g key={e} className={e === lit ? "dg-edge lit" : "dg-edge"}>
          <path d={EDGES[e].d} markerEnd="url(#dg-arrow)" />
          <text x={EDGES[e].at.x} y={EDGES[e].at.y} textAnchor={EDGES[e].at.anchor}>
            {t(EDGES[e].label)}
          </text>
        </g>
      ))}
      {(Object.keys(NODE) as State[]).map((s) => (
        <g key={s} className={s === current ? `dg-node on ${s}` : "dg-node"}>
          <motion.rect
            x={NODE[s].x - 48}
            y={NODE[s].y - 17}
            width={96}
            height={34}
            rx={17}
            animate={{ scale: s === current ? 1.08 : 1 }}
            style={{ originX: 0.5, originY: 0.5 }}
          />
          <text x={NODE[s].x} y={NODE[s].y + 4} textAnchor="middle">
            {t(STATE_TEXT[s])}
          </text>
        </g>
      ))}
    </svg>
  );
}

type View = "picks" | "popular" | "error";

/** The page shows the answer to the newest call that has finished. */
function viewOf(r: Req | undefined): View {
  if (!r || r.call.outcome === "ok") return "picks";
  return r.fallback ? "popular" : "error";
}

const ITEMS: Record<"picks" | "popular", readonly { icon: string; name: Bi }[]> = {
  picks: [
    { icon: "🎧", name: { en: "Headphones", ja: "ヘッドホン" } },
    { icon: "📷", name: { en: "Camera", ja: "カメラ" } },
    { icon: "🎮", name: { en: "Game", ja: "ゲーム" } },
  ],
  popular: [
    { icon: "📱", name: { en: "Phone", ja: "スマホ" } },
    { icon: "👟", name: { en: "Shoes", ja: "靴" } },
    { icon: "☕", name: { en: "Coffee", ja: "コーヒー" } },
  ],
};

function ShopPage({ view, waiting }: { view: View; waiting: boolean }) {
  const t = useT();
  return (
    <div className={`dg-page ${view}`}>
      <div className="dg-page-bar">
        <span />
        <span />
        <span />
        <strong>{"shop.example"}</strong>
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={view} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="dg-page-body">
          {view === "error" ? (
            <div className="dg-page-error">
              <strong>500</strong>
              <T en="Sorry, this page is not available." ja="申し訳ありません。このページは表示できません。" />
            </div>
          ) : (
            <>
              <div className="dg-page-head">
                {view === "picks" ? <T en="Picked for you" ja="あなたへのおすすめ" /> : <T en="Popular right now" ja="いま人気の商品" />}
                {view === "popular" && (
                  <span className="dg-tag">
                    <T en="fallback" ja="代替処理" />
                  </span>
                )}
              </div>
              <div className="dg-items">
                {ITEMS[view].map((i) => (
                  <span key={i.icon} className="dg-item">
                    <span aria-hidden>{i.icon}</span>
                    {t(i.name)}
                  </span>
                ))}
              </div>
            </>
          )}
        </motion.div>
      </AnimatePresence>
      <div className={waiting ? "dg-page-loading on" : "dg-page-loading"} aria-hidden={!waiting}>
        <motion.span className="dg-spinner" animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }} />
        <T en="Waiting for the recommendations service…" ja="おすすめサービスの応答を待っています…" />
      </div>
    </div>
  );
}

function caption(r: Req | undefined, serviceUp: boolean): Bi {
  if (!r)
    return {
      en: "Each second, the shop page asks the recommendations service for picks. The breaker is closed, so calls go straight through.",
      ja: "ショップのページは1秒ごとに、表示する商品をおすすめサービスに問い合わせます。ブレーカーはクローズなので、呼び出しはそのまま通ります。",
    };
  const { from, outcome } = r.call;
  if (outcome === "short-circuit")
    return r.fallback
      ? {
          en: "The breaker is open, so it fails the call at once without calling the service. Instead of waiting, the page shows popular items right away.",
          ja: "ブレーカーがオープンなので、サービスを呼び出さずに、その場で失敗を返します。ページは待たされることなく、すぐに人気の商品を表示します。",
        }
      : {
          en: "The breaker fails the call at once. With no fallback, the whole page shows an error, even though only the recommendations are broken.",
          ja: "ブレーカーはその場で失敗を返します。代替処理がないので、壊れているのはおすすめだけなのに、ページ全体がエラーになります。",
        };
  if (from === "half-open")
    return outcome === "ok"
      ? { en: "The trial call worked, so the breaker closed again. Calls go through normally.", ja: "試しの呼び出しが成功したので、ブレーカーはクローズにもどりました。呼び出しはまたふつうに通ります。" }
      : {
          en: `The trial call timed out, so the breaker opened again for another ${BREAKER.cooldown} seconds.`,
          ja: `試しの呼び出しがタイムアウトしたので、ブレーカーはまたオープンになりました。もう一度${BREAKER.cooldown}秒待ちます。`,
        };
  if (outcome === "timeout")
    return r.call.next.state === "open"
      ? {
          en: `That was ${BREAKER.threshold} timeouts in a row, so the breaker opened. For the next ${BREAKER.cooldown} seconds, calls fail at once.`,
          ja: `${BREAKER.threshold}回続けてタイムアウトしたので、ブレーカーがオープンになりました。これから${BREAKER.cooldown}秒間は、呼び出しがその場で失敗します。`,
        }
      : {
          en: "The service did not answer, so the call waited until its timeout. The page sat waiting the whole time.",
          ja: "サービスから応答がないので、呼び出しはタイムアウトまで待ちました。そのあいだ、ページもずっと待たされていました。",
        };
  return serviceUp
    ? { en: "The service answered, so the page shows picks made for this user.", ja: "サービスが応答したので、ページにはこのユーザー向けのおすすめが表示されます。" }
    : { en: "The service just broke. The page will not know until its next call.", ja: "サービスが壊れました。ページがそれに気づくのは、次の呼び出しのときです。" };
}

export function BreakerDemo() {
  const t = useT();
  const [sim, setSim] = useState(START);
  const [serviceUp, setServiceUp] = useState(true);
  const [fallback, setFallback] = useState(true);
  const [running, setRunning] = useState(true);
  useTicker(running, SECOND_MS, () => setSim((s) => step(s, serviceUp, fallback)));

  const current = stateAt(sim.breaker, sim.now);
  const latest = sim.reqs.at(-1);
  const markDone = (id: number) => setSim((s) => (id > s.done ? { ...s, done: id } : s));

  return (
    <>
      <svg viewBox="0 0 480 120" className="dg-lane" role="img" aria-label={t(caption(latest, serviceUp))}>
        <line x1={PAGE_X} x2={SERVICE_X} y1={LANE_Y} y2={LANE_Y} className="dg-wire" />
        <rect x={8} y={34} width={PAGE_X - 8} height={60} rx={10} className="dg-box" />
        <text x={(PAGE_X + 8) / 2} y={68} textAnchor="middle" className="dg-box-label">
          {t({ en: "Shop page", ja: "ショップ" })}
        </text>
        <g className={`dg-breaker ${current}`}>
          <rect x={BREAKER_X - 50} y={30} width={100} height={68} rx={10} className="dg-box" />
          <text x={BREAKER_X} y={50} textAnchor="middle" className="dg-box-label">
            {t({ en: "Breaker", ja: "ブレーカー" })}
          </text>
          <circle cx={BREAKER_X - 22} cy={82} r={4} className="dg-terminal" />
          <circle cx={BREAKER_X + 22} cy={82} r={4} className="dg-terminal" />
          <motion.line
            x1={BREAKER_X - 22}
            y1={82}
            x2={BREAKER_X + 22}
            y2={82}
            className="dg-lever"
            initial={false}
            animate={{ rotate: current === "closed" ? 0 : current === "open" ? -30 : -14 }}
            style={{ originX: 0, originY: 0.5 }}
            transition={{ type: "spring", stiffness: 300, damping: 18 }}
          />
        </g>
        <g className={serviceUp ? "dg-service up" : "dg-service down"}>
          <rect x={SERVICE_X} y={30} width={116} height={68} rx={10} className="dg-box" />
          <text x={SERVICE_X + 58} y={56} textAnchor="middle" className="dg-box-label small">
            {t({ en: "Recommendations", ja: "おすすめ" })}
          </text>
          <text x={SERVICE_X + 58} y={80} textAnchor="middle" className="dg-service-status">
            {serviceUp ? t({ en: "working", ja: "正常" }) : t({ en: "broken, no answer", ja: "故障中・応答なし" })}
          </text>
        </g>
        {sim.reqs.map((r) => {
          const trip = TRIP[r.call.outcome];
          const turn = TURN[r.call.outcome];
          const answer = r.call.outcome === "ok" ? "ok" : r.call.outcome === "timeout" ? "bad" : "fast";
          const timing = { duration: trip.seconds, times: [0, turn - 0.01, turn, 1], ease: "linear" as const };
          return (
            <motion.g
              key={r.id}
              initial={{ x: PAGE_X, opacity: 1 }}
              animate={{ x: trip.x, opacity: [1, 1, 1, 0] }}
              transition={{ x: { duration: trip.seconds, times: trip.times, ease: "easeInOut" }, opacity: { duration: trip.seconds, times: [0, 0.5, 0.95, 1] } }}
              onAnimationComplete={() => markDone(r.id)}
            >
              <g className="dg-dot ask">
                <motion.circle cy={LANE_Y} r={9} animate={{ opacity: [1, 1, 0, 0] }} transition={timing} />
              </g>
              <g className={`dg-dot ${answer}`}>
                <motion.circle cy={LANE_Y} r={9} initial={{ opacity: 0 }} animate={{ opacity: [0, 0, 1, 1] }} transition={timing} />
              </g>
            </motion.g>
          );
        })}
      </svg>

      <div className="dg-row">
        <Machine current={current} lit={edgeOf(latest, current)} />
        <ShopPage view={viewOf(sim.reqs.find((r) => r.id === sim.done))} waiting={sim.reqs.some((r) => r.id > sim.done && r.call.outcome === "timeout")} />
      </div>

      <div className="dg-counts">
        <span className="dg-count bad">
          <T en="Calls that waited for a timeout" ja="タイムアウトまで待った呼び出し" /> <b>{sim.waited}</b>
        </span>
        <span className="dg-count fast">
          <T en="Calls the breaker failed at once" ja="ブレーカーがその場で失敗させた呼び出し" /> <b>{sim.fast}</b>
        </span>
        <span className="dg-count">
          <T en="Calls that reached the broken service" ja="故障中のサービスに届いた呼び出し" /> <b>{sim.hitBroken}</b>
        </span>
      </div>

      <div className="dg-pills" role="radiogroup" aria-label={t({ en: "When recommendations fail", ja: "おすすめが失敗したとき" })}>
        <span className="dg-pills-label">
          <T en="When recommendations fail, show:" ja="おすすめが失敗したときの表示：" />
        </span>
        {([false, true] as const).map((f) => (
          <button key={String(f)} type="button" role="radio" aria-checked={f === fallback} className={f === fallback ? "dg-pill on" : "dg-pill"} onClick={() => setFallback(f)}>
            {f ? t({ en: "popular items", ja: "人気の商品" }) : t({ en: "an error page", ja: "エラーページ" })}
          </button>
        ))}
      </div>
      <div className="controls">
        <button type="button" className={serviceUp ? "btn dg-break" : "btn primary"} onClick={() => setServiceUp((u) => !u)}>
          {serviceUp ? <T en="Break the service" ja="サービスを壊す" /> : <T en="Fix the service" ja="サービスを直す" />}
        </button>
        <button type="button" className="btn" onClick={() => setRunning((r) => !r)}>
          {running ? <T en="Pause" ja="一時停止" /> : <T en="Resume" ja="再開" />}
        </button>
        <button
          type="button"
          className="btn"
          onClick={() => {
            setSim(START);
            setServiceUp(true);
          }}
        >
          <T en="Start over" ja="最初から" />
        </button>
      </div>
      <p className="dg-caption" aria-live="polite">
        {t(caption(latest, serviceUp))}
      </p>
    </>
  );
}
