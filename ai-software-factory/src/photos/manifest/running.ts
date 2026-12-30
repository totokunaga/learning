import type { PhotoSpec } from "../types";

export const photos = [
  {
    id: "control-room",
    file: "File:Alcator C-Mod graduate students in control room.jpg",
    alt: { en: "Two people watch a row of monitors below large screens with colorful plots", ja: "色とりどりの図が映る大きな画面の下で、2人が並んだモニターを見ています" },
    caption: { en: "Two graduate students watch the systems of Alcator C-Mod, a fusion experiment at MIT, in 2008. The screens show the state of the machine, and people decide what to do about it.", ja: "2008年、MITの核融合実験装置Alcator C-Modを見守る2人の大学院生。画面には装置の状態が映り、それを見てどうするかは人が決めます。" },
  },
  {
    id: "ariane-fragment",
    file: "File:Ariane 501 Fragment.jpg",
    alt: { en: "A scorched metal block on a torn panel, with a label that reads support strut of the satellite structure", ja: "ちぎれた板の上に、焼けこげた金属のかたまりが載っています。衛星構造の支柱と書かれた札があります" },
    caption: { en: "A piece of the first Ariane 5 rocket, lost in 1996. Its guidance software was reused from Ariane 4 and failed on the new rocket's flight path. The software had never been tested on that path.", ja: "1996年に失われた、最初のアリアン5ロケットの破片。誘導ソフトウェアはアリアン4から流用したもので、新しいロケットの飛行経路では正しく動きませんでした。その経路でのテストは、一度も行われていなかったのです。" },
  },
  {
    id: "model-t-finished",
    file: "File:Model T's coming off the assembly line at the Highland Park plant LCCN2011661047.jpg",
    alt: { en: "A man in a cap sits at the steering wheel of a car that is only a frame with wheels, inside a factory", ja: "工場の中で、帽子をかぶった人が、車輪のついた骨組みだけの車に座り、ハンドルを握っています" },
    caption: { en: "A Model T comes off the line at Highland Park with no body yet. A first factory can start this small, with only the parts it needs to move.", ja: "ハイランドパーク工場のラインを出る、まだ車体のないモデルT。最初のファクトリーもこのくらい小さく、動くのに必要な部品だけで始められます。" },
  },
] as const satisfies readonly PhotoSpec[];
