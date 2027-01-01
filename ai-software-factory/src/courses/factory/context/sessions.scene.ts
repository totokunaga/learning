import type { Pose, Prop, Scene, Zone } from "../../../components/scene/scene";

const FILE = "progress.md";
const X = [62, 180, 298] as const;
const FEATURES = [0, 1, 2, 3];
const HOME: Partial<Pose> = { x: 62, y: 166 };
const besideAgent = (session: 0 | 1 | 2): Partial<Pose> => ({ x: X[session] + 19, y: 46 });
const done: Partial<Pose> = { tone: "good", mark: "pass" };

/** Each session forgets everything. The file is what carries the work forward. */
export const SESSIONS: Scene = {
  title: { en: "Each session starts by reading the file", ja: "どのセッションも、ファイルを読んで始まる" },
  height: 208,
  zones: X.map((x, i): Zone => ({ x: x - 54, y: 6, w: 108, h: 112, label: { en: `Session ${i + 1}`, ja: `セッション${i + 1}` } })),
  props: [
    ...X.map((x, i): Prop => ({ id: `agent-${i}`, shape: "agent", size: 34, x: x - 34, y: 74, tone: "agent", shown: false })),
    { id: "file", shape: "doc", size: 30, x: 62, y: 166, tone: "person", label: { en: FILE, ja: FILE } },
    ...FEATURES.map((n): Prop => ({ id: `feature-${n}`, shape: "box", size: 26, x: 134 + n * 62, y: 164, tone: "muted", label: { en: `Feature ${n + 1}`, ja: `機能${n + 1}` } })),
  ],
  beats: [
    { caption: { en: "The app needs four features. The file lists all of them as failing.", ja: "このアプリには、4つの機能が必要です。はじめは、ファイルの一覧でどれも「未達成」になっています。" }, move: {} },
    { caption: { en: "Session 1. The agent reads the file and takes one feature.", ja: "セッション1です。エージェントはファイルを読み、機能を1つだけ選びます。" }, move: { "agent-0": { shown: true }, file: besideAgent(0) } },
    { caption: { en: "It finishes the feature, tests it, and writes down where it stopped.", ja: "その機能を完成させて試し、どこまで進んだかをファイルに書きます。" }, move: { "feature-0": done } },
    { caption: { en: "The session ends, and everything the agent knew is gone. The file stays.", ja: "セッションが終わると、エージェントが知っていたことはすべて消えます。しかし、ファイルは残ります。" }, move: { "agent-0": { shown: false }, file: HOME } },
    { caption: { en: "Session 2. A new agent starts by reading the file, so it knows what comes next.", ja: "セッション2では、新しいエージェントがまずファイルを読みます。そのため、次に何をすればよいかがわかります。" }, move: { "agent-1": { shown: true }, file: besideAgent(1) } },
    { caption: { en: "It finishes one more feature and updates the file.", ja: "そして、機能をもう1つ完成させ、ファイルを更新します。" }, move: { "feature-1": done } },
    { caption: { en: "Session 3 picks up from there in the same way.", ja: "セッション3も、同じようにその続きから始めます。" }, move: { "agent-1": { shown: false }, "agent-2": { shown: true }, file: besideAgent(2) } },
  ],
};
