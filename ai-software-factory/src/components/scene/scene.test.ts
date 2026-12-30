import { describe, expect, it } from "vitest";
import { LANGS } from "../../i18n";
import { beatMs, extent, posesAt, WIDTH, type Scene } from "./scene";

const FILES = import.meta.glob<Record<string, Scene | Record<string, Scene>>>("../../courses/**/*.scene.ts", { eager: true });
const isScene = (v: Scene | Record<string, Scene>): v is Scene => Array.isArray(v.beats);
const SCENES = Object.values(FILES).flatMap((m) => Object.values(m).flatMap((v) => (isScene(v) ? [v] : Object.values(v))));

const step: Scene = {
  title: { en: "", ja: "" },
  height: 100,
  props: [{ id: "a", shape: "box", size: 10, x: 10, y: 10, tone: "plain" }],
  beats: [
    { caption: { en: "", ja: "" }, move: {} },
    { caption: { en: "", ja: "" }, move: { a: { x: 50 } } },
    { caption: { en: "", ja: "" }, move: { a: { tone: "good" } } },
  ],
};

it("keeps earlier moves when a later beat changes something else", () => {
  expect(posesAt(step, 0).a).toMatchObject({ x: 10, tone: "plain" });
  expect(posesAt(step, 2).a).toMatchObject({ x: 50, y: 10, tone: "good" });
});

it("gives a longer caption more time", () => {
  expect(beatMs({ en: "a longer caption", ja: "" }, "en")).toBeGreaterThan(beatMs({ en: "short", ja: "" }, "en"));
});

it("finds the scenes", () => expect(SCENES.length).toBeGreaterThan(0));

describe.each(SCENES.map((s) => [s.title.en, s] as const))("%s", (_title, scene) => {
  it("moves only things that exist, and changes the picture at every beat after the first", () => {
    const ids = new Set(scene.props.map((p) => p.id));
    expect(ids.size).toBe(scene.props.length);
    scene.beats.forEach((b, i) => {
      for (const id of Object.keys(b.move)) expect(ids).toContain(id);
      if (i > 0) expect(posesAt(scene, i)).not.toEqual(posesAt(scene, i - 1));
    });
  });

  it.each(LANGS)("keeps every icon and label inside the picture and apart from the others (%s)", (lang) => {
    scene.beats.forEach((_, i) => {
      const poses = posesAt(scene, i);
      const seen = scene.props.filter((p) => poses[p.id]!.shown).map((p) => ({ id: p.id, rects: extent(p, poses[p.id]!, lang) }));
      for (const a of seen) {
        for (const r of a.rects) expect(r.x1 >= 0 && r.y1 >= 0 && r.x2 <= WIDTH && r.y2 <= scene.height, `beat ${i}: ${a.id} leaves the picture`).toBe(true);
        for (const b of seen)
          if (a.id < b.id)
            for (const r of a.rects)
              for (const q of b.rects) expect(r.x1 < q.x2 && q.x1 < r.x2 && r.y1 < q.y2 && q.y1 < r.y2, `beat ${i}: ${a.id} covers ${b.id}`).toBe(false);
      }
    });
  });
});
