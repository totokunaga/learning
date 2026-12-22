import { existsSync } from "node:fs";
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
      expect(meta!.caption).toBe(spec.caption);
      expect(meta!.alt).toBe(spec.alt);
    }
  });

  it("ids are unique across lesson groups", () => {
    expect(new Set(specs.map((s) => s.id)).size).toBe(specs.length);
  });
});
