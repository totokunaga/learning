import type { Bi } from "../../../i18n";

/**
 * The layers of a chip, bottom to top, with the shapes the cross-section draws. Lengths are in drawing units:
 * the cut is 640 wide, and y grows downward from the top of the insulation, as in an SVG.
 */
export type Level = { readonly y: number; readonly h: number; readonly w: number; readonly pitch: number; readonly start: number };
type Text = { readonly name: Bi; readonly material: Bi; readonly why: Bi };
type Shape =
  | { readonly kind: "transistors" }
  | { readonly kind: "contacts" }
  | { readonly kind: "insulation" }
  | { readonly kind: "wires"; readonly levels: readonly Level[] };
export type LayerId = "transistors" | "contacts" | "bottom" | "middle" | "top" | "insulation";
export type Layer = Text & Shape & { readonly id: LayerId };

export const LAYERS: readonly Layer[] = [
  {
    id: "transistors",
    kind: "transistors",
    name: { en: "Transistors", ja: "トランジスタ", fr: "Transistors" },
    material: {
      en: "Doped silicon. Each gate sits on a thin insulating layer.",
      ja: "ドーピングしたシリコンです。それぞれのゲートは、薄い絶縁膜の上にのっています。",
      fr: "Silicium dopé. Chaque grille repose sur une fine couche isolante.",
    },
    why: {
      en: "These are the switches. Every logic gate, adder, and register later in this course is built from them. Lesson 2 shows how one switches.",
      ja: "これがスイッチです。このコースのあとで出てくる論理ゲート、加算器、レジスタは、すべてこれで作られています。スイッチの切り替わり方はレッスン2で学びます。",
      fr: "Ce sont les interrupteurs. Chaque porte logique, chaque additionneur et chaque registre de la suite du cours en est fait. La leçon 2 montre comment l’un d’eux commute.",
    },
  },
  {
    id: "contacts",
    kind: "contacts",
    name: { en: "Contacts", ja: "コンタクト", fr: "Contacts" },
    material: { en: "Tungsten", ja: "タングステン", fr: "Tungstène" },
    why: {
      en: "These short vertical plugs connect each transistor to the first layer of wires. Tungsten fills narrow holes without leaving gaps, and it keeps copper away from the silicon. Copper atoms that reach the silicon would ruin the transistors.",
      ja: "トランジスタと1層目の配線をつなぐ、短い縦の柱です。タングステンは、細い穴をすき間なく埋められます。また、銅をシリコンから遠ざけておけます。銅の原子がシリコンに入りこむと、トランジスタがだめになってしまうからです。",
      fr: "Ces courts plots verticaux relient chaque transistor à la première couche de fils. Le tungstène remplit les trous étroits sans laisser de vide, et il tient le cuivre à l’écart du silicium. Des atomes de cuivre qui atteindraient le silicium ruineraient les transistors.",
    },
  },
  {
    id: "bottom",
    kind: "wires",
    name: { en: "Thin bottom wires", ja: "下の層の細い配線", fr: "Fils fins du bas" },
    material: {
      en: "Copper, wrapped in a thin barrier that keeps copper atoms from leaving the wire",
      ja: "銅です。銅の原子が配線の外へ出ていかないように、薄いバリア膜で包まれています。",
      fr: "Cuivre, entouré d’une fine couche barrière qui empêche les atomes de cuivre de quitter le fil",
    },
    why: {
      en: "These connect neighboring transistors into logic gates. They are the narrowest wires on the chip. On the newest chips they are less than 20 nanometers wide.",
      ja: "隣り合うトランジスタをつないで、論理ゲートを作ります。チップの中でいちばん細い配線で、最新のチップでは幅が20ナノメートルもありません。",
      fr: "Ils relient des transistors voisins en portes logiques. Ce sont les fils les plus étroits de la puce. Sur les puces les plus récentes, ils font moins de 20 nanomètres de large.",
    },
    levels: [
      { y: 282, h: 14, w: 20, pitch: 38, start: 40 },
      { y: 254, h: 14, w: 20, pitch: 38, start: 40 },
      { y: 226, h: 14, w: 20, pitch: 38, start: 40 },
    ],
  },
  {
    id: "middle",
    kind: "wires",
    name: { en: "Middle wires", ja: "中間の層の配線", fr: "Fils du milieu" },
    material: { en: "Copper", ja: "銅", fr: "Cuivre" },
    why: {
      en: "These wider wires connect circuits in one region of the chip, such as an adder to a register. Small copper posts called vias link each layer to the next.",
      ja: "チップの同じ区域にある回路どうし、たとえば加算器とレジスタをつなぐ、もう少し太い配線です。ビアと呼ばれる小さな銅の柱が、上下の層をつないでいます。",
      fr: "Ces fils plus larges relient les circuits d’une même région de la puce, par exemple un additionneur à un registre. De petits piliers de cuivre appelés vias relient chaque couche à la suivante.",
    },
    levels: [
      { y: 178, h: 26, w: 30, pitch: 76, start: 78 },
      { y: 136, h: 26, w: 30, pitch: 76, start: 78 },
    ],
  },
  {
    id: "top",
    kind: "wires",
    name: { en: "Thick top wires", ja: "上の層の太い配線", fr: "Fils épais du haut" },
    material: {
      en: "Copper, much wider and thicker than the bottom wires",
      ja: "銅です。下の層の配線よりずっと太く、厚くなっています。",
      fr: "Cuivre, bien plus large et plus épais que les fils du bas",
    },
    why: {
      en: "These long wires carry power, the clock signal, and data across the whole chip. A thicker wire has less resistance, so a signal can travel far without slowing down much.",
      ja: "電力、クロック信号、データを、チップ全体に運ぶ長い配線です。太い配線ほど抵抗が小さいので、信号は遠くまで、あまり遅くならずに届きます。",
      fr: "Ces longs fils transportent l’alimentation, le signal d’horloge et les données à travers toute la puce. Un fil plus épais a moins de résistance : un signal peut aller loin sans trop ralentir.",
    },
    levels: [
      { y: 76, h: 40, w: 56, pitch: 152, start: 78 },
      { y: 22, h: 42, w: 100, pitch: 190, start: 116 },
    ],
  },
  {
    id: "insulation",
    kind: "insulation",
    name: { en: "Insulation", ja: "絶縁膜", fr: "Isolant" },
    material: {
      en: "Silicon dioxide (SiO₂) and newer low-k materials",
      ja: "二酸化ケイ素（SiO₂）と、新しいlow-k材料",
      fr: "Dioxyde de silicium (SiO₂) et nouveaux matériaux low-k",
    },
    why: {
      en: "It fills every gap around the wires and between the transistors, so each signal stays on its own wire. It also holds the wires in place. Low-k materials let a wire disturb its neighbor less, so signals switch faster.",
      ja: "配線のまわりやトランジスタの間のすき間を、すべて埋めています。そのおかげで、信号はそれぞれ自分の配線だけを通ります。配線を支えて動かないようにする役目もあります。low-k材料を使うと、配線が隣の配線に与える影響が小さくなり、信号が速く切り替わります。",
      fr: "Il remplit chaque espace autour des fils et entre les transistors, pour que chaque signal reste sur son propre fil. Il maintient aussi les fils en place. Les matériaux low-k permettent à un fil de moins perturber son voisin : les signaux basculent plus vite.",
    },
  },
];

