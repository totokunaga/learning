import { useState } from "react";
import { motion } from "motion/react";
import { useTicker } from "../../components/ui";
import { T, useT, type Bi } from "../../i18n";
import { TRIP } from "../shared/trip";
import { DnsMap } from "./DnsMap";
import { remaining, resolve, STEPS, TTL, type Fact, type ResolverCache, type StepId } from "./resolve";
import { SAYS } from "./WalkTheTree";

const FACTS: readonly { fact: Fact; name: string; means: Bi }[] = [
  { fact: "com", name: "com.", means: { en: "where the .com servers are", ja: ".com のサーバーの場所" } },
  { fact: "example.com", name: "example.com.", means: { en: "where example.com's server is", ja: "example.com のサーバーの場所" } },
  { fact: "answer", name: `${TRIP.host}.`, means: { en: `the answer, ${TRIP.serverIp}`, ja: `答え ${TRIP.serverIp}` } },
];

const DAY = 86400;
/** The running clock moves the demo time 60 times faster than real time. */
const TICK_MS = 100;
const TICK_SEC = 6;

function left(s: number): Bi {
  if (s <= 0) return { en: "expired", ja: "期限切れ" };
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (h > 0) return { en: `${h} h ${m} min left`, ja: `残り${h}時間${m}分` };
  if (m > 0) return { en: `${m} min ${sec} s left`, ja: `残り${m}分${sec}秒` };
  return { en: `${sec} s left`, ja: `残り${sec}秒` };
}

function clock(s: number): Bi {
  const d = Math.floor(s / DAY);
  const hms = new Date((s % DAY) * 1000).toISOString().slice(11, 19);
  return d > 0 ? { en: `day ${d + 1}, ${hms}`, ja: `${d + 1}日目 ${hms}` } : { en: hms, ja: hms };
}

/** The first server the resolver had to ask, or "cache" when it asked none. */
const firstAsked = (steps: readonly StepId[]) =>
  steps.map((id) => STEPS[id].to).find((n) => n === "root" || n === "tld" || n === "auth") ?? "cache";

const SUMMARY: Record<ReturnType<typeof firstAsked>, Bi> = {
  cache: {
    en: "The resolver answered from its cache and sent nothing to any other server.",
    ja: "リゾルバーはキャッシュから答え、ほかには何も送りませんでした。",
  },
  root: {
    en: "The resolver had no valid answer or referral saved, so it walked the whole tree from the root.",
    ja: "リゾルバーには使える答えも紹介も残っていなかったので、ルートから木をすべてたどりました。",
  },
  tld: {
    en: "The resolver still knew where the .com servers were, so it skipped the root.",
    ja: "リゾルバーは .com のサーバーの場所を覚えていたので、ルートを飛ばしました。",
  },
  auth: {
    en: "The answer had expired, but the resolver still knew where example.com's server was, so it asked only that server.",
    ja: "答えは期限切れでしたが、example.com のサーバーの場所はまだ覚えていたので、そのサーバーにだけたずねました。",
  },
};

type Lookup = { readonly n: number; readonly at: number; readonly steps: readonly StepId[] };

