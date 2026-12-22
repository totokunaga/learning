import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { T, useT, type Bi } from "../../i18n";
import { downtimeSeconds, nines, parallel, series } from "../shared/availability";
import { durationText, percentText } from "../shared/format";
import { allDown, downHours, fleet } from "./spares";
import "../Failures.css";

const HOURS = 100;
const LEVELS = [0.9, 0.95, 0.99] as const;
const MAX = 5;
/** The example load balancer is up 99% of the time. */
const LB = 0.99;
const ROW = 22;

type Row = { key: string; name: Bi; down: readonly boolean[]; kind: "server" | "lb" | "service" };

export function SpareHours() {
  const t = useT();
  const [n, setN] = useState(2);
  const [a, setA] = useState<number>(0.9);
  const [withLb, setWithLb] = useState(false);
  const [seed, setSeed] = useState(1);

  const servers = fleet(n, a, HOURS, seed);
  const lbDown = downHours(LB, HOURS, seed * 31 + 99);
  const serversDown = allDown(servers);
  const serviceDown = serversDown.map((d, h) => d || (withLb && lbDown[h]!));
  const total = withLb ? series([LB, parallel(Array(n).fill(a))]) : parallel(Array(n).fill(a));
  const formula = withLb ? `${LB} × (1 − (1 − ${a})^${n})` : `1 − (1 − ${a})^${n}`;

  const rows: Row[] = [
    ...(withLb ? [{ key: "lb", name: { en: "Load balancer", ja: "ロードバランサ" }, down: lbDown, kind: "lb" as const }] : []),
    ...servers.map((down, i) => ({ key: `s${i}`, name: { en: `Server ${i + 1}`, ja: `サーバー${i + 1}` }, down, kind: "server" as const })),
    { key: "service", name: { en: "The service", ja: "サービス全体" }, down: serviceDown, kind: "service" },
  ];
  const height = rows.length * ROW;
  const serviceHours = serviceDown.filter(Boolean).length;

  return (
    <>
      <div className="rd-controls">
        <div className="rd-control">
          <span className="rd-control-label">
            <T en="Servers" ja="サーバーの台数" />
          </span>
          <button type="button" className="rd-step" onClick={() => setN(n - 1)} disabled={n <= 1} aria-label={t({ en: "One fewer server", ja: "1台減らす" })}>
            −
          </button>
          <b className="rd-n">{n}</b>
          <button type="button" className="rd-step" onClick={() => setN(n + 1)} disabled={n >= MAX} aria-label={t({ en: "One more server", ja: "1台増やす" })}>
            +
          </button>
        </div>
        <div className="rd-control">
          <span className="rd-control-label">
            <T en="Each server is up" ja="各サーバーの可用性" />
          </span>
          {LEVELS.map((l) => (
            <button key={l} type="button" className={l === a ? "fl-pill active" : "fl-pill"} onClick={() => setA(l)}>
              {percentText(l)}
            </button>
          ))}
        </div>
        <label className="rd-check">
          <input type="checkbox" checked={withLb} onChange={(e) => setWithLb(e.target.checked)} />
          <T en={`Count the load balancer (up ${percentText(LB)})`} ja={`ロードバランサも数える（可用性${percentText(LB)}）`} />
        </label>
      </div>

      <div className="rd-strips" style={{ gridTemplateRows: `${height}px` }}>
        <div className="rd-strip-names">
          {rows.map((r) => (
            <div key={r.key} className={`rd-strip-name ${r.kind}`} style={{ height: ROW }}>
              {t(r.name)}
            </div>
          ))}
        </div>
        <svg viewBox={`0 0 ${HOURS} ${height}`} preserveAspectRatio="none" className="rd-strip-svg" style={{ height }} aria-hidden>
          {serviceDown.map((d, h) =>
            d ? <rect key={`band-${h}`} x={h} y={0} width={1} height={height} className="rd-band" /> : null,
          )}
          <AnimatePresence initial={false}>
            {rows.map((r, i) => (
              <motion.g
                key={r.key}
                className={`rd-strip ${r.kind}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <rect x={0} y={i * ROW + 4} width={HOURS} height={ROW - 8} className="rd-strip-bg" />
                {r.down.map((d, h) =>
                  d ? <rect key={h} x={h + 0.1} y={i * ROW + 4} width={0.8} height={ROW - 8} className="rd-strip-down" /> : null,
                )}
              </motion.g>
            ))}
          </AnimatePresence>
        </svg>
      </div>
      <p className="rd-strip-note">
        <T
          en={`Each thin line is one hour out of ${HOURS}. Red means that machine is down. The service is down only where its own row is red. Here that is ${serviceHours} of ${HOURS} hours.`}
          ja={`細い線の1本1本が、${HOURS}時間のうちの1時間です。赤は、その行の機械が止まっている時間です。サービス全体が止まるのは、いちばん下の行が赤いところだけで、ここでは${HOURS}時間のうち${serviceHours}時間です。`}
        />
      </p>
      <div className="controls">
        <button type="button" className="btn" onClick={() => setSeed(seed + 1)}>
          <T en="🎲 Shuffle the down hours" ja="🎲 止まる時間をシャッフル" />
        </button>
      </div>

      <div className="fl-readout">
        <div className="fl-total">
          <span className="fl-total-label">
            <T en="The service is up" ja="サービス全体の可用性" />
          </span>
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.b key={total} initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              {percentText(total)}
            </motion.b>
          </AnimatePresence>
          <span className="fl-formula">{formula}</span>
        </div>
        <div className="fl-total">
          <span className="fl-total-label">
            <T en="Nines" ja="「9」の数" />
          </span>
          <b>{nines(total).toFixed(1)}</b>
        </div>
        <div className="fl-total">
          <span className="fl-total-label">
            <T en="Downtime per year, about" ja="1年間の停止時間（約）" />
          </span>
          <b className="fl-bad">{t(durationText(downtimeSeconds(total, "year")))}</b>
        </div>
      </div>
    </>
  );
}
