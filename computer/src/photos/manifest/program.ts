import type { PhotoSpec } from "../types";

export const photos = [
  {
    id: "dinner-plate-stack",
    file: "File:Stack of dinner plates.jpg",
    alt: { en: "A stack of plates on a shelf", ja: "棚の上に積み重ねた皿", fr: "Une pile d’assiettes sur une étagère" },
    caption: {
      en: "You put a plate on the top and take a plate off the top. The last plate in is the first one out.",
      ja: "皿はいちばん上に置き、いちばん上から取ります。最後に置いた皿が、最初に取り出されます。",
      fr: "On pose une assiette sur le dessus et on prend une assiette sur le dessus. La dernière assiette posée est la première retirée.",
    },
  },
  {
    id: "sushi-plate-stack",
    file: "File:A stack of empty sushi plates at a conveyor belt sushi restaurant in Taiwan.jpg",
    alt: { en: "A tall stack of empty sushi plates at a conveyor belt sushi restaurant", ja: "回転寿司の店で高く積まれた空の皿", fr: "Une haute pile d’assiettes vides dans un restaurant de sushis à tapis roulant" },
    caption: {
      en: "Empty plates at a conveyor belt sushi restaurant. Each plate you finish goes on the top of the pile.",
      ja: "回転寿司の空の皿です。食べ終わった皿は、山のいちばん上に重ねていきます。",
      fr: "Des assiettes vides dans un restaurant de sushis à tapis roulant. Chaque assiette terminée va sur le dessus de la pile.",
    },
  },
] as const satisfies readonly PhotoSpec[];
