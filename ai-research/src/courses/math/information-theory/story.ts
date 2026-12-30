import type { Bi } from "../../../i18n";

/** The training text. It has only small letters, spaces, and periods, so the alphabet stays small. */
export const STORY: Bi = {
  en: "the cat sat on the mat. the dog sat on the rug. the cat saw the dog and the dog saw the cat. then the rain came and the wind came. the cat ran to the house and the dog ran to the barn. the house was warm and the barn was cold. the dog came to the house and sat at the door. the cat heard the dog and went to the door. the dog was wet and the dog was cold. the cat and the dog sat on the mat by the fire. the fire was warm and the mat was soft. the rain went on and the wind went on. the cat and the dog slept on the mat. in the morning the sun was out and the wind was gone.",
  ja: "ねこはまどのそばにいました。いぬはにわにいました。ねこはいぬをみて、いぬはねこをみました。やがてあめがふりました。かぜもふきました。ねこはいえのなかにいました。いぬはこやのなかにいました。いえのなかはあたたかくて、こやのなかはさむかったのです。いぬはいえのまえにきました。ねこはいぬのこえをききました。いぬはぬれていて、とてもさむそうでした。ねことくらすおばあさんは、いぬをいえのなかにいれました。いぬはこのいえのいぬになりました。ねこといぬは、ひのそばでねむりました。あめはふっていました。かぜもふいていました。あさになると、あめはやんでいました。いぬはにわにでました。ねこもにわにでました。いえのそばに、おおきなきがありました。いぬはきのそばでやすみました。ねこはきのうえでやすみました。よるになると、いぬはいえにもどりました。ねこもいえにもどりました。ふたりは、またひのそばでねむりました。",
};

export type SampleId = "similar" | "scrambled";
/** Two texts the model has not seen: a new sentence in the same style, and the same letters in a random order. */
export const SAMPLES: Readonly<Record<SampleId, Bi>> = {
  similar: { en: "the dog sat by the warm fire.", ja: "いぬはいえのそばでねむりました。" },
  scrambled: { en: "rtah.fg w e tsbihom t dyae re", ja: "ばまねえ。むいりでのたぬそしはい" },
};
