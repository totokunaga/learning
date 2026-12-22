import type { Process } from "./scheduler";

export const APPS: readonly Process[] = [
  { id: "music", name: "Music", icon: "🎵", color: "var(--accent-2)", work: 6, io: { after: 3, wait: 4, on: "disk" } },
  {
    id: "browser",
    name: "Browser",
    icon: "🌐",
    color: "var(--electron)",
    work: 8,
    io: { after: 2, wait: 5, on: "network" },
  },
  { id: "chat", name: "Chat", icon: "💬", color: "var(--good)", work: 6 },
  { id: "game", name: "Game", icon: "🎮", color: "var(--warn)", work: 16 },
];

export function withGameThreads(apps: readonly Process[]): Process[] {
  return apps.flatMap((p) =>
    p.id === "game"
      ? [
          { ...p, id: "game-1", name: "Game · thread 1", work: p.work / 2 },
          { ...p, id: "game-2", name: "Game · thread 2", work: p.work / 2 },
        ]
      : [p],
  );
}
