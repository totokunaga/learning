import { useT, type Bi } from "../../../i18n";
import "./actors.css";

/** Who does a piece of work. Lessons 1 to 3 draw each one with the same icon and color. */
export type Actor = "person" | "agent" | "check";

export const ACTOR_NAME: Readonly<Record<Actor, Bi>> = {
  person: { en: "Person", ja: "人" },
  agent: { en: "Agent", ja: "エージェント" },
  check: { en: "Automatic check", ja: "自動チェック" },
};

const SHAPE: Readonly<Record<Actor, string>> = {
  person: "M12 3a4.4 4.4 0 1 1 0 8.8 4.4 4.4 0 0 1 0-8.8zM3.2 21.5c0-5 3.8-8.2 8.8-8.2s8.8 3.2 8.8 8.2z",
  agent:
    "M11.2 4.6h1.6V8H17a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-7a3 3 0 0 1 3-3h4.2zM12 1.6a1.7 1.7 0 1 1 0 3.4 1.7 1.7 0 0 1 0-3.4zM9 12a1.9 1.9 0 1 0 0 3.8A1.9 1.9 0 0 0 9 12zM15 12a1.9 1.9 0 1 0 0 3.8 1.9 1.9 0 0 0 0-3.8z",
  check: "M12 2l8.2 3v6.4c0 5-3.4 8.8-8.2 10.6-4.8-1.8-8.2-5.6-8.2-10.6V5zM10.7 16.4l6.4-6.4-1.7-1.7-4.7 4.7-2.1-2.1-1.7 1.7z",
};

export function ActorIcon({ actor }: { actor: Actor }) {
  return (
    <span className={`actor-icon ${actor}`} aria-hidden>
      <svg viewBox="0 0 24 24">
        <path d={SHAPE[actor]} fill="currentColor" fillRule="evenodd" />
      </svg>
    </span>
  );
}

/** Icons with their names, such as "Automatic check, Person". */
export function Actors({ who }: { who: readonly Actor[] }) {
  const t = useT();
  return (
    <span className="actors">
      {who.map((a) => (
        <span key={a} className="actor">
          <ActorIcon actor={a} />
          {t(ACTOR_NAME[a])}
        </span>
      ))}
    </span>
  );
}
