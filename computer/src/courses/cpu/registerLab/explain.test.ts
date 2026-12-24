import { describe, expect, it } from "vitest";
import { check } from "./check";
import type { Circuit, PartKind } from "./circuit";
import { explain } from "./explain";
import { LEVELS, blank, terminals, type LevelId } from "./levels";

const level = (id: LevelId) => LEVELS.find((l) => l.id === id)!;

function build(id: LevelId, parts: readonly [string, PartKind][], wires: readonly string[]): Circuit {
  const ref = (s: string) => {
    const [part, pin = "pin"] = s.split(".");
    return { part: part!, pin };
  };
  return {
    parts: [...terminals(level(id)), ...parts.map(([pid, kind]) => ({ id: pid, kind, x: 0, y: 0 }))],
    wires: wires.map((w) => {
      const [a, b] = w.split(" ");
      return { a: ref(a!), b: ref(b!) };
    }),
  };
}

function say(id: LevelId, c: Circuit) {
  const r = check(c, level(id));
  if (r.ok) throw new Error("expected the check to fail");
  return explain(level(id), r);
}

describe("failure messages", () => {
  it("name the truth table row and the wrong output", () => {
    const c = build("half-adder", [["or", "OR"], ["and", "AND"]], ["A or.a", "B or.b", "A and.a", "B and.b", "or.out SUM", "and.out CARRY"]);
    expect(say("half-adder", c)).toEqual({
      en: "With A=1, B=1, SUM should be 0 but it is 1.",
      ja: "A=1、B=1 のとき、和は0になるはずですが、1になっています。",
      fr: "Avec A=1, B=1, SOMME devrait valoir 0, mais elle est à 1.",
    });
  });

  it("name the step of a sequence", () => {
    const c = build("latch", [["or", "OR"], ["not", "NOT"], ["and", "AND"]], ["S or.a", "S or.b", "R not.a", "or.out and.a", "not.out and.b", "and.out Q"]);
    expect(say("latch", c)).toEqual({
      en: "Step 4 of 6, with S=0, R=0: Q should be 1 but it is 0.",
      ja: "ステップ4/6（S=0、R=0）で、Qは1になるはずですが、0になっています。",
      fr: "Étape 4 sur 6, avec S=0, R=0 : Q devrait valoir 1, mais elle est à 0.",
    });
  });

  it("list every wrong output", () => {
    const c = build(
      "register",
      [3, 2, 1, 0].map((b): [string, PartKind] => [`l${b}`, "DLATCH"]),
      [3, 2, 1, 0].flatMap((b) => [`D${b} l${b}.D`, `CLK l${b}.E`, `l${b}.Q Q${b}`]),
    );
    expect(say("register", c)).toMatchObject({
      en: "Step 6 of 7, with D3=1, D2=1, D1=1, D0=1, CLK=1: Q3 should be 0 but it is 1, and Q0 should be 0 but it is 1.",
      fr: "Étape 6 sur 7, avec D3=1, D2=1, D1=1, D0=1, CLK=1 : Q3 devrait valoir 0, mais elle est à 1, et Q0 devrait valoir 0, mais elle est à 1.",
    });
  });

  it("say when an output has no wire", () => {
    expect(say("not", blank(level("not")))).toEqual({
      en: "With A=0, OUT is not wired to anything yet.",
      ja: "A=0 のとき、出力には、まだ何も配線されていません。",
      fr: "Avec A=0, SORTIE n’est encore reliée à rien.",
    });
  });

  it("say when nothing drives an output", () => {
    const c = build("not", [["p", "pmos"]], ["POWER p.s", "p.d OUT", "A p.g"]);
    expect(say("not", c).en).toBe(
      "With A=1, OUT should be 0, but nothing connects it to 0 or 1. Look for a pin with no wire, or a path that is cut off.",
    );
  });

  it("call a path from the power line to ground a short circuit", () => {
    const c = build("not", [["n", "nmos"]], ["POWER n.d", "n.s GROUND", "A n.g", "POWER OUT"]);
    expect(say("not", c)).toEqual({
      en: "With A=1, the power line and ground are connected through your transistors. That is a short circuit.",
      ja: "A=1 のとき、トランジスタを通して、電源線とグラウンドがつながっています。これはショート（短絡）です。",
      fr: "Avec A=1, la ligne d’alimentation et la masse sont reliées à travers vos transistors. C’est un court-circuit.",
    });
  });

  it("say when the circuit never settles", () => {
    const c = build("latch", [["not", "NOT"]], ["not.out not.a", "not.out Q"]);
    expect(say("latch", c).en).toBe("Step 1 of 6, with S=0, R=1: the circuit never settles. A loop keeps flipping its own value.");
  });
});
