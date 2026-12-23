import { useState } from "react";
import { useAnimationFrame, useReducedMotion } from "motion/react";
import { T, useT, type Bi } from "../../../i18n";
import {
  accessTime,
  ARM_LENGTH,
  headAt,
  PIVOT,
  PLATTER,
  platterDegAt,
  SECTORS,
  sectorSpanDeg,
  snapshot,
  totalMs,
  TRACK_WIDTH,
  trackRadius,
  type Access,
  type Phase,
  type Request,
} from "./disk";
import { arc, fmtMs, SLOW, wedge } from "./svg";

const RPM = 7200;
const mod360 = (d: number) => ((d % 360) + 360) % 360;

type Read = { readonly req: Request; readonly access: Access; readonly startMs: number };

const PHASE_TEXT: Record<Phase, (track: number) => Bi> = {
  seek: (track) => ({ en: `Seeking. The arm swings to track ${track + 1}.`, ja: `シーク中です。アームがトラック${track + 1}へ振れています。` }),
  rotate: () => ({ en: "Waiting. The head is on the track, and the sector is still coming around.", ja: "回転待ちです。ヘッドはトラックの上にあり、セクタが回ってくるのを待っています。" }),
  transfer: () => ({ en: "Reading the 4 KB sector as it passes under the head.", ja: "ヘッドの下を通る 4 KB のセクタを読んでいます。" }),
  done: () => ({ en: "Done. Pick another sector.", ja: "読み終わりました。別のセクタを選んでみましょう。" }),
};

const PARTS = [
  { key: "seekMs", label: { en: "Seek", ja: "シーク" }, color: "var(--accent-2)" },
  { key: "rotationMs", label: { en: "Rotation", ja: "回転待ち" }, color: "var(--warn)" },
  { key: "transferMs", label: { en: "Transfer", ja: "転送" }, color: "var(--accent)" },
] as const satisfies readonly { key: keyof Access; label: Bi; color: string }[];
/** The timer bar is this many milliseconds wide, a little more than the slowest seek plus one full turn. */
const BAR_MS = 26;

