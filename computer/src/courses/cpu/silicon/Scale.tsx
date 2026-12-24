import { useEffect, useRef, useState } from "react";
import { animate } from "motion/react";
import { Scene3D } from "../../../components/Scene3D";
import type { View } from "../../../components/sceneModel";
import { pick, T, useT, type Bi } from "../../../i18n";
import { MAX_VIEW_NM, THINGS, formatNm, niceLength, viewNm, type ThingId } from "./sizes";
import { buildScale } from "./scaleScene";

const NAMES: Record<ThingId, Bi> = {
  hair: { en: "Human hair", ja: "髪の毛", fr: "Cheveu humain" },
  cell: { en: "Red blood cell", ja: "赤血球", fr: "Globule rouge" },
  bacterium: { en: "Bacterium", ja: "細菌", fr: "Bactérie" },
  virus: { en: "Virus", ja: "ウイルス", fr: "Virus" },
  fin: { en: "Smallest transistor part", ja: "トランジスタの最小部分", fr: "Plus petite partie d’un transistor" },
  atom: { en: "Silicon atom", ja: "シリコン原子", fr: "Atome de silicium" },
};

const VIEW: View = { azimuth: 0, elevation: 6, orbit: { azimuth: 35, elevation: [-15, 35] }, zoom: false };

export function ScaleZoom() {
  const t = useT();
  const [z, setZ] = useState(0);
  const flight = useRef<{ stop: () => void } | null>(null);
  useEffect(() => () => flight.current?.stop(), []);

  const fly = (to: number) => {
    flight.current?.stop();
    flight.current = animate(z, to, { duration: to > z ? 8 : 2.5, ease: "easeInOut", onUpdate: setZ });
  };
  const drag = (value: number) => {
    flight.current?.stop();
    setZ(value);
  };

  const view = viewNm(z);
  const zoom = Math.round(MAX_VIEW_NM / view).toLocaleString("en-US");

  return (
    <>
      <div className="si-zoom-readout">
        <span>{t({ en: `View is ${formatNm(view)} wide`, ja: `表示の幅 ${formatNm(view)}`, fr: `Largeur de la vue : ${formatNm(view).replace(".", ",")}` })}</span>
        <strong>
          <T en="zoom" ja="拡大" fr="zoom" /> ×{zoom}
        </strong>
      </div>
      <Scene3D
        build={buildScale}
        state={{ z }}
        view={VIEW}
        title={{
          en: `3D size comparison, view ${formatNm(view)} wide, zoom ×${zoom}`,
          ja: `3Dの大きさくらべ、表示の幅 ${formatNm(view)}、拡大 ×${zoom}`,
          fr: `Comparaison de tailles en 3D, vue de ${formatNm(view).replace(".", ",")} de large, zoom ×${zoom}`,
        }}
        labels={{
          ...Object.fromEntries(
            THINGS.map((thing) => [
              thing.id,
              <span className="si-zoom-name">
                <i style={{ background: thing.color }} />
                {t({ en: `${NAMES[thing.id].en}, ${formatNm(thing.sizeNm)}`, ja: `${NAMES[thing.id].ja} ${formatNm(thing.sizeNm)}`, fr: `${pick(NAMES[thing.id], "fr")}, ${formatNm(thing.sizeNm).replace(".", ",")}` })}
              </span>,
            ]),
          ),
          bar: formatNm(niceLength(view / 4)),
        }}
      />
      <div className="controls">
        <label className="si-slider">
          <T en="Zoom" ja="ズーム" fr="Zoom" />
          <input type="range" min={0} max={1} step={0.001} value={z} onChange={(e) => drag(Number(e.target.value))} />
        </label>
        <button type="button" className="btn primary" onClick={() => fly(z < 0.99 ? 1 : 0)}>
          {z < 0.99 ? <T en="Dive in ↓" ja="もぐってみる ↓" fr="Plonger ↓" /> : <T en="Zoom back out ↑" ja="元に戻す ↑" fr="Revenir en arrière ↑" />}
        </button>
      </div>
    </>
  );
}
