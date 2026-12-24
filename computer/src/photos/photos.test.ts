import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { PHOTOS, manifests } from ".";
import type { PhotoSpec } from "./types";

const publicDir = fileURLToPath(new URL("../../public", import.meta.url));

describe("photos", () => {
  const specs: readonly PhotoSpec[] = Object.values(manifests).flat();

  it("describes every photo on a CPU page in French too", () => {
    const cpuDir = fileURLToPath(new URL("../courses/cpu", import.meta.url));
    const source = readdirSync(cpuDir, { recursive: true, encoding: "utf8" })
      .filter((f) => f.endsWith(".tsx"))
      .map((f) => readFileSync(join(cpuDir, f), "utf8"))
      .join("\n");
    const used = specs.filter((s) => source.includes(`"${s.id}"`));
    expect(used.length).toBeGreaterThan(0);
    for (const s of used) {
      expect(s.alt.fr, `${s.id} alt`).toBeTruthy();
      expect(s.caption.fr, `${s.id} caption`).toBeTruthy();
    }
  });

  it("every manifest entry was fetched, with its image on disk and a credit", () => {
    for (const spec of specs) {
      const meta = PHOTOS.get(spec.id);
      expect(meta, `${spec.id} missing: run bun run photos`).toBeDefined();
      expect(existsSync(join(publicDir, meta!.src)), `${meta!.src} not on disk`).toBe(true);
      expect(meta!.author.length).toBeGreaterThan(0);
      expect(meta!.license.length).toBeGreaterThan(0);
    }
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
