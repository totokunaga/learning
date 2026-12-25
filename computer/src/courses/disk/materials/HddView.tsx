import { useState } from "react";
import { HDD, HDD_PARTS, type HddPart } from "./parts";
import { PartButtons, PartCard } from "./PartCard";
import { Viewer3D, type View } from "./Viewer3D";
import { buildHdd } from "./hdd3d";

const VIEW: View = { azimuth: 25, elevation: 48 };
const LABEL = { en: "A 3D hard disk drive with its lid off", ja: "ふたを外したハードディスクドライブの3Dモデル", fr: "Un disque dur en 3D, sans son couvercle" };

export function HddView() {
  const [part, setPart] = useState<HddPart | null>(null);
  return (
    <>
      <PartButtons ids={HDD_PARTS} table={HDD} selected={part} onSelect={setPart} />
      <Viewer3D build={buildHdd} ids={HDD_PARTS} table={HDD} selected={part} onSelect={setPart} label={LABEL} view={VIEW} />
      <PartCard info={part && HDD[part]} />
    </>
  );
}
