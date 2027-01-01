import type { SubLesson } from "../../types";

export const reading: SubLesson["reading"] = [
  {
    work: "Horovod: fast and easy distributed deep learning in TensorFlow",
    by: { en: "Sergeev and Del Balso", ja: "Sergeev、Del Balso" },
    year: 2018,
    url: "https://arxiv.org/abs/1802.05799",
    why: {
      en: "The paragraph under Figure 4 tells the ring stage above in words, 2(N − 1) steps that first add and then replace, and Figure 1 shows why Uber needed it: on 128 GPUs, about half the hardware was lost to communication.",
      ja: "図4のすぐ下の段落では、上のリングのステージが言葉で説明されています。2(N − 1)回のステップのうち、前半では足し合わせ、後半では置き換えます。図1からは、Uberがこの方法を必要とした理由がわかります。128台のGPUでは、ハードウェアの約半分が通信のために無駄になっていました。",
    },
  },
  {
    work: "PyTorch Distributed: Experiences on Accelerating Data Parallel Training",
    by: { en: "Li and others", ja: "Liほか" },
    year: 2020,
    url: "https://arxiv.org/abs/2006.15704",
    why: {
      en: "Section 3.2.3 is the overlap stage above, and Figure 7 measures it for ResNet-50 on 16 GPUs: with NCCL, a step is fastest with buckets between 10 and 25 MB.",
      ja: "3.2.3節は、上の重ね合わせのステージの内容です。図7では、それを16台のGPUでResNet-50について測っていて、NCCLでは、バケットが10MBから25MBのときにステップがいちばん速くなります。",
    },
  },
];
