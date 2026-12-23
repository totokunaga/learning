import { useState } from "react";
import { Scene3D } from "../../../components/Scene3D";
import type { View } from "../../../components/sceneModel";
import { T, useT, type Bi } from "../../../i18n";
import { buildLayers, HOLES } from "./layersScene";

type Milestone = { layers: number; when: Bi };

const MILESTONES: readonly Milestone[] = [
  { layers: 1, when: { en: "Planar NAND, before 3D", ja: "3D以前の平面のNAND" } },
  { layers: 24, when: { en: "2013, Samsung, the first 3D NAND sold", ja: "2013年、Samsung、初めて売られた3D NAND" } },
  { layers: 64, when: { en: "2017, Samsung", ja: "2017年、Samsung" } },
  { layers: 286, when: { en: "2024, Samsung", ja: "2024年、Samsung" } },
  { layers: 321, when: { en: "2024, SK hynix, the first over 300 layers in mass production", ja: "2024年、SK hynix、量産で初めて300層をこえた" } },
];

/** Every hole in the drawing holds one cell per layer. */
const HOLE_COUNT = HOLES.cols * HOLES.rows;

const VIEW: View = { azimuth: 30, elevation: 22, orbit: { azimuth: 75, elevation: [0, 80] } };

export function Layers() {
  const t = useT();
  const [pick, setPick] = useState(1);
  const m = MILESTONES[pick]!;
  const planar = m.layers === 1;

  return (
    <>
      <div className="fc-pills" role="radiogroup" aria-label={t({ en: "Layer count", ja: "層の数" })}>
        {MILESTONES.map((s, i) => (
          <button
            key={s.layers}
            type="button"
            role="radio"
            aria-checked={i === pick}
            className={i === pick ? "fc-pill active" : "fc-pill"}
            onClick={() => setPick(i)}
          >
            {t({ en: `${s.layers} ${s.layers === 1 ? "layer" : "layers"}`, ja: `${s.layers}層` })}
          </button>
        ))}
      </div>
      <Scene3D
        build={buildLayers}
        state={{ layers: m.layers }}
        view={VIEW}
        title={{
          en: `3D model of ${m.layers} ${planar ? "layer" : "layers"} of cells on one chip, ${m.layers * HOLE_COUNT} cells in this piece`,
          ja: `1つのチップに ${m.layers} 層のセルを積み重ねた3Dモデル、この部分には ${m.layers * HOLE_COUNT} 個のセル`,
        }}
        labels={{
          holes: planar ? (
            <T en="one layer of cells, side by side" ja="横に並んだ1層のセル" />
          ) : (
            <span className="fc-3d-float">
              <T en="channel holes: one cell per layer" ja="チャネルの穴：1層ごとに1つのセル" />
            </span>
          ),
          wafer: <T en="silicon wafer" ja="シリコンウェハ" />,
          inset: <T en="zoomed in" ja="拡大" />,
          cell: <T en="one cell" ja="セル1つ" />,
        }}
      />
      <dl className="fc-stats">
        <div>
          <dt>
            <T en="layers" ja="層の数" />
          </dt>
          <dd data-testid="fc-layers">{m.layers}</dd>
        </div>
        <div>
          <dt>
            <T en="cells in this piece" ja="この部分にあるセル" />
          </dt>
          <dd>{(m.layers * HOLE_COUNT).toLocaleString("en")}</dd>
        </div>
        <div className="wide">
          <dt>
            <T en="when" ja="いつ" />
          </dt>
          <dd>{t(m.when)}</dd>
        </div>
      </dl>
    </>
  );
}
