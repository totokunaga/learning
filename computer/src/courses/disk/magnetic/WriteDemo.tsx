import { useEffect, useRef, useState } from "react";
import { animate, useReducedMotion } from "motion/react";
import { BitSwitch } from "../../../components/ui";
import { T, useT } from "../../../i18n";
import { partlyWritten, readTrack, writeTrack, type Bit } from "./track";
import { Head, TrackStrip, xOf } from "./TrackSvg";

const SECONDS_PER_REGION = 0.5;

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
      ? { en: "Writing. The head magnetizes each region in the direction of the current in its coil.", ja: "書き込み中です。ヘッドは、コイルに流れる電流の向きに合わせて、それぞれの領域を磁化します。" }
      : same
        ? { en: "The track holds these bits. Each 1 is a flip in direction, and each 0 is no flip.", ja: "トラックにはこのビットが記録されています。1は向きの反転、0は反転なしです。" }
        : { en: "Your bits differ from the track. Press Write to record them.", ja: "選んだビットはトラックとちがいます。「書き込む」を押して記録しましょう。" };

  return (
    <>
      <svg viewBox="0 0 640 236" width="100%" role="img" aria-label={t({ en: `Track holding bits ${shownBits.join("")}`, ja: `ビット ${shownBits.join("")} を記録したトラック` })}>
        {shownBits.map((b, i) => (
          <text key={i} x={xOf(i + 1.5)} y={24} textAnchor="middle" fontSize={18} fontWeight={800} fill={b ? "var(--warn)" : "var(--muted)"} className="mono">
            {b}
          </text>
        ))}
        <TrackStrip regions={shown} />
        <Head x={headX ?? 0} kind="write" field={field} />
      </svg>
      <div className="controls mag-controls">
        <div className="mag-bits" role="group" aria-label={t({ en: "Bits to write", ja: "書き込むビット" })}>
          {draft.map((b, i) => (
            <BitSwitch key={i} value={b === 1} onToggle={headX === null ? () => toggle(i) : undefined} label={`${i + 1}`} />
          ))}
        </div>
        <button type="button" className="btn primary" onClick={write} disabled={headX !== null || same}>
          <T en="Write" ja="書き込む" />
        </button>
      </div>
      <p className="mag-status" aria-live="polite">
        {t(status)}
      </p>
    </>
  );
}
