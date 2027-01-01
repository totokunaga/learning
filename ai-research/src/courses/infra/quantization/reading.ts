import type { SubLesson } from "../../types";

export const reading: SubLesson["reading"] = [
  {
    work: "LLM.int8(): 8-bit Matrix Multiplication for Transformers at Scale",
    by: { en: "Dettmers, Lewis, Belkada, and Zettlemoyer", ja: "Dettmers、Lewis、Belkada、Zettlemoyer" },
    year: 2022,
    url: "https://arxiv.org/abs/2208.07339",
    why: {
      en: "Figure 3a shows the share of layers with outlier features jumping near 6.7 billion parameters, and Figure 2 draws how LLM.int8() splits one multiplication into a 16-bit part and an 8-bit part.",
      ja: "図3aでは、外れ値特徴量を持つ層の割合が、67億パラメータあたりで急に増えています。図2には、LLM.int8()が1つの行列の積を、16ビットの部分と8ビットの部分に分ける様子が描かれています。",
    },
  },
  {
    work: "GPTQ: Accurate Post-Training Quantization for Generative Pre-trained Transformers",
    by: { en: "Frantar, Ashkboos, Hoefler, and Alistarh", ja: "Frantar、Ashkboos、Hoefler、Alistarh" },
    year: 2022,
    url: "https://arxiv.org/abs/2210.17323",
    why: {
      en: "Table 3 holds this page's OPT-175B numbers. Read its 3-bit rows, where plain rounding (RTN) pushes the perplexity into the thousands and GPTQ keeps it at 8.68.",
      ja: "表3には、このページで紹介したOPT-175Bの数が載っています。3ビットの行を見てみましょう。単純な丸め（RTN）ではパープレキシティが数千にまで悪化しますが、GPTQでは8.68にとどまります。",
    },
  },
  {
    work: "Quantization and Training of Neural Networks for Efficient Integer-Arithmetic-Only Inference",
    by: { en: "Jacob and others", ja: "Jacobほか" },
    year: 2017,
    url: "https://arxiv.org/abs/1712.05877",
    why: {
      en: "Section 2.1 starts from this page's equation, r = S(q − Z), and explains why the zero point is an integer: so that 0 is stored exactly. Section 2.2 then multiplies two quantized matrices with integers and one extra multiplier.",
      ja: "2.1節は、このページと同じ式 r = S(q − Z) から始まり、ゼロ点が整数である理由を説明しています。0をぴったり表せるようにするためです。続く2.2節では、量子化した2つの行列の積を、整数の計算と1つの掛け算の係数だけで求めています。",
    },
  },
];
