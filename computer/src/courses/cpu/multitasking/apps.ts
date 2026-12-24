import type { Bi } from "../../../i18n";
import type { Process } from "./scheduler";

/** A process plus what the lesson shows about it. */
export type App = Process & { name: Required<Bi>; icon: string; color: string };

export const APPS: readonly App[] = [
  {
    id: "music",
    name: { en: "Music", ja: "音楽", fr: "Musique" },
    icon: "🎵",
    color: "var(--accent-2)",
    work: 6,
    io: { after: 3, wait: 4, on: "disk" },
  },
  {
    id: "browser",
    name: { en: "Browser", ja: "ブラウザ", fr: "Navigateur" },
    icon: "🌐",
    color: "var(--electron)",
    work: 8,
    io: { after: 2, wait: 5, on: "network" },
  },
  { id: "chat", name: { en: "Chat", ja: "チャット", fr: "Messagerie" }, icon: "💬", color: "var(--good)", work: 6 },
  { id: "game", name: { en: "Game", ja: "ゲーム", fr: "Jeu" }, icon: "🎮", color: "var(--warn)", work: 16 },
];

export function withGameThreads(apps: readonly App[]): App[] {
  return apps.flatMap((p) =>
    p.id === "game"
      ? [1, 2].map((n) => ({
          ...p,
          id: `game-${n}`,
          name: { en: `${p.name.en} · thread ${n}`, ja: `${p.name.ja}・スレッド${n}`, fr: `${p.name.fr} · thread ${n}` },
          work: p.work / 2,
        }))
      : [p],
  );
}
