import type { Bi } from "../../i18n";

export type Arch = "round" | "pointed";

/** One church wall as the student sets it up. `glass` is the share of the upper wall that is window, from 0 to 1. */
export type Design = { readonly glass: number; readonly arch: Arch; readonly flying: boolean };

export const GLASS_MIN = 0.1;
export const GLASS_MAX = 0.85;

/**
 * A toy model, not engineering. The vault pushes the top of each wall outward.
 * A pointed arch sends more of its weight down and pushes out less than a round one.
 */
const PUSH: Record<Arch, number> = { round: 1, pointed: 0.7 };
/** How much a solid wall resists by its own weight. Each window removes stone, and with it some of that weight. */
const WALL = 1.25;
/** A flying buttress carries part of the push across to a heavy pier outside the church. */
const FLYING = 0.6;

export const push = (arch: Arch) => PUSH[arch];

export const resistance = (d: Design) => WALL * (1 - d.glass) + (d.flying ? FLYING : 0);

/** Positive when the wall holds, negative when the push wins. */
export const margin = (d: Design) => resistance(d) - push(d.arch);

export const stands = (d: Design) => margin(d) >= 0;

/** How far the walls tip outward, in degrees, for the drawing. Zero while the wall holds. */
export const lean = (d: Design) => (stands(d) ? 0 : Math.min(14, 4 + -margin(d) * 30));

/** The most glass a wall can have and still stand, rounded down to the slider's 5% steps. */
export function maxGlass(arch: Arch, flying: boolean): number {
  let best = GLASS_MIN;
  for (let g = GLASS_MIN; g <= GLASS_MAX + 1e-9; g += 0.05) if (stands({ glass: g, arch, flying })) best = g;
  return Math.round(best * 100) / 100;
}

export type PartId = "vault" | "arch" | "glass" | "flying" | "pinnacle" | "aisle";

export const PARTS: Record<PartId, { readonly name: Bi; readonly text: Bi }> = {
  vault: {
    name: { en: "Rib vault", ja: "リブ・ヴォールト" },
    text: {
      en: "A stone ceiling built on crossing ribs. Builders put up the ribs first, then filled the gaps between them with thin stone. The ribs gather the ceiling's weight into a few points on the piers.",
      ja: "交差するリブ（肋骨のような細い石の骨組み）の上に作る石の天井です。まずリブを組み、そのあいだを薄い石でうめました。リブは天井の重さを、柱の上の数か所に集めます。",
    },
  },
  arch: {
    name: { en: "Pointed arch", ja: "尖頭アーチ" },
    text: {
      en: "Two curves that meet in a point. It sends more of the weight straight down than a round arch does, so it pushes the walls outward less. It can also be made taller or wider without changing its shape much.",
      ja: "2つの曲線が先で出会うアーチです。半円アーチより多くの重さを真下に流すので、壁を外へ押す力が小さくなります。形をあまり変えずに、高くしたり広くしたりすることもできます。",
    },
  },
  glass: {
    name: { en: "Stained glass", ja: "ステンドグラス" },
    text: {
      en: "Pieces of colored glass held together by strips of lead. Each window told Bible stories and saints' lives in pictures, which people who could not read could follow.",
      ja: "色ガラスの小片を、鉛の細い帯でつなぎ合わせたものです。窓には聖書の物語や聖人の生涯が絵で描かれていて、字の読めない人にもわかりました。",
    },
  },
  flying: {
    name: { en: "Flying buttress", ja: "フライング・バットレス（飛び梁）" },
    text: {
      en: "A half arch of stone that leaps over the side aisle. It catches the vault's push at the top of the wall and carries it down to a heavy pier outside. With this support, the wall itself can be thin and full of windows.",
      ja: "側廊の上をまたぐ、半分のアーチの形をした石の支えです。壁の上のほうでヴォールトの押す力を受け止め、外の重い柱へと下ろします。この支えがあるので、壁そのものは薄くして、窓だらけにできます。",
    },
  },
  pinnacle: {
    name: { en: "Pinnacle", ja: "小尖塔（ピナクル）" },
    text: {
      en: "A small stone spire on top of the outer pier. It looks like decoration, but its weight presses the pier down and helps it resist the push.",
      ja: "外の柱のてっぺんにある、小さな石の塔です。飾りのように見えますが、その重さが柱を上から押さえて、押す力に負けないようにしています。",
    },
  },
  aisle: {
    name: { en: "Side aisle", ja: "側廊" },
    text: {
      en: "A lower passage alongside the tall central nave. The flying buttresses cross above its roof.",
      ja: "高い身廊（中央の広い空間）の横にある、低い通路です。フライング・バットレスはこの屋根の上を渡ります。",
    },
  },
};

export const PART_IDS = Object.keys(PARTS) as PartId[];
