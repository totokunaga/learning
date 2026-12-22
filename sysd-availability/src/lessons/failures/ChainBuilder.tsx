import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useTicker } from "../../components/ui";
import { T, useT, type Bi } from "../../i18n";
import { downtimeSeconds, series } from "../shared/availability";
import { durationText, percentText } from "../shared/format";
import { useNarrow } from "../outages/CascadeGraph";
import { PART_KINDS, trip, type PartKind } from "./chain";

const PART: Record<PartKind, { icon: string; name: Bi }> = {
  dns: { icon: "🌐", name: { en: "DNS", ja: "DNS" } },
  web: { icon: "🖥️", name: { en: "Web server", ja: "Webサーバー" } },
  db: { icon: "🗄️", name: { en: "Database", ja: "データベース" } },
  login: { icon: "🔐", name: { en: "Login", ja: "ログイン" } },
  payments: { icon: "💳", name: { en: "Payments", ja: "決済" } },
  storage: { icon: "🗂️", name: { en: "File storage", ja: "ファイル保存" } },
  search: { icon: "🔎", name: { en: "Search", ja: "検索" } },
  email: { icon: "📧", name: { en: "Email", ja: "メール" } },
};

const LEVELS = [0.9, 0.95, 0.99, 0.999] as const;
const BATCH = 20;

type Flight = { id: number; failAt: number | null; landed: boolean };
type Tally = { sent: number; passed: number; failed: readonly number[] };

const emptyTally = (n: number): Tally => ({ sent: 0, passed: 0, failed: Array(n).fill(0) });

