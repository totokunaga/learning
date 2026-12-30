import type { Beat, Pose, Prop, Scene, Zone } from "../../../components/scene/scene";

const ITEMS = [0, 1, 2, 3, 4, 5, 6, 7];
/** Even items are hard work. */
const hard = (n: number) => n % 2 === 0;
const LEFT = 62;
const RIGHT = 226;

const spot = (group: number, n: number): Partial<Pose> => ({ x: (group === 0 ? LEFT : RIGHT) + (n % 4) * 24, y: 128 });
const arrange = (group: (n: number) => 0 | 1): Beat["move"] => {
  const count = [0, 0];
  return Object.fromEntries(ITEMS.map((n) => [`item-${n}`, spot(group(n), count[group(n)]!++)]));
};

/** The same eight pieces of work, split by chance and then by choice. */
export const TRIAL: Scene = {
  title: { en: "Split by chance, or split by choice", ja: "くじで分けるか、自分で選ぶか" },
  height: 158,
  zones: [{ x: 28, y: 88, w: 140, h: 62, label: { en: "With AI", ja: "AIあり" } }, { x: 192, y: 88, w: 140, h: 62, label: { en: "Without AI", ja: "AIなし" } }] satisfies Zone[],
  props: [
    ...ITEMS.map((n): Prop => ({ id: `item-${n}`, shape: "box", size: hard(n) ? 23 : 15, x: 70 + n * 31.4, y: 22, tone: hard(n) ? "bad" : "agent", delay: n * 0.08 })),
    { id: "chance", shape: "die", size: 28, x: 180, y: 60, tone: "plain", shown: false },
    { id: "team", shape: "person", size: 28, x: 180, y: 60, tone: "person", shown: false },
  ],
  beats: [
    { caption: { en: "Eight pieces of work. The big red ones are hard, and the small blue ones are easy.", ja: "8つの作業があります。大きい赤は難しい作業で、小さい青は簡単な作業です。" }, move: {} },
    { caption: { en: "A controlled trial splits them by chance. Hard and easy work tends to land on both sides.", ja: "比較実験では、くじで2つに分けます。すると、難しい作業も簡単な作業も、両側に散らばりやすくなります。" }, move: { ...arrange((n) => (n % 4 < 2 ? 0 : 1)), chance: { shown: true } } },
    { caption: { en: "The two sides are alike except for AI. If one side is clearly faster, AI is the likely reason.", ja: "2つの側の違いは、AIを使うかどうかだけです。そのため、片方がはっきり速ければ、その理由はAIだと考えられます。" }, move: { chance: { tone: "good", mark: "pass" } } },
    { caption: { en: "Now let people choose. They may use AI mostly for the easy work.", ja: "では、人が自分で選ぶとどうなるでしょうか。簡単な作業にばかり、AIを使うかもしれません。" }, move: { ...arrange((n) => (hard(n) ? 1 : 0)), chance: { shown: false }, team: { shown: true } } },
    { caption: { en: "The AI side is faster again. But is that because of AI, or because the work was easy? You cannot tell.", ja: "この場合も、AIを使った側のほうが速く終わります。しかし、それがAIのおかげなのか、作業が簡単だったからなのかは、区別できません。" }, move: { team: { mark: "ask" } } },
  ],
};
