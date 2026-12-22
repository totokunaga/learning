import { motion, useReducedMotion } from "motion/react";
import { useT, type Bi } from "../i18n";
import type { Place } from "../lessons/shared/trip";

type Spot = { x: number; y: number; icon: string; label: Bi };

const SPOTS: Record<Exclude<Place, "radio" | "fiber">, Spot> = {
  phone: { x: 40, y: 44, icon: "📱", label: { en: "Phone", ja: "スマホ" } },
  router: { x: 170, y: 44, icon: "🛜", label: { en: "Router", ja: "ルーター" } },
  isp: { x: 320, y: 44, icon: "🏢", label: { en: "Provider", ja: "プロバイダ" } },
  dns: { x: 320, y: 124, icon: "📖", label: { en: "DNS", ja: "DNS" } },
  backbone: { x: 460, y: 44, icon: "🌐", label: { en: "Internet", ja: "インターネット" } },
  server: { x: 600, y: 44, icon: "🗄️", label: { en: "Server", ja: "サーバー" } },
};

const LINKS: readonly { from: keyof typeof SPOTS; to: keyof typeof SPOTS; place?: Place; label?: Bi }[] = [
  { from: "phone", to: "router", place: "radio", label: { en: "Wi-Fi", ja: "Wi-Fi" } },
  { from: "router", to: "isp", place: "fiber", label: { en: "Fiber", ja: "光ファイバー" } },
  { from: "isp", to: "dns" },
  { from: "isp", to: "backbone" },
  { from: "backbone", to: "server" },
];

const R = 22;
const RING_S = 2.4;
const DOT_S = 1.6;

/** The whole trip in one strip. The places this lesson covers light up. */
export function TripMap({ where, onPick }: { where: readonly Place[]; onPick: (p: Place) => void }) {
  const t = useT();
  const lit = new Set(where);
  const still = useReducedMotion();
  return (
    <svg className="trip-map" viewBox="0 0 640 168" role="group" aria-label={t({ en: "Where this lesson happens", ja: "このレッスンで扱う場所" })}>
      {LINKS.map(({ from, to, place, label }) => {
        const a = SPOTS[from];
        const b = SPOTS[to];
        const on = place !== undefined && lit.has(place);
        const vertical = a.x === b.x;
        return (
          <g key={`${from}-${to}`} className={on ? "trip-link lit" : "trip-link"} onClick={place ? () => onPick(place) : undefined}>
            <line
              x1={vertical ? a.x : a.x + R}
              y1={vertical ? a.y + R : a.y}
              x2={vertical ? b.x : b.x - R}
              y2={vertical ? b.y - R : b.y}
              strokeDasharray={place === "radio" ? "4 6" : undefined}
            />
            {on && !still && (
              <motion.circle
                r={4}
                cy={a.y}
                initial={{ cx: a.x + R, opacity: 0 }}
                animate={{ cx: [a.x + R, b.x - R], opacity: [0, 1, 1, 0] }}
                transition={{
                  cx: { duration: DOT_S, repeat: Infinity, repeatDelay: 0.3, ease: "easeInOut" },
                  opacity: { duration: DOT_S, repeat: Infinity, repeatDelay: 0.3, times: [0, 0.15, 0.85, 1] },
                }}
              />
            )}
            {label && (
              <text x={(a.x + b.x) / 2} y={a.y - 12} textAnchor="middle" className="trip-link-label">
                {t(label)}
              </text>
            )}
          </g>
        );
      })}
      {(Object.entries(SPOTS) as [keyof typeof SPOTS, Spot][]).map(([place, s]) => {
        const on = lit.has(place);
        return (
          <g
            key={place}
            className={on ? "trip-spot lit" : "trip-spot"}
            onClick={() => onPick(place)}
            role="button"
            aria-label={t(s.label)}
            aria-pressed={on}
          >
            {on &&
              !still &&
              [0, RING_S / 2].map((delay) => (
                <motion.circle
                  key={delay}
                  cx={s.x}
                  cy={s.y}
                  r={R}
                  className="trip-pulse"
                  vectorEffect="non-scaling-stroke"
                  style={{ transformBox: "fill-box", transformOrigin: "center" }}
                  initial={{ scale: 1, opacity: 0 }}
                  animate={{ scale: [1, 1.6], opacity: [0, 0.55, 0] }}
                  transition={{
                    scale: { duration: RING_S, delay, repeat: Infinity, ease: "easeOut" },
                    opacity: { duration: RING_S, delay, repeat: Infinity, times: [0, 0.15, 1], ease: "easeOut" },
                  }}
                />
              ))}
            <circle cx={s.x} cy={s.y} r={R} className="trip-disc" />
            <text x={s.x} y={s.y + 7} textAnchor="middle" fontSize={20} aria-hidden>
              {s.icon}
            </text>
            <text x={place === "dns" ? s.x + R + 8 : s.x} y={place === "dns" ? s.y + 5 : s.y + R + 18} textAnchor={place === "dns" ? "start" : "middle"} className="trip-label">
              {t(s.label)}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
