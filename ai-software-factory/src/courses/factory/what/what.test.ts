import { describe, expect, it } from "vitest";
import { ACCOUNTS, account } from "./claims";
import { LEVELS, ROOMS } from "./shapiro";

describe("levels", () => {
  it("numbers six levels from 0 to 5", () => {
    expect(LEVELS.map((l) => l.n)).toEqual([0, 1, 2, 3, 4, 5]);
  });

  it("takes people out of the coding room at level 3 and out of the checking room at level 5", () => {
    const withPerson = (room: (typeof ROOMS)[number]) => LEVELS.filter((l) => l.rooms[room].includes("person")).map((l) => l.n);
    expect(withPerson("code")).toEqual([0, 1, 2]);
    expect(withPerson("check")).toEqual([0, 1, 2, 3, 4]);
    expect(withPerson("goal")).toEqual([0, 1, 2, 3, 4, 5]);
  });
});

describe("accounts", () => {
  it("has agents build in every account, and splits on who reads the code", () => {
    for (const a of ACCOUNTS) expect(a.loop.some((s) => s.by === "agent"), a.id).toBe(true);
    expect(ACCOUNTS.map((a) => [a.id, a.reading])).toEqual([
      ["shapiro", "nobody"],
      ["strongdm", "nobody"],
      ["humanlayer", "person"],
      ["larson", "asked"],
    ]);
  });

  it("puts a person after the first step only where the account says a person reads the code", () => {
    const later = ACCOUNTS.filter((a) => a.loop.slice(1).some((s) => s.by === "person")).map((a) => a.id);
    expect(later).toEqual(["humanlayer"]);
  });

  it("returns StrongDM's work to the coding step, not to the person", () => {
    const a = account("strongdm");
    expect(a.loop[a.backTo!]!.by).toBe("agent");
  });
});
