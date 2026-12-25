import { useEffect, useRef, useState } from "react";
import { animate, useReducedMotion } from "motion/react";
import { BitSwitch } from "../../../components/ui";
import type { View } from "../../../components/sceneModel";
import { T, useT } from "../../../i18n";
import { partlyWritten, readTrack, writeTrack, type Bit } from "./track";
import { TrackStage } from "./TrackStage";

const SECONDS_PER_REGION = 0.5;
const VIEW: View = { azimuth: -18, elevation: 30, orbit: { azimuth: 40, elevation: [0, 70] } };

export function WriteDemo({ written, onWrite, initialDraft }: { written: readonly Bit[]; onWrite: (bits: Bit[]) => void; initialDraft: readonly Bit[] }) {
  const t = useT();
  const reduce = useReducedMotion();
  const [draft, setDraft] = useState<Bit[]>([...initialDraft]);
  const [headX, setHeadX] = useState<number | null>(null);
  const run = useRef<{ stop: () => void } | null>(null);
  useEffect(() => () => run.current?.stop(), []);

  const before = writeTrack(written);
  const after = writeTrack(draft);
  const shown = headX === null ? before : partlyWritten(before, after, headX);
  const shownBits = readTrack(shown).bits;
  const same = draft.every((b, i) => b === written[i]);

  const write = () => {
    if (reduce) return onWrite(draft);
    run.current = animate(0, after.length, {
      duration: after.length * SECONDS_PER_REGION,
      ease: "linear",
      onUpdate: setHeadX,
      onComplete: () => {
        onWrite(draft);
        setHeadX(null);
      },
    });
  };
  const toggle = (i: number) => setDraft((d) => d.map((b, k) => (k === i ? ((1 - b) as Bit) : b)));
  const field = headX === null ? undefined : after[Math.min(after.length - 1, Math.floor(headX))];
  const status =
    headX !== null
      ? { en: "Writing. The head magnetizes each region in the direction of the current in its coil.", ja: "書き込み中です。ヘッドは、コイルに流れる電流の向きに合わせて、それぞれの領域を磁化します。", fr: "Écriture. La tête aimante chaque zone dans le sens du courant qui traverse sa bobine." }
      : same
        ? { en: "The track holds these bits. Each 1 is a flip in direction, and each 0 is no flip.", ja: "トラックにはこのビットが記録されています。1は向きの反転、0は反転なしです。", fr: "La piste contient ces bits. Chaque 1 est une inversion de sens, et chaque 0 une absence d’inversion." }
        : { en: "Your bits differ from the track. Press Write to record them.", ja: "選んだビットはトラックとちがいます。「書き込む」を押して記録しましょう。", fr: "Vos bits diffèrent de ceux de la piste. Appuyez sur Écrire pour les enregistrer." };

  return (
    <>
      <TrackStage
        state={{ regions: shown, headX: headX ?? 0, head: "write", field }}
        view={VIEW}
        bits={shownBits}
        title={{ en: `3D view of one track holding bits ${shownBits.join("")}, with the write head`, ja: `ビット ${shownBits.join("")} を記録したトラックと書き込みヘッドの3D図`, fr: `Vue 3D d’une piste qui contient les bits ${shownBits.join("")}, avec la tête d’écriture` }}
      />
      <div className="controls mag-controls">
        <div className="mag-bits" role="group" aria-label={t({ en: "Bits to write", ja: "書き込むビット", fr: "Bits à écrire" })}>
          {draft.map((b, i) => (
            <BitSwitch key={i} value={b === 1} onToggle={headX === null ? () => toggle(i) : undefined} label={`${i + 1}`} />
          ))}
        </div>
        <button type="button" className="btn primary" onClick={write} disabled={headX !== null || same}>
          <T en="Write" ja="書き込む" fr="Écrire" />
        </button>
      </div>
      <p className="mag-status" aria-live="polite">
        {t(status)}
      </p>
    </>
  );
}
