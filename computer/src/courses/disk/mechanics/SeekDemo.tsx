import { useState } from "react";
import { useAnimationFrame } from "motion/react";
import { Scene3D, useStill } from "../../../components/Scene3D";
import type { View } from "../../../components/sceneModel";
import { T, useT, type Bi } from "../../../i18n";
import { accessTime, headAt, platterDegAt, SECTORS, sectorSpanDeg, snapshot, totalMs, TRACKS, type Access, type Phase, type Request } from "./disk";
import { buildSeek, sectorOf } from "./seekScene";
import { fmtMs, SLOW } from "./time";

const RPM = 7200;
const mod360 = (d: number) => ((d % 360) + 360) % 360;

type Read = { readonly req: Request; readonly access: Access; readonly startMs: number };

/** The number a student sees for a track. Track 0 is the outermost, as in the lesson on block addresses. */
const trackNo = (track: number) => TRACKS - 1 - track;
/** Track indexes from the outer edge inward, the order the track picker lists them. */
const OUTER_FIRST = Array.from({ length: TRACKS }, (_, i) => TRACKS - 1 - i);

const PHASE_TEXT: Record<Phase, (track: number) => Bi> = {
  seek: (track) => ({ en: `Seeking. The arm swings to track ${trackNo(track)}.`, ja: `シーク中です。アームがトラック${trackNo(track)}へ振れています。`, fr: `Recherche. Le bras pivote jusqu’à la piste ${trackNo(track)}.` }),
  rotate: () => ({ en: "Waiting. The head is on the track, and the sector is still coming around.", ja: "回転待ちです。ヘッドはトラックの上にあり、セクタが回ってくるのを待っています。", fr: "Attente. La tête est sur la piste, et le secteur n’est pas encore arrivé." }),
  transfer: () => ({ en: "Reading the 4 KB sector as it passes under the head.", ja: "ヘッドの下を通る 4 KB のセクタを読んでいます。", fr: "Lecture du secteur de 4 KB pendant qu’il passe sous la tête." }),
  done: () => ({ en: "Done. Pick another sector.", ja: "読み終わりました。別のセクタを選んでみましょう。", fr: "Terminé. Choisissez un autre secteur." }),
};

const PARTS = [
  { key: "seekMs", label: { en: "Seek", ja: "シーク", fr: "Recherche" }, color: "var(--accent-2)" },
  { key: "rotationMs", label: { en: "Rotation", ja: "回転待ち", fr: "Rotation" }, color: "var(--warn)" },
  { key: "transferMs", label: { en: "Transfer", ja: "転送", fr: "Transfert" }, color: "var(--accent)" },
] as const satisfies readonly { key: keyof Access; label: Bi; color: string }[];
/** The timer bar is this many milliseconds wide, a little more than the slowest seek plus one full turn. */
const BAR_MS = 26;
/** Width over height. The platter and the arm beside it fill about this shape seen from the camera. */
const ASPECT = 3 / 2;
const VIEW: View = { azimuth: 0, elevation: 62, orbit: { azimuth: 40, elevation: [25, 88] } };

