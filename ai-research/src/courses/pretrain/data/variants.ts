import type { Bi } from "../../../i18n";
import { PAGES } from "./pages";

const page = (id: string) => PAGES.find((p) => p.id === id)!.text;

/** Second texts to compare with the tides page, from an exact copy to a different page. */
export const PRESETS: readonly { id: string; name: Bi; text: Bi }[] = [
  { id: "same", name: { en: "Exact copy", ja: "そのまま写す" }, text: page("tides") },
  { id: "line", name: { en: "Add a line", ja: "1行足す" }, text: page("tides-copy") },
  {
    id: "words",
    name: { en: "Change some words", ja: "少し言葉を変える" },
    text: {
      en: "Tides are the slow rise and fall of the ocean. They happen because the Moon pulls on the water of our planet, and the Sun pulls too, but less. Most coasts see two high tides and two low tides every day. When the Sun and the Moon line up, their pulls add together and the tides get larger. These are called spring tides, although they have nothing to do with spring.",
      ja: "潮の満ち引きは、海の水面がゆっくり上がったり下がったりする現象です。月の引力が地球の海の水を引っぱることで起こり、太陽の引力も、月より弱いながら働いています。たいていの海岸では、1日に2回の満潮と2回の干潮があります。太陽と月が一直線に並ぶと、2つの引力が合わさって、潮の差がさらに大きくなります。これを大潮と呼びます。",
    },
  },
  {
    id: "rewrite",
    name: { en: "Rewrite it", ja: "書き直す" },
    text: {
      en: "Twice a day the sea climbs up the beach and slides back again. The Moon's gravity drags the oceans toward it, and the Sun adds a weaker tug. Around new and full moon the two forces work together, so the water rises higher than usual. Sailors call these spring tides, but the name has nothing to do with the time of year.",
      ja: "海の水は、1日に2回ほど浜辺へ押し寄せ、また引いていきます。月の重力が海水を自分のほうへ引きつけ、太陽もそれより弱い力で引っぱるためです。新月と満月のころには2つの力がそろうので、水位はいつもより高くなります。こうした日の潮を、昔から大潮と呼んでいます。",
    },
  },
  { id: "other", name: { en: "Another page", ja: "別のページ" }, text: page("bees") },
];
