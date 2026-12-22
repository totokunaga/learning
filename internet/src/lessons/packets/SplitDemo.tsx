import { useId, useMemo, useState } from "react";
import { motion } from "motion/react";
import { useTicker } from "../../components/ui";
import { T, useLang, useT } from "../../i18n";
import { arrivalOrder, isWhole, MSS, reassemble, split } from "./split";

const W = 600;
const H = 150;
const TOP = 24;
const BOTTOM = TOP + H + 46;

/** A picture to send. Any file works the same way, but a picture shows a wrong order at a glance. */
function Scene({ uid }: { uid: string }) {
  return (
    <>
      <rect width={W} height={H} fill={`url(#${uid}-sky)`} />
      <circle cx={430} cy={62} r={26} fill="#fde68a" />
      <polygon points={`0,${H} 0,96 90,40 190,${H}`} fill="#6d5bd0" />
      <polygon points={`120,${H} 250,30 400,${H}`} fill="#7c6ee6" />
      <polygon points={`330,${H} 470,72 600,24 600,${H}`} fill="#5b4bbf" />
      <rect y={H - 30} width={W} height={30} fill="#1f8f7a" />
      <rect x={60} y={H - 52} width={34} height={26} fill="#f4f1ea" />
      <polygon points={`54,${H - 52} 77,${H - 70} 100,${H - 52}`} fill="#f87171" />
      <rect x={72} y={H - 42} width={10} height={16} fill="#334155" />
    </>
  );
}

export function SplitDemo() {
  const t = useT();
  const lang = useLang();
  const uid = useId().replace(/:/g, "");
  const [bytes, setBytes] = useState(8000);
  const [seed, setSeed] = useState(5);
  const [arrived, setArrived] = useState(0);
  const [sorted, setSorted] = useState(false);
  const [sending, setSending] = useState(false);

  const sent = useMemo(() => split(bytes, MSS), [bytes]);
  const order = useMemo(() => arrivalOrder(sent, seed), [sent, seed]);
  const got = order.slice(0, arrived);
  const shown = sorted ? reassemble(got) : got;
  const done = arrived === sent.length;

  useTicker(sending, 420, () => {
    const n = arrived + 1;
    setArrived(n);
    if (n >= sent.length) setSending(false);
  });

  const restart = (nextSeed = seed) => {
    setSeed(nextSeed);
    setArrived(0);
    setSorted(false);
    setSending(false);
  };

  const sx = (seq: number) => (seq / bytes) * W;
  const sw = (len: number) => (len / bytes) * W;
  const slot = new Map<number, number>();
  let left = 0;
  for (const s of shown) {
    slot.set(s.n, left);
    left += sw(s.length);
  }
  const num = (n: number) => n.toLocaleString(lang === "ja" ? "ja-JP" : "en-US");

  const status = !arrived
    ? t({
        en: `The server cuts ${num(bytes)} bytes into ${sent.length} packets, each with at most ${num(MSS)} bytes of data.`,
        ja: `サーバーは${num(bytes)}バイトを${sent.length}個のパケットに分けます。1個に入るデータは最大${num(MSS)}バイトです。`,
      })
    : !done
      ? t({ en: `The phone has ${arrived} of the ${sent.length} packets.`, ja: `${sent.length}個のうち${arrived}個がスマホに届きました。` })
      : sorted && isWhole(shown, bytes)
        ? t({
            en: "The phone sorted the packets by sequence number, and every byte is back in its place.",
            ja: "シーケンス番号の順に並べ直すと、すべてのバイトが元の位置にもどりました。",
          })
        : t({
            en: `All ${sent.length} packets arrived, in the order ${order.map((s) => s.n).join(", ")}. The picture is scrambled.`,
            ja: `${sent.length}個すべて届きましたが、順番は ${order.map((s) => s.n).join("、")} で、絵がばらばらです。`,
          });

  return (
    <div className="pk-split">
      <label className="pk-slider">
        <span>
          <T en="File size" ja="ファイルの大きさ" />
          <b className="mono">{t({ en: `${num(bytes)} bytes = ${sent.length} packets`, ja: `${num(bytes)}バイト = ${sent.length}個のパケット` })}</b>
        </span>
        <input
          type="range"
          min={3000}
          max={15000}
          step={500}
          value={bytes}
          onChange={(e) => {
            setBytes(Number(e.target.value));
            restart();
          }}
        />
      </label>

      <svg viewBox={`0 0 ${W} ${BOTTOM + H + 4}`} className="pk-split-svg" role="img" aria-label={status}>
        <defs>
          <linearGradient id={`${uid}-sky`} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#1e3a8a" />
            <stop offset="1" stopColor="#f59e0b" />
          </linearGradient>
          {sent.map((s) => (
            <clipPath key={s.n} id={`${uid}-clip-${s.n}`}>
              <rect x={sx(s.seq)} width={sw(s.length)} height={H} />
            </clipPath>
          ))}
        </defs>
        <text x={0} y={16} className="pk-row-label">
          {t({ en: "Server", ja: "サーバー" })}
        </text>
        <text x={0} y={BOTTOM - 8} className="pk-row-label">
          {t({ en: "Phone", ja: "スマホ" })}
        </text>
        <rect x={0} y={TOP} width={W} height={H} className="pk-slot" />
        <rect x={0} y={BOTTOM} width={W} height={H} className="pk-slot" />
        {sent.map((s) => {
          const at = slot.get(s.n);
          const x = at === undefined ? 0 : at - sx(s.seq);
          const y = at === undefined ? TOP : BOTTOM;
          return (
            <motion.g key={`${bytes}-${s.n}`} initial={false} animate={{ x, y }} transition={{ type: "spring", stiffness: 140, damping: 20 }}>
              <g clipPath={`url(#${uid}-clip-${s.n})`}>
                <Scene uid={uid} />
              </g>
              <rect x={sx(s.seq)} width={sw(s.length)} height={H} className="pk-cut" />
              {sw(s.length) >= 32 && (
                <>
                  <rect x={sx(s.seq) + sw(s.length) / 2 - 15} y={H - 30} width={30} height={24} rx={5} className="pk-tag" />
                  <text x={sx(s.seq) + sw(s.length) / 2} y={H - 12} textAnchor="middle" className="pk-tag-text">
                    {s.n}
                  </text>
                </>
              )}
            </motion.g>
          );
        })}
      </svg>

      <ol className="pk-chips" aria-label={t({ en: "Packets at the phone", ja: "スマホに届いたパケット" })}>
        {shown.map((s) => (
          <motion.li key={`${bytes}-${s.n}`} layout className="pk-chip" transition={{ type: "spring", stiffness: 260, damping: 26 }}>
            <b>#{s.n}</b> <span className="mono">{t({ en: "seq", ja: "番号" })} {num(s.seq)}</span>
          </motion.li>
        ))}
      </ol>

      <div className="controls">
        <button type="button" className="btn primary" disabled={sending || done} onClick={() => setSending(true)}>
          <T en="Send through the network" ja="ネットワークに送る" />
        </button>
        <button type="button" className="btn" disabled={!done || sorted} onClick={() => setSorted(true)}>
          <T en="Sort by sequence number" ja="シーケンス番号順に並べる" />
        </button>
        <button type="button" className="btn" disabled={arrived === 0} onClick={() => restart(seed + 1)}>
          <T en="Try a new mix" ja="別の順番で試す" />
        </button>
      </div>
      <p className="pk-status" aria-live="polite">
        {status}
      </p>
    </div>
  );
}