export function SeekDemo() {
  const t = useT();
  const reduce = useStill();
  const [sim, setSim] = useState(0);
  const [read, setRead] = useState<Read | null>(null);
  const [headTrack, setHeadTrack] = useState(2);
  const [choice, setChoice] = useState({ track: 4, sector: 0 });

  const elapsed = read ? sim - read.startMs : 0;
  const snap = read ? snapshot(read.req, read.access, elapsed) : null;
  const busy = snap !== null && snap.phase !== "done";
  const spinning = !reduce;

  useAnimationFrame((_, delta) => {
    if (spinning) setSim((s) => s + Math.min(delta, 50) / SLOW);
  });

  const platterDeg = snap ? snap.platterDeg : platterDegAt(0, RPM, sim);
  const track = snap ? snap.track : headTrack;

  const pick = (toTrack: number, sector: number) => {
    if (busy) return;
    const req: Request = { fromTrack: headTrack, toTrack, sector, platterDeg: platterDegAt(0, RPM, sim), rpm: RPM };
    const access = accessTime(req);
    setRead({ req, access, startMs: sim });
    setHeadTrack(toTrack);
    setChoice({ track: toTrack, sector });
    if (reduce) setSim((s) => s + totalMs(access));
  };

  const target = read?.req;
  const gapDeg = target && snap && snap.phase !== "done" ? mod360(target.sector * sectorSpanDeg(target.toTrack) + platterDeg - headAt(target.toTrack).headDeg) : 0;
  const spent = snap?.spent ?? { seekMs: 0, rotationMs: 0, transferMs: 0 };

  return (
    <>
      <Scene3D
        build={buildSeek}
        state={{ platterDeg, track, target: target ? { track: target.toTrack, sector: target.sector, done: snap?.phase === "done" } : null, gapDeg, busy }}
        view={VIEW}
        aspect={ASPECT}
        title={{ en: "3D view of a platter from above, with the arm and its head. Click a sector to read it.", ja: "上から見たプラッタとアーム、ヘッドの3D図。セクタをクリックすると読めます。", fr: "Vue 3D d’un plateau vu de dessus, avec le bras et sa tête. Cliquez sur un secteur pour le lire." }}
        labels={{
          head: <T en="head" ja="ヘッド" fr="tête" />,
          arm: <T en="arm" ja="アーム" fr="bras" />,
          coil: <T en="voice coil" ja="ボイスコイル" fr="bobine mobile" />,
        }}
        onPick={(id) => {
          if (!id) return;
          const { track: tr, sector } = sectorOf(id);
          pick(tr, sector);
        }}
      />
      <div className="controls mech-pick">
        <label className="mech-select">
          <T en="Track" ja="トラック" fr="Piste" />
          <select value={choice.track} onChange={(e) => setChoice((c) => ({ track: Number(e.target.value), sector: Math.min(c.sector, SECTORS[Number(e.target.value)]! - 1) }))}>
            {OUTER_FIRST.map((tr) => (
              <option key={tr} value={tr}>
                {tr === TRACKS - 1 ? t({ en: "0, outermost", ja: "0（いちばん外側）", fr: "0, la plus extérieure" }) : tr === 0 ? t({ en: `${trackNo(tr)}, innermost`, ja: `${trackNo(tr)}（いちばん内側）`, fr: `${trackNo(tr)}, la plus intérieure` }) : trackNo(tr)}
              </option>
            ))}
          </select>
        </label>
        <label className="mech-select">
          <T en="Sector" ja="セクタ" fr="Secteur" />
          <select value={choice.sector} onChange={(e) => setChoice((c) => ({ ...c, sector: Number(e.target.value) }))}>
            {Array.from({ length: SECTORS[choice.track]! }, (_, k) => (
              <option key={k} value={k}>
                {k}
              </option>
            ))}
          </select>
        </label>
        <button type="button" className="btn" onClick={() => pick(choice.track, choice.sector)} disabled={busy}>
          <T en="Read this sector" ja="このセクタを読む" fr="Lire ce secteur" />
        </button>
      </div>
      <p className="mech-note">
        <T en={`7200 RPM, shown ${SLOW} times slower than real life`} ja={`7200 RPM。実際より${SLOW}倍ゆっくり動かしています。`} fr={`7200 RPM, montré ${SLOW} fois plus lentement qu’en vrai`} />
      </p>

      <div className="mech-timer" aria-live="polite">
        <div className="mech-bar" role="img" aria-label={t({ en: `Total ${fmtMs(totalMs(spent))}`, ja: `合計 ${fmtMs(totalMs(spent))}`, fr: `Total : ${fmtMs(totalMs(spent)).replace(".", ",")}` })}>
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
              <T en="Total" ja="合計" fr="Total" />
            </dt>
            <dd>{fmtMs(totalMs(spent))}</dd>
          </div>
        </dl>
        <p className="mech-status">
          {snap && read ? t(PHASE_TEXT[snap.phase](read.req.toTrack)) : t({ en: "Click any sector on the platter to read it.", ja: "プラッタのどれかのセクタをクリックして、読んでみましょう。", fr: "Cliquez sur n’importe quel secteur du plateau pour le lire." })}
        </p>
      </div>
    </>
  );
}