export function ChainBuilder() {
  const t = useT();
  const narrow = useNarrow();
  const [kinds, setKinds] = useState<readonly PartKind[]>(["dns", "web", "db"]);
  const [level, setLevel] = useState<number>(0.99);
  const [flights, setFlights] = useState<readonly Flight[]>([]);
  const [queued, setQueued] = useState(0);
  const [tally, setTally] = useState<Tally>(emptyTally(3));
  const [nextId, setNextId] = useState(0);

  const parts = kinds.map(() => level);
  const total = series(parts);
  const slots = kinds.length + 2;

  const reset = (n: number) => {
    setFlights([]);
    setQueued(0);
    setTally(emptyTally(n));
  };
  const changeKinds = (next: readonly PartKind[]) => {
    setKinds(next);
    reset(next.length);
  };

  useTicker(queued > 0, 160, () => {
    setFlights((f) => [...f, { id: nextId, failAt: trip(parts, Math.random), landed: false }]);
    setNextId(nextId + 1);
    setQueued(queued - 1);
  });

  const land = (flight: Flight) => {
    setFlights((fs) => fs.map((f) => (f.id === flight.id ? { ...f, landed: true } : f)));
    setTally((tl) => ({
      sent: tl.sent + 1,
      passed: tl.passed + (flight.failAt === null ? 1 : 0),
      failed: tl.failed.map((c, i) => (i === flight.failAt ? c + 1 : c)),
    }));
    window.setTimeout(() => setFlights((fs) => fs.filter((f) => f.id !== flight.id)), 700);
  };

  // Slot 0 is the user, slots 1..n are the parts, and the last slot is the finished page.
  const SLOT = narrow ? 62 : 88;
  const width = narrow ? 340 : slots * SLOT;
  const height = narrow ? slots * SLOT : 146;
  /** Neighboring labels alternate between two rows so long names do not touch. */
  const labelAt = (slot: number) =>
    narrow ? { x: 40, textAnchor: "start" as const } : { y: 42 + (slot % 2) * 18, textAnchor: "middle" as const };
  const pos = (slot: number) =>
    narrow ? { x: 60, y: SLOT / 2 + slot * SLOT } : { x: SLOT / 2 + slot * SLOT, y: 58 };
  const along = (slot: number) => (narrow ? { cy: pos(slot).y } : { cx: pos(slot).x });

  return (
    <>
      <div className="fl-row">
        <span className="fl-row-label">
          <T en="Each part is up" ja="各部品の可用性" />
        </span>
        {LEVELS.map((a) => (
          <button
            key={a}
            type="button"
            className={a === level ? "fl-pill active" : "fl-pill"}
            onClick={() => {
              setLevel(a);
              reset(kinds.length);
            }}
          >
            {percentText(a)}
          </button>
        ))}
      </div>
      <svg viewBox={`0 0 ${width} ${height}`} style={{ maxWidth: narrow ? undefined : width * 1.15 }} className="fl-chain" role="group" aria-label={t({ en: "Parts in series", ja: "直列につないだ部品" })}>
        <line
          className="fl-wire"
          x1={pos(0).x}
          y1={pos(0).y}
          x2={pos(slots - 1).x}
          y2={pos(slots - 1).y}
        />
        {[0, slots - 1].map((slot) => (
          <g key={slot} transform={`translate(${pos(slot).x} ${pos(slot).y})`} className="fl-end">
            <circle r={22} />
            <text textAnchor="middle" dominantBaseline="central" fontSize={22}>
              {slot === 0 ? "👤" : "📄"}
            </text>
            <text
              className="fl-name"
              {...labelAt(slot)}
              dominantBaseline="central"
              fontSize={13}
            >
              {slot === 0 ? t({ en: "You", ja: "あなた" }) : t({ en: "The page", ja: "ページ" })}
            </text>
          </g>
        ))}
        {kinds.map((k, i) => {
          const p = pos(i + 1);
          const fails = tally.failed[i] ?? 0;
          return (
            <g
              key={`${k}-${i}`}
              className="fl-part"
              transform={`translate(${p.x} ${p.y})`}
              role="button"
              tabIndex={0}
              aria-label={t({ en: `${PART[k].name.en}, click to remove`, ja: `${PART[k].name.ja}（クリックで外す）` })}
              onClick={() => kinds.length > 1 && changeKinds(kinds.filter((_, j) => j !== i))}
              onKeyDown={(e) => {
                if ((e.key === "Enter" || e.key === " ") && kinds.length > 1) {
                  e.preventDefault();
                  changeKinds(kinds.filter((_, j) => j !== i));
                }
              }}
            >
              <rect x={-26} y={-24} width={52} height={48} rx={10} />
              <text textAnchor="middle" dominantBaseline="central" fontSize={22}>
                {PART[k].icon}
              </text>
              <text
                className="fl-name"
                {...labelAt(i + 1)}
                dominantBaseline="central"
                fontSize={13}
              >
                {t(PART[k].name)}
              </text>
              {fails > 0 && (
                <motion.text
                  key={fails}
                  className="fl-fails"
                  {...(narrow ? { x: 270, textAnchor: "end" } : { y: -38, textAnchor: "middle" })}
                  dominantBaseline="central"
                  fontSize={13}
                  initial={{ opacity: 0.2 }}
                  animate={{ opacity: 1 }}
                >
                  {`✕ ${fails}`}
                </motion.text>
              )}
            </g>
          );
        })}
        {flights.map((f) => {
          const end = f.failAt === null ? slots - 1 : f.failAt + 1;
          const start = pos(0);
          return (
            <g key={f.id} className={f.landed ? (f.failAt === null ? "fl-dot ok" : "fl-dot fail") : "fl-dot"}>
              <motion.circle
                r={7}
                cx={start.x}
                cy={start.y}
                initial={{ ...along(0), opacity: 1 }}
                animate={f.landed ? { opacity: 0 } : along(end)}
                transition={f.landed ? { duration: 0.6, delay: 0.1 } : { duration: 0.22 * end, ease: "linear" }}
                onAnimationComplete={() => !f.landed && land(f)}
              />
            </g>
          );
        })}
      </svg>
      <div className="fl-add">
        <span className="fl-row-label">
          <T en="Add a part" ja="部品を追加" />
        </span>
        {PART_KINDS.filter((k) => !kinds.includes(k)).map((k) => (
          <button
            key={k}
            type="button"
            className="fl-pill"
            onClick={() => changeKinds([...kinds, k])}
          >
            + {PART[k].icon} {t(PART[k].name)}
          </button>
        ))}
        <span className="fl-note">
          <T en="Click a part in the chain to remove it." ja="鎖の中の部品をクリックすると外せます。" />
        </span>
      </div>
      <div className="fl-readout">
        <div className="fl-total">
          <span className="fl-total-label">
            <T en="The page works" ja="ページが表示される割合" />
          </span>
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.b key={total} initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              {percentText(total)}
            </motion.b>
          </AnimatePresence>
          <span className="fl-formula">{`${parts.map(String).join(" × ")} ≈ ${total.toFixed(4)}`}</span>
        </div>
        <div className="fl-total">
          <span className="fl-total-label">
            <T en="Downtime per year, about" ja="1年間の停止時間（約）" />
          </span>
          <b className="fl-bad">{t(durationText(downtimeSeconds(total, "year")))}</b>
        </div>
      </div>
      <div className="controls">
        <button type="button" className="btn primary" onClick={() => setQueued(queued + BATCH)}>
          <T en={`Send ${BATCH} requests`} ja={`リクエストを${BATCH}回送る`} />
        </button>
        <button type="button" className="btn" onClick={() => reset(kinds.length)} disabled={tally.sent === 0}>
          <T en="Reset the count" ja="回数をリセット" />
        </button>
        <span className="fl-tally" aria-live="polite">
          {tally.sent === 0 ? (
            <T en="No requests sent yet." ja="まだリクエストを送っていません。" />
          ) : (
            <T
              en={`${tally.passed} of ${tally.sent} reached the page (${Math.round((100 * tally.passed) / tally.sent)}%).`}
              ja={`${tally.sent}回のうち${tally.passed}回がページまで届きました（${Math.round((100 * tally.passed) / tally.sent)}%）。`}
            />
          )}
        </span>
      </div>
    </>
  );
}
