import { motion } from "motion/react";
import { T, useT } from "../../../i18n";
import type { Fs, FsEvent } from "./fs";

export type Look = { readonly icon: string; readonly color: string };

export const LOOKS: Record<string, Look> = {
  "notes.txt": { icon: "📝", color: "var(--electron)" },
  "cat.jpg": { icon: "🐱", color: "var(--warn)" },
  "song.mp3": { icon: "🎵", color: "var(--accent-2)" },
  "essay.doc": { icon: "📄", color: "var(--good)" },
  "video.mp4": { icon: "🎬", color: "var(--warn)" },
  "game.zip": { icon: "🎮", color: "var(--accent-2)" },
};
export const look = (name: string): Look => LOOKS[name] ?? { icon: "📦", color: "var(--muted)" };

/** Which part of the file system the event writes, so the view can flash it. */
export function touched(e: FsEvent | undefined): { area: "bitmap" | "data" | "inode" | "dir"; key: number | string } | null {
  if (!e) return null;
  switch (e.kind) {
    case "claim":
    case "release":
      return { area: "bitmap", key: e.block };
    case "write":
    case "trim":
    case "erase":
      return { area: "data", key: e.block };
    case "inode":
    case "free-inode":
      return { area: "inode", key: e.inode };
    case "link":
      return { area: "dir", key: e.entry.name };
    case "unlink":
      return { area: "dir", key: e.name };
  }
}

const flash = { initial: { scale: 1.25 }, animate: { scale: 1 }, transition: { type: "spring", stiffness: 300, damping: 14 } } as const;

export function FsPanels({ fs, last, ssd = false }: { fs: Fs; last?: FsEvent; ssd?: boolean }) {
  const t = useT();
  const hit = touched(last);
  const is = (area: string, key: number | string) => hit?.area === area && hit.key === key;
  return (
    <div className="fs-panels">
      <section className="fs-panel">
        <h4>
          <T en="Directory" ja="ディレクトリ" fr="Répertoire" />
        </h4>
        <ul className="fs-dir">
          {fs.dir.length === 0 && (
            <li className="fs-empty">
              <T en="(empty)" ja="（空）" fr="(vide)" />
            </li>
          )}
          {fs.dir.map((d) => (
            <motion.li key={d.name} className={is("dir", d.name) ? "hot" : undefined} {...(is("dir", d.name) ? flash : {})} layout>
              <span>
                {look(d.name).icon} {d.name}
              </span>
              <span className="mono">{t({ en: `→ inode ${d.inode}`, ja: `→ ${d.inode}番のinode`, fr: `→ inode ${d.inode}` })}</span>
            </motion.li>
          ))}
        </ul>
        <h4>
          <T en="Inodes" ja="inode" fr="Inodes" />
        </h4>
        <ol className="fs-inodes">
          {fs.inodes.map((inode, i) => (
            <li key={i} className={is("inode", i) ? "hot" : inode ? undefined : "free"}>
              <span className="mono">{i}</span>
              <span className="mono">{inode ? t({ en: `blocks ${inode.blocks.join(", ")}`, ja: `ブロック ${inode.blocks.join(", ")}`, fr: `blocs ${inode.blocks.join(", ")}` }) : t({ en: "free", ja: "空き", fr: "libre" })}</span>
            </li>
          ))}
        </ol>
      </section>
      <section className="fs-panel">
        <h4>
          <T en="Free-space bitmap" ja="空き領域ビットマップ" fr="Bitmap de l’espace libre" />
        </h4>
        <div className="fs-bits" aria-label={t({ en: "One bit per block. 1 means used.", ja: "ブロック1つにつき1ビット。1は使用中です。", fr: "Un bit par bloc. 1 veut dire occupé." })}>
          {fs.bitmap.map((used, b) => (
            <motion.span key={`${b}-${used}`} className={used ? "fs-bit on" : "fs-bit"} {...(is("bitmap", b) ? flash : {})}>
              {used ? 1 : 0}
            </motion.span>
          ))}
        </div>
        <h4>{ssd ? <T en="Data blocks on the SSD" ja="SSDのデータブロック" fr="Blocs de données du SSD" /> : <T en="Data blocks" ja="データブロック" fr="Blocs de données" />}</h4>
        <div className="fs-blocks">
          {fs.cells.map((c, b) => {
            const owned = fs.bitmap[b];
            const cls = c.kind === "empty" ? "fs-block" : c.kind === "trimmed" ? "fs-block trimmed" : owned ? "fs-block" : "fs-block ghost";
            return (
              <motion.div key={`${b}-${c.kind}-${c.kind !== "empty" ? `${c.chunk.file}${c.chunk.part}` : ""}`} className={is("data", b) ? `${cls} hot` : cls} style={c.kind === "data" ? { borderColor: look(c.chunk.file).color } : undefined} {...(is("data", b) ? flash : {})}>
                <span className="fs-block-no mono">{b}</span>
                {c.kind !== "empty" && (
                  <span className="fs-block-bytes">
                    {look(c.chunk.file).icon}
                    <span className="mono">{c.chunk.part + 1}</span>
                  </span>
                )}
              </motion.div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