export type Metal = "copper" | "aluminum";
export const METALS: Record<Metal, { name: Bi; resistivity: number; color: string }> = {
  copper: { name: { en: "Copper", ja: "銅", fr: "Cuivre" }, resistivity: 1.7, color: "#d08b4f" },
  aluminum: { name: { en: "Aluminum", ja: "アルミニウム", fr: "Aluminium" }, resistivity: 2.7, color: "#c3c9d2" },
};
export const COPPER_CROSS_SECONDS = 1.4;
export const PAUSE_SECONDS = 0.9;
export const crossSeconds = (metal: Metal) => (COPPER_CROSS_SECONDS * METALS[metal].resistivity) / METALS.copper.resistivity;

export const LEFT = 16;
export const RIGHT = 624;
export const SILICON_TOP = 334;

export const wireXs = (lv: Level) =>
  Array.from({ length: Math.floor((RIGHT - lv.start) / lv.pitch) + 1 }, (_, k) => lv.start + k * lv.pitch).filter(
    (x) => x + lv.w / 2 <= RIGHT - 4,
  );

export const ALL_LEVELS = LAYERS.flatMap((layer) => (layer.kind === "wires" ? layer.levels : []));

export type Via = { x: number; y: number; w: number; h: number };
function viasBelow(upper: Level, j: number): readonly Via[] {
  const lower = ALL_LEVELS[j - 1];
  if (!lower) return [];
  return wireXs(upper).flatMap((xu, k) => {
    if ((k + j) % 3 !== 0) return [];
    return wireXs(lower).flatMap((xl) => {
      const from = Math.max(xu - upper.w / 2, xl - lower.w / 2);
      const to = Math.min(xu + upper.w / 2, xl + lower.w / 2);
      if (to - from < 12) return [];
      const w = Math.min(upper.w, lower.w) * 0.45;
      return [{ x: (from + to) / 2 - w / 2, y: upper.y + upper.h, w, h: lower.y - upper.y - upper.h }];
    });
  });
}
export const VIAS = new Map(ALL_LEVELS.map((lv, j) => [lv, viasBelow(lv, j)]));

export const CONTACT_XS = wireXs(ALL_LEVELS[0]!);
export const TRANSISTORS = Array.from({ length: CONTACT_XS.length / 2 }, (_, i) => ({ source: CONTACT_XS[2 * i]!, drain: CONTACT_XS[2 * i + 1]! }));
export const TRENCHES = TRANSISTORS.slice(1).map((tr, i) => (TRANSISTORS[i]!.drain + tr.source) / 2);

export const SHORT = { a: 268, b: 306 } as const;
export const SHORT_SHIFT = (SHORT.b - SHORT.a - ALL_LEVELS[0]!.w) / 2;

export const INSULATION = LAYERS.findIndex((layer) => layer.kind === "insulation");
