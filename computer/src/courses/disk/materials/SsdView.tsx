import { useState } from "react";
import { T } from "../../../i18n";
import { SSD, SSD_PARTS, type SsdPart } from "./parts";
import { PartButtons, PartCard } from "./PartCard";
import { Viewer3D, type View } from "./Viewer3D";
import { buildSsd } from "./ssd3d";

const VIEW: View = { azimuth: 20, elevation: 40 };
const LABEL = { en: "A 3D M.2 SSD board", ja: "M.2 SSDの基板の3Dモデル", fr: "Une carte SSD M.2 en 3D" };

export function SsdView() {
  const [part, setPart] = useState<SsdPart | null>(null);
  return (
    <>
      <PartButtons ids={SSD_PARTS} table={SSD} selected={part} onSelect={setPart} />
      <Viewer3D build={buildSsd} ids={SSD_PARTS} table={SSD} selected={part} onSelect={setPart} label={LABEL} view={VIEW} />
      <p className="mat-note">
        <T en="Real size: 22 mm × 80 mm, about as long as a finger." ja="実物の大きさは 22 mm × 80 mm で、指1本ぶんくらいの長さです。" fr="Taille réelle : 22 mm × 80 mm, à peu près la longueur d’un doigt." />
      </p>
      <PartCard info={part && SSD[part]} />
    </>
  );
}
