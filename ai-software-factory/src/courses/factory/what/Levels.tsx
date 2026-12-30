import { useId, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Steady } from "../../../components/ui";
import { T, useT, type Bi } from "../../../i18n";
import { ACTOR_NAME, ActorIcon } from "./actors";
import { LEVELS, ROOMS, type Level, type Room } from "./shapiro";

const ROOM_NAME: Readonly<Record<Room, Bi>> = {
  goal: { en: "Set the goal", ja: "ゴールを決める" },
  code: { en: "Write the code", ja: "コードを書く" },
  check: { en: "Check the code", ja: "コードを確かめる" },
};

const FACTS: readonly { key: "writes" | "checks" | "day"; name: Bi }[] = [
  { key: "writes", name: { en: "Who writes the code", ja: "コードを書くのは" } },
  { key: "checks", name: { en: "Who checks it", ja: "確かめるのは" } },
  { key: "day", name: { en: "What the person does all day", ja: "人の1日の仕事" } },
];

function Building({ level }: { level: Level }) {
  const t = useT();
  return (
    <div className="what-building">
      <svg className="what-roof" viewBox="0 0 300 26" preserveAspectRatio="none" aria-hidden>
        <path d="M0 26V4l50 22V4l50 22V4l50 22V4l50 22V4l50 22V4l50 22z" />
      </svg>
      <div className="what-rooms">
        {ROOMS.map((room) => {
          const who = level.rooms[room];
          return (
            <div key={room} className={who.includes("person") ? "what-room lit" : "what-room"}>
              <span className="what-lamp" aria-hidden />
              <span className="what-workers" aria-hidden>
                <AnimatePresence initial={false} mode="popLayout">
                  {who.map((a) => (
                    <motion.span key={a} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                      <ActorIcon actor={a} />
                    </motion.span>
                  ))}
                </AnimatePresence>
              </span>
              <span className="what-room-name">{t(ROOM_NAME[room])}</span>
              <span className="what-room-who">{who.map((a) => t(ACTOR_NAME[a])).join(t({ en: " and ", ja: "と" }))}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function Levels() {
  const t = useT();
  const id = useId();
  const [n, setN] = useState(0);
  const level = LEVELS[n]!;

  return (
    <div>
      <div className="what-slider">
        <label htmlFor={id}>
          <T en="Level" ja="レベル" /> <strong className="what-level-n">{n}</strong>
        </label>
        <input
          id={id}
          type="range"
          min={0}
          max={LEVELS.length - 1}
          step={1}
          value={n}
          onChange={(e) => setN(Number(e.target.value))}
          aria-valuetext={`${n}, ${t(level.name)}`}
        />
        <div className="what-ticks" aria-hidden>
          {LEVELS.map((l) => (
            <span key={l.n} className={l.n === n ? "on" : undefined}>
              {l.n}
            </span>
          ))}
        </div>
      </div>

      <Building level={level} />

      <div className="what-level" aria-live="polite">
        <p className="what-level-name">
          <Steady all={LEVELS.map((l) => t({ en: `Level ${l.n}. ${l.name.en}, like ${l.car.en}`, ja: `レベル${l.n}：${l.name.ja}。車でいえば、${l.car.ja}` }))}>
            <strong>{t({ en: `Level ${n}. ${level.name.en}`, ja: `レベル${n}：${level.name.ja}` })}</strong>
            <span className="what-car">{t({ en: `, like ${level.car.en}`, ja: `。車でいえば、${level.car.ja}` })}</span>
          </Steady>
        </p>
        <dl className="what-facts">
          {FACTS.map((f) => (
            <div key={f.key}>
              <dt>{t(f.name)}</dt>
              <dd>
                <Steady all={LEVELS.map((l) => t(l[f.key]))}>{t(level[f.key])}</Steady>
              </dd>
            </div>
          ))}
        </dl>
        <p className="what-quote">
          <Steady all={LEVELS.map((l) => t({ en: `"${l.quote.en}"`, ja: `「${l.quote.ja}」（訳）` }))}>{t({ en: `"${level.quote.en}"`, ja: `「${level.quote.ja}」（訳）` })}</Steady>
          <cite>
            <T en="Dan Shapiro, January 2026" ja="ダン・シャピロ、2026年1月" />
          </cite>
        </p>
      </div>
    </div>
  );
}
