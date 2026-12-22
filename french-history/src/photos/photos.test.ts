import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { PHOTOS, manifests } from ".";
import type { PhotoSpec } from "./types";

const publicDir = fileURLToPath(new URL("../../public", import.meta.url));

describe("photos", () => {
  const specs: readonly PhotoSpec[] = Object.values(manifests).flat();

  it("every manifest entry was fetched, with its image on disk and a credit", () => {
    for (const spec of specs) {
      const meta = PHOTOS.get(spec.id);
      expect(meta, `${spec.id} missing: run bun run photos`).toBeDefined();
      expect(existsSync(join(publicDir, meta!.src)), `${meta!.src} not on disk`).toBe(true);
      expect(meta!.author.length).toBeGreaterThan(0);
      expect(meta!.license.length).toBeGreaterThan(0);
    }
  });

  it("every credit names a person or an institution", () => {
    const notAName = /https?:|machine-readable|^Own work$|Life time|List of|cooperation project|uploaded there|Autorité émettrice|\d+B\d+$/;
    const bad = [...PHOTOS.values()].filter((p) => notAName.test(p.credit ?? p.author)).map((p) => `${p.id}: ${p.author}`);
    expect(bad, "add a `credit` to these manifest entries").toEqual([]);
  });

  it("ids are unique across lesson groups", () => {
    expect(new Set(specs.map((s) => s.id)).size).toBe(specs.length);
  });

  it("every image in public/photos belongs to a manifest entry", () => {
    const used = new Set([...PHOTOS.values()].map((p) => p.src.replace(/^photos\//, "")));
    const orphans = readdirSync(join(publicDir, "photos")).filter((f) => !used.has(f));
    expect(orphans).toEqual([]);
  });
});
