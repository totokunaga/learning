import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { T, useT, type Bi } from "../../i18n";
import { TRIP } from "../shared/trip";
import { ackChoices, handshake, randomIsn, type HandshakeStep } from "./handshake";

const X = { phone: 90, server: 390 } as const;
const ROW_Y = (i: number) => 112 + (i - 1) * 78;
const DROP = 44;

function caption(step: HandshakeStep, i: number, steps: readonly HandshakeStep[]): Bi {
  const syn = steps[1]!.segment!;
  const synAck = steps[2]!.segment!;
  switch (i) {
    case 0:
      return {
        en: `The server listens on port ${TRIP.serverPort}. The phone has not sent anything yet.`,
        ja: `サーバーはポート${TRIP.serverPort}で待っています。スマホはまだ何も送っていません。`,
      };
    case 1:
      return {
        en: `SYN. The phone picks a starting number, ${syn.seq}, and asks to open a connection.`,
        ja: `SYN。スマホは最初の番号 ${syn.seq} を決めて、通り道を開きたいと伝えます。`,
      };
    case 2:
      return {
        en: `SYN-ACK. The server picks its own starting number, ${synAck.seq}. Its ACK, ${synAck.ack}, means "the next number I expect from you is ${synAck.ack}."`,
        ja: `SYN-ACK。サーバーも自分の最初の番号 ${synAck.seq} を決めます。ACKの ${synAck.ack} は「次は ${synAck.ack} 番を待っています」という意味です。`,
      };
    default:
      return {
        en: `ACK. The phone answers ${step.segment!.ack}. Each side now knows the other's starting number, so the connection is open.`,
        ja: `ACK。スマホは ${step.segment!.ack} と返します。おたがいに相手の最初の番号がわかったので、通り道が開きました。`,
      };
  }
}

