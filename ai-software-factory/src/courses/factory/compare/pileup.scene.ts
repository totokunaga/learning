import type { Beat, Pose, Prop, Scene } from "../../../components/scene/scene";
import type { Bi } from "../../../i18n";

/** A made-up team. Only the speed of writing differs between the two rows. */
const READ_PER_DAY = 2;
const ROWS = [
  { id: "by-hand", y: 50, perDay: 2, writer: "person", name: { en: "Developer", ja: "開発者" } },
  { id: "by-agent", y: 138, perDay: 4, writer: "agent", name: { en: "Agent", ja: "エージェント" } },
] as const;
const DAYS = 3;
type Row = (typeof ROWS)[number];

const written = (r: Row, day: number) => r.perDay * day;
export const merged = (r: Pick<Row, "perDay">, day: number) => Math.min(r.perDay, READ_PER_DAY) * day;
export const waiting = (r: Pick<Row, "perDay">, day: number) => r.perDay * day - merged(r, day);

/** Where change `n` of a row is, once `made` are written and `read` are reviewed. */
function place(r: Row, n: number, made: number, read: number): Partial<Pose> {
  if (n >= made) return { x: 44, shown: false };
  if (n < read) return { shown: true, tone: "good", x: 306 + (n % 3) * 17, y: r.y - 8 + Math.floor(n / 3) * 17 };
  return { shown: true, tone: "warn", x: 214 - (n - read) * 17, y: r.y };
}

const at = (made: number, read: number, more?: Beat["move"]): Beat["move"] => ({
  ...Object.fromEntries(
    ROWS.flatMap((r) => Array.from({ length: written(r, DAYS) }, (_, n) => [`${r.id}-${n}`, place(r, n, written(r, made), merged(r, read))])),
  ),
  ...more,
});

const REVIEWER: Bi = { en: "Reviewer", ja: "レビュアー" };

export const PILEUP: Scene = {
  title: { en: "Faster writing, same reviewer", ja: "書くのは速くなっても、レビュアーは同じ" },
  height: 180,
  props: [
    ...ROWS.flatMap((r): Prop[] => [
      { id: r.id, shape: r.writer, size: 36, x: 40, y: r.y, tone: r.writer, label: r.name },
      { id: `${r.id}-reviewer`, shape: "person", size: 36, x: 258, y: r.y, tone: "person", label: REVIEWER },
      ...Array.from({ length: written(r, DAYS) }, (_, n): Prop => ({ id: `${r.id}-${n}`, shape: "box", size: 15, x: 44, y: r.y, tone: "warn", shown: false, delay: (n % r.perDay) * 0.12 })),
    ]),
  ],
  beats: [
    { caption: { en: "Two made-up teams. A developer writes 2 changes a day, and an agent writes 4. Each team has one reviewer, who can read 2 a day.", ja: "架空のチームが2つあります。開発者は1日に2件、エージェントは4件の変更を書きます。一方、レビュアーはどちらも1人で、読めるのは1日に2件です。" }, move: {} },
    { caption: { en: "Day 1. The agent has written twice as much.", ja: "1日目です。エージェントは、2倍の変更を書き上げました。" }, move: at(1, 0) },
    { caption: { en: "The reviewers read. Both teams merge 2 changes, and 2 of the agent's are left waiting.", ja: "そして、レビュアーが読みます。マージできたのはどちらも2件で、エージェントのほうには2件が残りました。" }, move: at(1, 1) },
    { caption: { en: "Day 2. Both teams merge 2 more. Now 4 are waiting.", ja: "2日目も、マージできたのはどちらも2件です。待っている変更は4件になりました。" }, move: at(2, 2) },
    { caption: { en: "Day 3. Both teams have finished 6 changes. The agent only made the queue longer.", ja: "3日目が終わりました。完成した変更は、どちらのチームも6件です。エージェントのほうで増えたのは、待ち行列だけでした。" }, move: at(3, 3, { "by-agent-reviewer": { tone: "bad", mark: "fail" } }) },
  ],
};
