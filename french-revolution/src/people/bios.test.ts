import { describe, expect, it } from "vitest";
import { LANGS } from "../i18n";
import { BIOS } from "./bios";

const sentences = (text: string) => text.split(/(?<=[.?!])\s+(?=[A-Z0-9"“(])|(?<=[。？！])/).filter((s) => s.trim());

describe("life overviews", () => {
  it("are two to four sentences in every language", () => {
    for (const [id, bio] of Object.entries(BIOS)) {
      for (const lang of LANGS) {
        const n = sentences(bio[lang]).length;
        expect(n, `${id} ${lang}`).toBeGreaterThanOrEqual(2);
        expect(n, `${id} ${lang}`).toBeLessThanOrEqual(4);
      }
    }
  });
});