export function Handshake() {
  const t = useT();
  const [isn, setIsn] = useState({ phone: 1000, server: 5000 });
  const [at, setAt] = useState(0);
  const [miss, setMiss] = useState<number | null>(null);
  const steps = useMemo(() => handshake(isn.phone, isn.server), [isn]);
  const step = steps[at]!;
  const upcoming = steps[at + 1];
  const choices = upcoming ? ackChoices(upcoming, step) : null;

  const go = (i: number) => {
    setAt(i);
    setMiss(null);
  };
  const guess = (n: number) => (n === upcoming?.segment?.ack ? go(at + 1) : setMiss(n));
  const shuffle = () => {
    setIsn({ phone: randomIsn(), server: randomIsn() });
    go(0);
  };

  return (
    <>
      <div className="connection-frame">
        <svg viewBox="0 0 480 360" className="connection-seq" role="img" aria-label={t({ en: "Three-way handshake diagram", ja: "3回のあいさつの図" })}>
          {(["phone", "server"] as const).map((side) => (
            <g key={side}>
              <rect x={X[side] - 78} y={8} width={156} height={54} rx={10} className={`connection-host ${side}`} />
              <text x={X[side]} y={30} textAnchor="middle" className="connection-host-name">
                {side === "phone" ? t({ en: "Phone", ja: "スマホ" }) : t({ en: "Server", ja: "サーバー" })}
              </text>
              <text x={X[side]} y={50} textAnchor="middle" className="connection-host-ip">
                {side === "phone" ? TRIP.phoneIp : `${TRIP.serverIp}:${TRIP.serverPort}`}
              </text>
              <line x1={X[side]} x2={X[side]} y1={86} y2={350} className="connection-life" />
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.text
                  key={step[side]}
                  x={X[side]}
                  y={80}
                  textAnchor="middle"
                  className={step[side] === "ESTABLISHED" ? "connection-state open" : "connection-state"}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  {step[side]}
                </motion.text>
              </AnimatePresence>
            </g>
          ))}

          {steps.slice(1, at + 1).map((s, k) => {
            const seg = s.segment!;
            const i = k + 1;
            const x1 = X[seg.from];
            const x2 = X[seg.from === "phone" ? "server" : "phone"];
            const y1 = ROW_Y(i);
            const y2 = y1 + DROP;
            const latest = i === at;
            return (
              <g key={`${isn.phone}-${i}`} className={`connection-msg ${seg.from}`}>
                <motion.line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  initial={latest ? { pathLength: 0 } : false}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.7, ease: "easeInOut" }}
                  markerEnd={`url(#connection-arrow-${seg.from})`}
                />
                {latest && (
                  <motion.circle
                    r={7}
                    initial={{ cx: x1, cy: y1, opacity: 1 }}
                    animate={{ cx: x2, cy: y2, opacity: 0 }}
                    transition={{ duration: 0.7, ease: "easeInOut" }}
                  />
                )}
                <motion.g initial={latest ? { opacity: 0 } : false} animate={{ opacity: 1 }} transition={{ delay: latest ? 0.35 : 0 }}>
                  <text x={240} y={(y1 + y2) / 2 - 12} textAnchor="middle" className="connection-flag">
                    {seg.flag}
                  </text>
                  <text x={240} y={(y1 + y2) / 2 + 26} textAnchor="middle" className="connection-nums">
                    {`seq=${seg.seq}` + (seg.ack !== null ? `  ack=${seg.ack}` : "")}
                  </text>
                </motion.g>
              </g>
            );
          })}
          {at === 0 && (
            <text x={240} y={200} textAnchor="middle" className="connection-hint-text">
              {t({ en: "Press Next step to send the first message", ja: "「次へ」で最初のメッセージを送ります" })}
            </text>
          )}
          {upcoming && choices && (
            <text x={240} y={ROW_Y(at + 1) + DROP / 2 + 6} textAnchor="middle" className="connection-unknown">
              {"ack = ?"}
            </text>
          )}
          <defs>
            {(["phone", "server"] as const).map((side) => (
              <marker key={side} id={`connection-arrow-${side}`} viewBox="0 0 10 10" refX={9} refY={5} markerWidth={7} markerHeight={7} orient="auto">
                <path d="M0,0 L10,5 L0,10 z" className={`connection-head ${side}`} />
              </marker>
            ))}
          </defs>
        </svg>
      </div>

      <p className="connection-caption" aria-live="polite">
        {t(caption(step, at, steps))}
      </p>

      {upcoming && choices && (
        <div className="connection-guess">
          <span>
            {upcoming.segment!.from === "server"
              ? t({ en: "Guess the server's ACK:", ja: "サーバーのACKはどれ？" })
              : t({ en: "Guess the phone's ACK:", ja: "スマホのACKはどれ？" })}
          </span>
          {choices.map((n) => (
            <motion.button
              key={n}
              type="button"
              className={miss === n ? "connection-choice wrong" : "connection-choice"}
              onClick={() => guess(n)}
              animate={miss === n ? { x: [0, -6, 6, -3, 0] } : { x: 0 }}
              transition={{ duration: 0.35 }}
            >
              {n}
            </motion.button>
          ))}
          {miss !== null && (
            <span className="connection-miss">
              <T
                en="Not quite. The ACK names the next number it expects, which is the other side's starting number plus one."
                ja="ちがいます。ACKは次に待っている番号なので、相手の最初の番号に1を足した数になります。"
              />
            </span>
          )}
        </div>
      )}

      <div className="controls">
        <button type="button" className="btn primary" onClick={() => go(at + 1)} disabled={!upcoming}>
          <T en="Next step" ja="次へ" />
        </button>
        <button type="button" className="btn" onClick={() => go(0)} disabled={at === 0}>
          <T en="Reset" ja="最初から" />
        </button>
        <button type="button" className="btn" onClick={shuffle}>
          <T en="Random starting numbers" ja="最初の番号をランダムに" />
        </button>
      </div>
    </>
  );
}