export function SeekDemo() {
  const t = useT();
  const reduce = useReducedMotion();
  const [sim, setSim] = useState(0);
  const [read, setRead] = useState<Read | null>(null);
  const [headTrack, setHeadTrack] = useState(2);

  const elapsed = read ? sim - read.startMs : 0;
  const snap = read ? snapshot(read.req, read.access, elapsed) : null;
  const busy = snap !== null && snap.phase !== "done";
  const spinning = !reduce;

  useAnimationFrame((_, delta) => {
    if (spinning) setSim((s) => s + Math.min(delta, 50) / SLOW);
  });

  const platterDeg = snap ? snap.platterDeg : platterDegAt(0, RPM, sim);
  const track = snap ? snap.track : headTrack;
  const { armDeg, head } = headAt(track);

  const pick = (toTrack: number, sector: number) => {
    if (busy) return;
    const req: Request = { fromTrack: headTrack, toTrack, sector, platterDeg: platterDegAt(0, RPM, sim), rpm: RPM };
    const access = accessTime(req);
    setRead({ req, access, startMs: sim });
    setHeadTrack(toTrack);
    if (reduce) setSim((s) => s + totalMs(access));
  };

  const target = read?.req;
  const gapDeg = target && snap && snap.phase !== "done" ? mod360(target.sector * sectorSpanDeg(target.toTrack) + platterDeg - headAt(target.toTrack).headDeg) : 0;
  const spent = snap?.spent ?? { seekMs: 0, rotationMs: 0, transferMs: 0 };

  return (
    <>
      <svg viewBox="0 0 640 420" width="100%" role="group" aria-label={t({ en: "Platter seen from above, with clickable sectors", ja: "上から見たプラッタ。セクタをクリックできる" })}>
        <circle cx={PLATTER.x} cy={PLATTER.y} r={PLATTER.r} fill="#aeb8ca" stroke="#6b7489" strokeWidth={2} />
        <g transform={`rotate(${platterDeg} ${PLATTER.x} ${PLATTER.y})`}>
          {SECTORS.map((count, tr) =>
            Array.from({ length: count }, (_, k) => {
              const span = sectorSpanDeg(tr);
              const r = trackRadius(tr);
              const isTarget = target?.toTrack === tr && target.sector === k;
              const cls = isTarget ? (snap?.phase === "done" ? "mech-sector done" : "mech-sector target") : "mech-sector";
              return (
                <path
                  key={`${tr}-${k}`}
                  d={wedge(PLATTER.x, PLATTER.y, r - TRACK_WIDTH / 2 + 1, r + TRACK_WIDTH / 2 - 1, k * span + 0.8, (k + 1) * span - 0.8)}
                  className={cls}
                  data-track={tr}
                  data-sector={k}
                  fill={tr % 2 ? "#c3cbd9" : "#d2d9e4"}
                  onClick={() => pick(tr, k)}
                  aria-label={t({ en: `Track ${tr + 1}, sector ${k + 1}`, ja: `トラック${tr + 1}、セクタ${k + 1}` })}
                />
              );
            }),
          )}
          <line x1={PLATTER.x + trackRadius(0) - 12} x2={PLATTER.x + PLATTER.r - 4} y1={PLATTER.y} y2={PLATTER.y} stroke="#6b7489" strokeWidth={2} strokeDasharray="2 3" />
        </g>
        <circle cx={PLATTER.x} cy={PLATTER.y} r={58} fill="#8a94a8" stroke="#5f687c" strokeWidth={2} />
        <circle cx={PLATTER.x} cy={PLATTER.y} r={16} fill="#6b7489" />

        {target && gapDeg > 0.5 && (
          <path d={arc(PLATTER.x, PLATTER.y, trackRadius(target.toTrack), headAt(target.toTrack).headDeg, headAt(target.toTrack).headDeg + gapDeg)} fill="none" stroke="var(--warn)" strokeWidth={4} strokeDasharray="6 5" opacity={0.9} />
        )}

        <g transform={`rotate(${armDeg} ${PIVOT.x} ${PIVOT.y}) translate(${PIVOT.x} ${PIVOT.y})`} pointerEvents="none">
          <path d={`M-70 -26 L-30 -20 L-30 20 L-70 26 Z`} fill="none" stroke="#c97b3f" strokeWidth={7} strokeLinejoin="round" />
          <path d={`M0 -20 L${ARM_LENGTH - 50} -7 L${ARM_LENGTH - 50} 7 L0 20 Z`} fill="#8a94a8" stroke="#5f687c" />
          <path d={`M${ARM_LENGTH - 56} -5 L${ARM_LENGTH} -2 L${ARM_LENGTH} 2 L${ARM_LENGTH - 56} 5 Z`} fill="#dfe5ee" stroke="#8a94a8" />
          <circle r={22} fill="#aab3c4" stroke="#5f687c" strokeWidth={2} />
          <circle r={8} fill="#5f687c" />
        </g>
        <rect x={head.x - 8} y={head.y - 6} width={16} height={12} rx={2} fill="#1f2433" stroke={busy ? "var(--accent)" : "#e2b34d"} strokeWidth={2} transform={`rotate(${armDeg} ${head.x} ${head.y})`} pointerEvents="none" />
      </svg>
      <p className="mech-note">
        <T en={`7200 RPM, shown ${SLOW} times slower than real life`} ja={`7200 RPM。実際より${SLOW}倍ゆっくり動かしています。`} />
      </p>

      <div className="mech-timer" aria-live="polite">
        <div className="mech-bar" role="img" aria-label={t({ en: `Total ${fmtMs(totalMs(spent))}`, ja: `合計 ${fmtMs(totalMs(spent))}` })}>
          {PARTS.map((p) => (
            <span key={p.key} style={{ width: `${(100 * spent[p.key]) / BAR_MS}%`, background: p.color }} />
          ))}
        </div>
        <dl className="mech-readouts">
          {PARTS.map((p) => (
            <div key={p.key}>
              <dt>
                <i style={{ background: p.color }} />
                {t(p.label)}
              </dt>
              <dd>{fmtMs(spent[p.key])}</dd>
            </div>
          ))}
          <div className="mech-total">
            <dt>
              <T en="Total" ja="合計" />
            </dt>
            <dd>{fmtMs(totalMs(spent))}</dd>
          </div>
        </dl>
        <p className="mech-status">
          {snap && read ? t(PHASE_TEXT[snap.phase](read.req.toTrack)) : t({ en: "Click any sector on the platter to read it.", ja: "プラッタのどれかのセクタをクリックして、読んでみましょう。" })}
        </p>
      </div>
    </>
  );
}
