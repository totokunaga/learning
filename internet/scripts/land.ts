// Builds src/lessons/cables/land.ts from Natural Earth ne_110m_land.geojson (public domain).
// usage: bun scripts/land.ts <ne_110m_land.geojson> src/lessons/cables/land.ts
import { readFileSync, writeFileSync } from "node:fs";
const [src, out] = process.argv.slice(2);
const geo = JSON.parse(readFileSync(src!, "utf8"));
const rings: number[][][] = [];
for (const f of geo.features) {
  const g = f.geometry;
  const polys = g.type === "Polygon" ? [g.coordinates] : g.coordinates;
  for (const p of polys) rings.push(p[0]);
}
const area = (r: number[][]) => Math.abs(r.reduce((s, [x, y], i) => { const [x2, y2] = r[(i + 1) % r.length]!; return s + x! * y2! - x2! * y!; }, 0) / 2);
const q = (v: number) => Math.round(v * 2) / 2;
const parts: string[] = [];
for (const r of rings) {
  if (area(r) < 1) continue;
  if (r.every(([, lat]) => lat! < -60)) continue;
  const pts = r.map(([lon, lat]) => [q(lon!), q(-lat!)]);
  const kept: number[][] = [];
  for (const p of pts) { const l = kept.at(-1); if (!l || l[0] !== p[0] || l[1] !== p[1]) kept.push(p); }
  if (kept.length < 4) continue;
  let d = `M${kept[0]![0]} ${kept[0]![1]}`;
  for (let i = 1; i < kept.length; i++) d += `l${kept[i]![0]! - kept[i - 1]![0]!} ${kept[i]![1]! - kept[i - 1]![1]!}`;
  parts.push(d + "z");
}
const path = parts.join("").replace(/ -/g, "-").replace(/l(-?[\d.]+) /g, "l$1 ");
writeFileSync(out!, `/** Land outlines from Natural Earth 1:110m (public domain), in degrees: x is longitude, y is minus latitude. Antarctica is left out. */\nexport const LAND = "${path}";\n`);
console.log(parts.length, "rings", path.length, "chars");
