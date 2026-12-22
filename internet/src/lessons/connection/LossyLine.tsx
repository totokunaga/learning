import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useTicker } from "../../components/ui";
import { T, useT, type Bi } from "../../i18n";
import { PAGE_PIECES, piecesOf, simulate, snapshot, utf8Length, type Drop, type Snapshot } from "./lossy";

const LENGTHS = PAGE_PIECES.map(utf8Length);
const PIECES = piecesOf(LENGTHS);
const TOTAL = LENGTHS.reduce((a, b) => a + b, 0);

const FRAME_MS = 40;
const SPEEDS = [
  { ticksPerSecond: 1.2, name: { en: "Slow", ja: "ゆっくり" } },
  { ticksPerSecond: 2.4, name: { en: "Normal", ja: "ふつう" } },
] as const;

/** The data lane runs right to left at y = 96, the ACK lane left to right at y = 176. */
const LANE = { from: 350, to: 170 } as const;
const laneX = (progress: number) => LANE.from + (LANE.to - LANE.from) * progress;
const slotY = (i: number) => 72 + i * 36;

function status(s: Snapshot, t: number): Bi {
  if (t === 0) return { en: "Press Play. Then click a segment on its way to the phone to lose it.", ja: "「再生」を押してから、スマホへ向かうセグメントをクリックして失わせてみましょう。" };
  if (s.done) {
    const resends = s.resent === 0 ? { en: "", ja: "" } : { en: `, including ${s.resent} ${s.resent === 1 ? "resend" : "resends"}`, ja: `そのうち${s.resent}回は再送です。` };
    return {
      en: `All ${TOTAL} bytes arrived in order. The server sent ${s.sent} segments${resends.en}.`,
      ja: `${TOTAL}バイトすべてが正しい順番で届きました。サーバーはセグメントを${s.sent}回送りました。${resends.ja}`,
    };
  }
  if (s.timedOut !== null) {
    const p = PIECES[s.timedOut]!;
    return {
      en: `Time is up. No ACK has confirmed byte ${p.seq}, so the server sends segment seq ${p.seq} again.`,
      ja: `時間切れです。${p.seq}番のバイトが届いたというACKが来ないので、サーバーは seq ${p.seq} のセグメントを再送します。`,
    };
  }
  if (s.phone.includes("held"))
    return {
      en: `The phone keeps the later segments aside. Every ACK it sends still asks for byte ${s.rcvNext}.`,
      ja: `スマホは後ろのセグメントを取っておきます。返すACKは、どれも${s.rcvNext}番のバイトを求めたままです。`,
    };
  if (s.rcvNext === 0)
    return { en: "The segments are on their way. The phone has not received any yet.", ja: "セグメントがスマホへ向かっています。スマホにはまだ1つも届いていません。" };
  return {
    en: `The phone has every byte before ${s.rcvNext}, so its ACKs ask for byte ${s.rcvNext} next.`,
    ja: `スマホは${s.rcvNext}番より前のバイトがすべてそろったので、ACKで次の${s.rcvNext}番を求めます。`,
  };
}

const showLine = (s: string) => s.replace(/\n/g, "↵\n");

