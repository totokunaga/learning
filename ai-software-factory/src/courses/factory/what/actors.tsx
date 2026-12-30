import { useT, type Bi } from "../../../i18n";
import { SHAPES } from "../../../components/scene/shapes";
import "./actors.css";

/** Who does a piece of work. The lessons draw each one with the same icon and color. */
export type Actor = "person" | "agent" | "check";

export const ACTOR_NAME: Readonly<Record<Actor, Bi>> = {
  person: { en: "Person", ja: "人" },
  agent: { en: "Agent", ja: "エージェント" },
  check: { en: "Automatic check", ja: "自動チェック" },
};

export function ActorIcon({ actor }: { actor: Actor }) {
  return (
    <span className={`actor-icon ${actor}`} aria-hidden>
      <svg viewBox="0 0 24 24">
        <path d={SHAPES[actor]} fill="currentColor" fillRule="evenodd" />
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
