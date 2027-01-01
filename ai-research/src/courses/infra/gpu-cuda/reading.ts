import type { SubLesson } from "../../types";

export const reading: SubLesson["reading"] = [
  {
    work: "CUDA Programming Guide",
    by: { en: "NVIDIA", ja: "NVIDIA" },
    year: 2026,
    url: "https://docs.nvidia.com/cuda/cuda-programming-guide/01-introduction/programming-model.html",
    why: {
      en: "Section 1.2 is this page's model of grids, blocks, and warps, and Figure 7 shows half of a warp waiting while the other half runs the body of an if.",
      ja: "1.2節には、このページで学んだグリッド、ブロック、ワープの考え方がまとまっています。図7では、1つのワープの半分がif文の中身を実行している間、残りの半分が待たされている様子が見られます。",
    },
  },
  {
    work: "Roofline: An Insightful Visual Performance Model for Floating-Point Programs and Multicore Architectures",
    by: { en: "Williams, Waterman, and Patterson", ja: "Williams、Waterman、Patterson" },
    year: 2008,
    url: "https://www2.eecs.berkeley.edu/Pubs/TechRpts/2008/EECS-2008-134.html",
    why: {
      en: "In Section 3, Figure 1b gives a chip four times the arithmetic but the same memory, and its ridge point moves from 1.0 to 4.4 FLOPs per byte. The paper calls arithmetic intensity operational intensity.",
      ja: "3節の図1bでは、演算性能が4倍でメモリは同じチップを比べていて、境目（ridge point）が1バイトあたり1.0 FLOPから4.4 FLOPへ右に動きます。この論文では、演算強度のことをoperational intensityと呼んでいます。",
    },
  },
];
