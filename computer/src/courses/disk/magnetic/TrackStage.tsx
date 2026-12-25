import type { ReactNode } from "react";
import { Scene3D } from "../../../components/Scene3D";
import type { View } from "../../../components/sceneModel";
import { T, type Bi } from "../../../i18n";
import type { Bit } from "./track";
import { buildTrack, type TrackLabel, type TrackState } from "./trackScene";

/** Width over height, low enough that the track fills the canvas from side to side. */
const ASPECT = 2.3;

/** The 3D track with its head, and a key to its colors. `bits` labels the regions with the bits they hold. */
export function TrackStage({ state, view, title, bits }: { state: TrackState; view: View; title: Bi; bits?: readonly Bit[] }) {
  const labels: Partial<Record<TrackLabel, ReactNode>> = {
    head: state.head === "write" ? <T en="write head" ja="書き込みヘッド" fr="tête d’écriture" /> : <T en="read head" ja="読み出しヘッド" fr="tête de lecture" />,
    start: <T en="start" ja="開始" fr="début" />,
  };
  bits?.forEach((b, i) => {
    labels[`bit${i}` as TrackLabel] = <span className={b ? "mag-bit one" : "mag-bit"}>{b}</span>;
  });
  return (
    <>
      <Scene3D build={buildTrack} state={state} view={view} title={title} labels={labels} aspect={ASPECT} />
      <p className="mag-key">
        <span>
          <i className="north" /> <T en="north pole (N)" ja="N極" fr="pôle nord (N)" />
        </span>
        <span>
          <i className="south" /> <T en="south pole (S)" ja="S極" fr="pôle sud (S)" />
        </span>
        <span>
          <i className="platter" /> <T en="platter: aluminum or glass" ja="プラッタ：アルミニウムかガラス" fr="plateau : aluminium ou verre" />
        </span>
        <span>
          <T en="Each arrow points from S to N." ja="矢印は、S極からN極の向きです。" fr="Chaque flèche va de S vers N." />
        </span>
      </p>
    </>
  );
}
