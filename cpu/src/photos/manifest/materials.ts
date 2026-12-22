import type { PhotoSpec } from "../types";

export const photos = [
  {
    id: "silicon-wafer",
    file: "File:Silicon wafer.jpg",
    alt: "A round, mirror-polished silicon wafer",
    caption: "A polished silicon wafer. Hundreds of chips are built on one wafer at the same time.",
  },
] as const satisfies readonly PhotoSpec[];
