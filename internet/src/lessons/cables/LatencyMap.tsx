import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { T, useLang, useT, type Bi } from "../../i18n";
import { LAND } from "./land";
import { CITIES, CITY_IDS, greatCircleKm, greatCirclePath, MAP_NORTH, MAP_SOUTH, ROUTES, travelMs, VACUUM_KM_PER_S, type CityId } from "./latency";

const CITY_NAME: Record<CityId, Bi> = {
  tokyo: { en: "Tokyo", ja: "東京" },
  osaka: { en: "Osaka", ja: "大阪" },
  singapore: { en: "Singapore", ja: "シンガポール" },
  sydney: { en: "Sydney", ja: "シドニー" },
  mumbai: { en: "Mumbai", ja: "ムンバイ" },
  london: { en: "London", ja: "ロンドン" },
  capeTown: { en: "Cape Town", ja: "ケープタウン" },
  newYork: { en: "New York", ja: "ニューヨーク" },
  losAngeles: { en: "Los Angeles", ja: "ロサンゼルス" },
  saoPaulo: { en: "São Paulo", ja: "サンパウロ" },
};

/** One degree is 2 units. */
const W = 720;
const H = (MAP_NORTH - MAP_SOUTH) * 2;
/** Real milliseconds of animation for each simulated millisecond. */
const SLOW = 40;
const COPIES = [-360, 0, 360];

const at = (path: readonly { lat: number; lon: number }[], f: number) => {
  const i = Math.min(path.length - 1, f * (path.length - 1));
  const a = path[Math.floor(i)]!;
  const b = path[Math.ceil(i)]!;
  const r = i - Math.floor(i);
  return { lon: a.lon + (b.lon - a.lon) * r, lat: a.lat + (b.lat - a.lat) * r };
};

export function LatencyMap() {
  const t = useT();
  const lang = useLang();
  const reduce = useReducedMotion();
  const [pick, setPick] = useState(2);
  const { from, to } = ROUTES[pick]!;
  const [ms, setMs] = useState(0);
  const [running, setRunning] = useState(false);

  const km = greatCircleKm(from, to);
  const fiberMs = travelMs(km);
  const vacuumMs = travelMs(km, VACUUM_KM_PER_S);
  const path = greatCirclePath(from, to);
  const start = path[0]!;
  const end = path.at(-1)!;
  const center = (Math.min(...path.map((p) => p.lon)) + Math.max(...path.map((p) => p.lon))) / 2;
  const line = path.map((p, k) => `${k ? "L" : "M"}${p.lon.toFixed(2)},${(-p.lat).toFixed(2)}`).join("");
  const glass = at(path, Math.min(1, ms / fiberMs));
  const air = at(path, Math.min(1, ms / vacuumMs));
  const num = (n: number, digits = 0) => n.toLocaleString(lang === "ja" ? "ja-JP" : "en-US", { maximumFractionDigits: digits });

  useEffect(() => {
    if (!running) return;
    if (reduce) {
      setMs(fiberMs);
      setRunning(false);
      return;
    }
    const t0 = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const sim = (now - t0) / SLOW;
      if (sim >= fiberMs) {
        setMs(fiberMs);
        setRunning(false);
        return;
      }
      setMs(sim);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [running, fiberMs, reduce]);


  const label = (c: CityId, p: { lat: number; lon: number }, below: boolean) => (
    <text x={p.lon} y={below ? -p.lat + 9 : -p.lat - 4} textAnchor="middle" className="fb-city-label">
      {t(CITY_NAME[c])}
    </text>
  );

  return (
    <div className="fb-map">
      <div className="fb-route">
        <label className="fb-select">
          <span>
            <T en="Route" ja="ルート" />
          </span>
          <select
            value={pick}
            onChange={(e) => {
              setPick(Number(e.target.value));
              setMs(0);
              setRunning(false);
            }}
          >
            {ROUTES.map((r, k) => (
              <option key={k} value={k}>
                {t(CITY_NAME[r.from])} → {t(CITY_NAME[r.to])}
              </option>
            ))}
          </select>
        </label>
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} className="fb-map-svg" role="img" aria-label={t({ en: `A map of the route from ${CITY_NAME[from].en} to ${CITY_NAME[to].en}`, ja: `${CITY_NAME[from].ja}から${CITY_NAME[to].ja}までの地図` })}>
        <rect width={W} height={H} className="fb-sea" />
        <motion.g initial={false} animate={{ x: W / 2 - center * 2 }} transition={{ type: "spring", stiffness: 60, damping: 18 }}>
          <g transform={`translate(0 ${MAP_NORTH * 2}) scale(2)`}>
            {COPIES.map((o) => (
              <path key={o} d={LAND} transform={`translate(${o} 0)`} className="fb-land" />
            ))}
            {COPIES.flatMap((o) =>
              CITY_IDS.map((c) => <circle key={`${o}-${c}`} cx={CITIES[c].lon + o} cy={-CITIES[c].lat} r={1.6} className="fb-city" />),
            )}
            <path d={line} className="fb-arc" />
            <circle cx={start.lon} cy={-start.lat} r={2.6} className="fb-city on" />
            <circle cx={end.lon} cy={-end.lat} r={2.6} className="fb-city on" />
            {label(from, start, false)}
            {label(to, end, true)}
            {ms > 0 && (
              <>
                <circle cx={air.lon} cy={-air.lat} r={2.4} className="fb-runner air" />
                <circle cx={glass.lon} cy={-glass.lat} r={3} className="fb-runner glass" />
              </>
            )}
          </g>
        </motion.g>
      </svg>

      <div className="fb-race">
        <div className="fb-race-row">
          <span className="fb-swatch glass" />
          <span>
            <T en="Light in glass fiber" ja="光ファイバーの中の光" />
          </span>
          <b className="mono">{num(Math.min(ms, fiberMs), 1)} / {num(fiberMs, 1)} ms</b>
        </div>
        <div className="fb-race-row">
          <span className="fb-swatch air" />
          <span>
            <T en="Light in a vacuum, for comparison" ja="（参考）真空中の光" />
          </span>
          <b className="mono">{num(Math.min(ms, vacuumMs), 1)} / {num(vacuumMs, 1)} ms</b>
        </div>
      </div>
      <div className="controls">
        <button
          type="button"
          className="btn primary"
          disabled={running}
          onClick={() => {
            setMs(0);
            setRunning(true);
          }}
        >
          {t(ms > 0 ? { en: "Send again", ja: "もう一度送る" } : { en: "Send a pulse", ja: "光を送る" })}
        </button>
        <span className="fb-slow">
          <T en="Shown 40 times slower than real." ja="実際の40分の1の速さで見せています。" />
        </span>
      </div>
      <p className="fb-map-sum" aria-live="polite">
        {t({
          en: `The shortest path over the Earth's surface is ${num(km)} km. Light in fiber needs at least ${num(fiberMs)} ms one way and ${num(fiberMs * 2)} ms for a round trip.`,
          ja: `地球の表面での最短距離は${num(km)}kmです。光ファイバーの中の光は、片道で少なくとも${num(fiberMs)}ms、往復で${num(fiberMs * 2)}msかかります。`,
        })}
      </p>
    </div>
  );
}
