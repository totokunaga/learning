import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { T, useLang, useT } from "../../i18n";
import { NET, route, traceroute, type LinkKey } from "./network";
import { NetworkSvg, NODE_NAME } from "./NetworkSvg";
import { TRIP } from "../shared/trip";

const NONE: ReadonlySet<LinkKey> = new Set();
const HOP_S = 0.25;

type Flight = { ttl: number; back: boolean };

export function Traceroute() {
  const t = useT();
  const lang = useLang();
  const path = useMemo(() => route(NET, "phone", "server", NONE).hops.map((h) => h.at), []);
  const probes = useMemo(() => traceroute(NET, "phone", "server", NONE), []);
  const [shown, setShown] = useState(0);
  const [flight, setFlight] = useState<Flight | null>(null);
  const [auto, setAuto] = useState(false);
  const done = shown === probes.length;
  const badges = new Map(probes.slice(0, shown).map((p) => [p.from, String(p.ttl)] as const));
  const ip = (id: (typeof path)[number]) => NET.nodes.find((n) => n.id === id)!.ip;
  const ms = (v: number) => v.toLocaleString(lang === "ja" ? "ja-JP" : "en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

  const launch = (ttl: number) => setFlight({ ttl, back: false });
  const landed = () => {
    if (!flight) return;
    if (!flight.back) return setFlight({ ...flight, back: true });
    setShown(flight.ttl);
    setFlight(null);
    if (auto && flight.ttl < probes.length) launch(flight.ttl + 1);
    else setAuto(false);
  };
  const reset = () => {
    setShown(0);
    setFlight(null);
    setAuto(false);
  };

  return (
    <div className="rt-trace">
      <NetworkSvg broken={NONE} done={path.slice(0, shown + 1)} badges={badges} label={t({ en: "Traceroute from the phone to the server", ja: "スマホからサーバーへのtraceroute" })}>
        {(l) => {
          if (!flight) return null;
          const stops = path.slice(0, flight.ttl + 1).map(l.packet);
          const seq = flight.back ? [...stops].reverse() : stops;
          const dies = !flight.back && flight.ttl < path.length - 1;
          return (
            <motion.g
              key={`${flight.ttl}-${flight.back}`}
              className={flight.back ? "rt-packet reply" : "rt-packet"}
              initial={{ x: seq[0]!.x, y: seq[0]!.y }}
              animate={{ x: seq.map((p) => p.x), y: seq.map((p) => p.y) }}
              transition={{ duration: Math.max(0.3, (seq.length - 1) * HOP_S), ease: "linear" }}
              onAnimationComplete={landed}
            >
              <rect x={-22} y={-38} width={44} height={20} rx={5} />
              <text x={0} y={-24} textAnchor="middle">
                {flight.back ? t({ en: "reply", ja: "返事" }) : `TTL ${flight.ttl}`}
              </text>
              {dies && (
                <motion.circle
                  className="rt-boom"
                  initial={{ r: 8, opacity: 0 }}
                  animate={{ r: 28, opacity: [0, 1, 0] }}
                  transition={{ delay: (seq.length - 1) * HOP_S * 0.85, duration: 0.5 }}
                />
              )}
            </motion.g>
          );
        }}
      </NetworkSvg>

      <div className="controls">
        <button type="button" className="btn primary" disabled={!!flight || done} onClick={() => launch(shown + 1)}>
          {t({ en: `Send a probe with TTL ${shown + 1}`, ja: `TTL ${shown + 1}で調べるパケットを送る` })}
        </button>
        <button
          type="button"
          className="btn"
          disabled={!!flight || done}
          onClick={() => {
            setAuto(true);
            launch(shown + 1);
          }}
        >
          <T en="Run to the end" ja="最後まで続ける" />
        </button>
        <button type="button" className="btn" disabled={shown === 0 && !flight} onClick={reset}>
          <T en="Reset" ja="最初から" />
        </button>
      </div>

      <div className="rt-term" aria-live="polite">
        <div className="rt-term-cmd">{`$ traceroute ${TRIP.serverIp}`}</div>
        {probes.slice(0, shown).map((p) => (
          <motion.div key={p.ttl} className="rt-term-line" initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }}>
            <span className="rt-term-n">{p.ttl}</span>
            <span className="rt-term-ip">{ip(p.from)}</span>
            <span className={p.rttMs > 50 ? "rt-term-ms far" : "rt-term-ms"}>{ms(p.rttMs)} ms</span>
            <span className="rt-term-name">
              {t(NODE_NAME[p.from])}
              {p.reachedServer ? t({ en: ", the server answers", ja: "、サーバーが返事" }) : t({ en: ", time exceeded", ja: "、時間切れ" })}
            </span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