export function AskAgain() {
  const t = useT();
  const [now, setNow] = useState(0);
  const [cache, setCache] = useState<ResolverCache>({});
  const [running, setRunning] = useState(false);
  const [log, setLog] = useState<readonly Lookup[]>([]);
  const [flight, setFlight] = useState<{ lookup: Lookup; i: number; after: ResolverCache } | null>(null);

  useTicker(running && flight === null, TICK_MS, () => setNow((x) => x + TICK_SEC));
  useTicker(flight !== null, 750, () => {
    if (!flight) return;
    if (flight.i < flight.lookup.steps.length - 1) return setFlight({ ...flight, i: flight.i + 1 });
    setCache(flight.after);
    setLog((l) => [...l, flight.lookup].slice(-5));
    setFlight(null);
  });

  const lookUp = () => {
    const r = resolve(cache, now);
    setFlight({ lookup: { n: (log.at(-1)?.n ?? 0) + 1, at: now, steps: r.steps }, i: 0, after: r.cache });
  };
  const reset = () => {
    setNow(0);
    setCache({});
    setRunning(false);
    setLog([]);
    setFlight(null);
  };

  const id = flight ? flight.lookup.steps[flight.i]! : null;
  const step = id ? STEPS[id] : null;
  const last = log.at(-1);

  return (
    <>
      <div className="dns-again">
        <div className="dns-again-map">
          <DnsMap step={step} run={flight ? flight.lookup.n * 100 + flight.i : -1} />
        </div>
        <div className="dns-again-side">
          <div className="dns-clock">
            <span className="dns-clock-label">
              <T en="Demo clock" ja="デモの時計" />
            </span>
            <span className="dns-clock-time mono">{t(clock(now))}</span>
          </div>
          <ul className="dns-facts">
            {FACTS.map(({ fact, name, means }) => {
              const s = remaining(cache, fact, now);
              return (
                <li key={fact} className={s > 0 ? "dns-fact live" : cache[fact] === undefined ? "dns-fact" : "dns-fact gone"}>
                  <div className="dns-fact-head">
                    <code>{name}</code>
                    <span className="dns-fact-left mono">
                      {cache[fact] === undefined ? t({ en: "not saved", ja: "保存なし" }) : t(left(s))}
                    </span>
                  </div>
                  <div className="dns-fact-means">{t(means)}</div>
                  <div className="dns-fact-track">
                    <motion.span
                      className="dns-fact-fill"
                      initial={false}
                      animate={{ width: `${(s / TTL[fact]) * 100}%` }}
                      transition={{ duration: 0.12, ease: "linear" }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      <div className="controls">
        <button type="button" className="btn primary" onClick={lookUp} disabled={flight !== null}>
          <T en={`Look up ${TRIP.host}`} ja={`${TRIP.host} を調べる`} />
        </button>
        <button type="button" className="btn" onClick={() => setRunning((r) => !r)} disabled={flight !== null}>
          {running ? (
            <T en="⏸ Stop the clock" ja="⏸ 時計を止める" />
          ) : (
            <T en="▶ Run the clock, 1 s = 1 min" ja="▶ 時計を進める（1秒＝1分）" />
          )}
        </button>
        <button type="button" className="btn" onClick={() => setNow((x) => x + 2 * DAY)} disabled={flight !== null}>
          <T en="Skip 2 days" ja="2日進める" />
        </button>
        <button type="button" className="btn" onClick={reset} disabled={now === 0 && log.length === 0}>
          <T en="Reset" ja="リセット" />
        </button>
      </div>

      <p className="dns-says" aria-live="polite">
        {id ? (
          t(SAYS[id])
        ) : last ? (
          t({
            en: `Lookup #${last.n} took ${last.steps.length} messages. ${SUMMARY[firstAsked(last.steps)].en}`,
            ja: `${last.n}回目の問い合わせは、メッセージ${last.steps.length}通でした。${SUMMARY[firstAsked(last.steps)].ja}`,
          })
        ) : (
          <T
            en="Nothing is saved yet. Each lookup here comes from a different phone that uses the same resolver, so only the resolver's cache matters."
            ja="まだ何も保存されていません。ここでは、問い合わせのたびに、同じリゾルバーを使う別のスマホがたずねます。そのため、関係するのはリゾルバーのキャッシュだけです。"
          />
        )}
      </p>

      {log.length > 0 && (
        <ol className="dns-log">
          {log.map((l) => (
            <li key={l.n}>
              <span className="dns-log-n mono">#{l.n}</span>
              <span className="dns-log-at mono">{t(clock(l.at))}</span>
              <span className="dns-log-dots" aria-hidden>
                {l.steps.map((s, k) => (
                  <i key={k} className={STEPS[s].kind} />
                ))}
              </span>
              <span className="dns-log-count">{t({ en: `${l.steps.length} messages`, ja: `${l.steps.length}通` })}</span>
            </li>
          ))}
        </ol>
      )}
    </>
  );
}