export function LossyLine() {
  const t = useT();
  const [time, setTime] = useState(0);
  const [running, setRunning] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [drops, setDrops] = useState<readonly Drop[]>([]);
  const events = useMemo(() => simulate(LENGTHS, drops), [drops]);
  const snap = snapshot(LENGTHS, events, time);

  useTicker(running, FRAME_MS, () => {
    const next = time + (SPEEDS[speed]!.ticksPerSecond * FRAME_MS) / 1000;
    const s = snapshot(LENGTHS, events, next);
    setTime(next);
    if (s.done) setRunning(false);
  });

  const lose = (tx: Drop["tx"]) => setDrops([...drops, { tx, at: time }]);
  const restart = () => {
    setTime(0);
    setDrops([]);
    setRunning(true);
  };

  return (
    <>
      <div className="connection-frame">
        <svg viewBox="0 0 520 250" className="connection-line" role="img" aria-label={t({ en: "Segments of the page crossing a network that can lose them", ja: "ページのセグメントが、途中で失われることもある道を通る図" })}>
          <rect x={6} y={10} width={124} height={232} rx={12} className="connection-host phone" />
          <rect x={390} y={10} width={124} height={232} rx={12} className="connection-host server" />
          <text x={68} y={34} textAnchor="middle" className="connection-host-name">
            {t({ en: "Phone", ja: "スマホ" })}
          </text>
          <text x={452} y={34} textAnchor="middle" className="connection-host-name">
            {t({ en: "Server", ja: "サーバー" })}
          </text>
          <text x={68} y={54} textAnchor="middle" className="connection-small">
            {t({ en: "received", ja: "受け取ったもの" })}
          </text>
          <text x={452} y={54} textAnchor="middle" className="connection-small">
            {t({ en: "sent", ja: "送ったもの" })}
          </text>

          {PIECES.map((p, i) => (
            <g key={i}>
              <g className={`connection-slot ${snap.phone[i]}`}>
                <rect x={16} y={slotY(i)} width={104} height={28} rx={6} />
                <text x={68} y={slotY(i) + 19} textAnchor="middle">
                  {snap.phone[i] === "missing" ? "?" : `seq ${p.seq}`}
                </text>
              </g>
              <g className={`connection-chip ${snap.server[i]}`}>
                <rect x={400} y={slotY(i)} width={104} height={28} rx={6} />
                <text x={452} y={slotY(i) + 19} textAnchor="middle">
                  {snap.server[i] === "acked" ? `seq ${p.seq} ✓` : `seq ${p.seq}`}
                </text>
              </g>
            </g>
          ))}

          <line x1={LANE.from + 36} x2={LANE.to - 36} y1={96} y2={96} className="connection-lane" />
          <line x1={LANE.to - 36} x2={LANE.from + 36} y1={176} y2={176} className="connection-lane" />
          <text x={260} y={78} textAnchor="middle" className="connection-small">
            {t({ en: "data, click to lose it", ja: "データ（クリックで失う）" })}
          </text>
          <text x={260} y={206} textAnchor="middle" className="connection-small">
            {t({ en: "ACK: next byte wanted", ja: "ACK：次にほしいバイト" })}
          </text>

          <g className="connection-timer">
            <text x={452} y={230} textAnchor="middle" className="connection-small">
              {snap.timerLeft === null ? t({ en: "timer off", ja: "タイマー停止" }) : t({ en: "timer", ja: "タイマー" })}
            </text>
            <rect x={400} y={214} width={104} height={4} rx={2} className="connection-timer-track" />
            {snap.timerLeft !== null && <rect x={400} y={214} width={104 * snap.timerLeft} height={4} rx={2} className="connection-timer-fill" />}
          </g>
          <text x={68} y={226} textAnchor="middle" className="connection-small">
            {t({ en: `wants byte ${snap.rcvNext}`, ja: `次は${snap.rcvNext}番` })}
          </text>

          {snap.acks.map((a) => (
            <g key={a.key} className="connection-ack" transform={`translate(${laneX(1 - a.progress)} 176)`}>
              <rect x={-34} y={-12} width={68} height={24} rx={12} />
              <text y={5} textAnchor="middle">{`ACK ${a.ack}`}</text>
            </g>
          ))}
          {snap.flying.map((f) => (
            <g
              key={f.tx}
              className={f.resend ? "connection-piece resend" : "connection-piece"}
              transform={`translate(${laneX(f.progress)} 96)`}
              onClick={() => lose(f.tx)}
              role="button"
              aria-label={t({ en: `Lose segment seq ${PIECES[f.piece]!.seq}`, ja: `seq ${PIECES[f.piece]!.seq} のセグメントを失わせる` })}
            >
              <rect x={-36} y={-17} width={72} height={34} rx={8} />
              <text y={5} textAnchor="middle">{`seq ${PIECES[f.piece]!.seq}`}</text>
            </g>
          ))}
          <AnimatePresence>
            {snap.bursts.map((b) => (
              <g key={b.tx} className="connection-burst" transform={`translate(${laneX(b.progress)} 96)`}>
                <motion.circle r={10} initial={{ r: 10, opacity: 0.9 }} animate={{ r: 34, opacity: 0 }} transition={{ duration: 0.5 }} />
                <text y={8} textAnchor="middle">
                  ✕
                </text>
              </g>
            ))}
          </AnimatePresence>
        </svg>
      </div>

      <p className={snap.timedOut !== null ? "connection-caption warn" : "connection-caption"} aria-live="polite">
        {t(status(snap, time))}
      </p>

      <div className="connection-page" aria-label={t({ en: "What the phone has put together so far", ja: "スマホがここまでに組み立てたもの" })}>
        {PAGE_PIECES.map((text, i) => {
          const state = snap.phone[i]!;
          const p = PIECES[i]!;
          const hole = state === "missing" && snap.phone.slice(i + 1).includes("held");
          return (
            <span key={i} className={`connection-text ${state}`}>
              {state === "missing" ? (
                <span className={hole ? "connection-gap hole" : "connection-gap"}>{t({ en: `bytes ${p.seq} to ${p.seq + p.len - 1} have not arrived yet`, ja: `${p.seq}〜${p.seq + p.len - 1}番のバイトはまだ届いていません` })}</span>
              ) : (
                showLine(text)
              )}
            </span>
          );
        })}
      </div>

      <div className="controls">
        <button type="button" className="btn primary" onClick={() => (snap.done || time === 0 ? restart() : setRunning(!running))}>
          {running ? <T en="Pause" ja="一時停止" /> : snap.done ? <T en="Play again" ja="もう一度" /> : time === 0 ? <T en="Play" ja="再生" /> : <T en="Resume" ja="続ける" />}
        </button>
        <button type="button" className="btn" onClick={() => { setTime(0); setDrops([]); setRunning(false); }} disabled={time === 0}>
          <T en="Reset" ja="最初から" />
        </button>
        <div className="connection-pills" role="radiogroup" aria-label={t({ en: "Speed", ja: "速さ" })}>
          {SPEEDS.map((s, i) => (
            <button key={i} type="button" role="radio" aria-checked={speed === i} className={speed === i ? "connection-pill on" : "connection-pill"} onClick={() => setSpeed(i)}>
              {t(s.name)}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
