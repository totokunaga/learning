import type { PhotoSpec } from "../types";

export const photos = [
  {
    id: "lcd-subpixels",
    file: "File:LCD subpixels.jpg",
    alt: { en: "Close-up of a laptop screen, showing a grid of small red, green, and blue bars", ja: "赤、緑、青の小さな棒が格子状に並ぶ、ノートパソコンの画面の拡大写真" },
    caption: {
      en: "A laptop screen up close. Each red, green, or blue bar has its own brightness number, so a picture is three matrices, one per color.",
      ja: "ノートパソコンの画面を拡大した写真です。赤、緑、青の棒は、それぞれ明るさを表す数を1つ持っています。そのため、1枚の画像は、色ごとに1つずつ、合わせて3つの行列で表せます。",
    },
  },
] as const satisfies readonly PhotoSpec[];
