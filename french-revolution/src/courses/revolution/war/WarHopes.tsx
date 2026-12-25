import { useState, type CSSProperties } from "react";
import { AnimatePresence, motion } from "motion/react";
import { T, useT } from "../../../i18n";
import { Stage } from "../../../components/ui";
import { PEOPLE, type PersonId } from "../../../people/people";
import { portraitOf } from "../../../people/portrait";
import { STANCES, score, type Choice, type Stance } from "./hopes";

const LABEL: Record<Choice, { en: string; ja: string }> = {
  war: { en: "Wanted war", ja: "戦争に賛成" },
  peace: { en: "Opposed war", ja: "戦争に反対" },
};

function Face({ who }: { who: PersonId }) {
  const t = useT();
  const person = PEOPLE[who];
  const photo = portraitOf(person);
  if (!photo) return <span className="war-face" />;
  const face = person.face ?? { x: 50, y: 20, zoom: 1 };
  const style = { "--x": `${face.x}%`, "--y": `${face.y}%`, "--zoom": face.zoom } as CSSProperties;
  return (
    <span className="war-face" style={style}>
      <img src={`${import.meta.env.BASE_URL}${photo.src}`} alt={t(photo.alt)} loading="lazy" decoding="async" />
    </span>
  );
}

function Card({ stance, guess, onGuess, showOutcome }: { stance: Stance; guess: Choice | undefined; onGuess: (c: Choice) => void; showOutcome: boolean }) {
  const t = useT();
  const person = PEOPLE[stance.who];
  const right = guess === stance.wanted;
  return (
    <li className="war-hope">
      <Face who={stance.who} />
      <div className="war-hope-body">
        <div className="war-hope-name">{t(person.name)}</div>
        <div className="war-hope-role">{t(stance.role)}</div>
        <AnimatePresence mode="wait" initial={false}>
          {guess === undefined ? (
            <motion.div key="ask" className="war-hope-ask" exit={{ opacity: 0, rotateX: 90 }} transition={{ duration: 0.18 }}>
              <span>
                <T en="In April 1792, did this person want war?" ja="1792年4月、この人は戦争を望んだでしょうか？" />
              </span>
              <div className="war-hope-buttons">
                <button type="button" className="btn" onClick={() => onGuess("war")}>
                  <T en="War" ja="戦争" />
                </button>
                <button type="button" className="btn" onClick={() => onGuess("peace")}>
                  <T en="Peace" ja="平和" />
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.div key="told" initial={{ opacity: 0, rotateX: -90 }} animate={{ opacity: 1, rotateX: 0 }} transition={{ duration: 0.3 }}>
              <div className={`war-hope-verdict ${stance.wanted}`}>
                {t(LABEL[stance.wanted])}
                <span className={right ? "war-hope-mark right" : "war-hope-mark wrong"}>
                  {right ? t({ en: "You guessed right", ja: "正解" }) : t({ en: "You guessed wrong", ja: "不正解" })}
                </span>
              </div>
              <p>{t(stance.hope)}</p>
              <AnimatePresence initial={false}>
                {showOutcome && (
                  <motion.p className="war-hope-outcome" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}>
                    <strong>
                      <T en="What happened: " ja="その後：" />
                    </strong>
                    {t(stance.outcome)}
                  </motion.p>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </li>
  );
}

/** Guess who wanted the war of 1792, then see why, and what the war did to each of them. */
export function WarHopes() {
  const [guesses, setGuesses] = useState<Partial<Record<PersonId, Choice>>>({});
  const [outcomes, setOutcomes] = useState(false);
  const { right, guessed } = score(guesses);
  const done = guessed === STANCES.length;

  return (
    <Stage
      title={{ en: "Who wanted war?", ja: "戦争を望んだのはだれ？" }}
      hint={{
        en: "Guess for each person, then read why. When you have guessed all five, see what the war did to each of them.",
        ja: "1人ずつ予想して、その理由を読んでください。5人全員を予想したら、戦争がそれぞれにどんな結果をもたらしたかを見てみましょう。",
      }}
    >
      <ul className="war-hopes">
        {STANCES.map((s) => (
          <Card key={s.who} stance={s} guess={guesses[s.who]} onGuess={(c) => setGuesses((g) => ({ ...g, [s.who]: c }))} showOutcome={outcomes} />
        ))}
      </ul>
      <div className="controls">
        <span className="war-score" aria-live="polite">
          <T en={`${right} right out of ${guessed}`} ja={`${guessed}人中${right}人正解`} />
        </span>
        <button type="button" className="btn primary" disabled={!done} onClick={() => setOutcomes((o) => !o)} aria-pressed={outcomes}>
          {outcomes ? <T en="Hide what happened" ja="その後をかくす" /> : <T en="What did the war do to them?" ja="戦争は彼らに何をもたらした？" />}
        </button>
        <button
          type="button"
          className="btn"
          disabled={guessed === 0}
          onClick={() => {
            setGuesses({});
            setOutcomes(false);
          }}
        >
          <T en="Start again" ja="やり直す" />
        </button>
      </div>
    </Stage>
  );
}
