import { useState } from "react";
import { motion } from "motion/react";
import { faceCrop } from "../people/face";
import { NO_PORTRAIT, PEOPLE, lifespan, type PersonId } from "../people/people";
import { portraitOf } from "../people/portrait";
import type { Photo } from "../photos/types";
import { useT, type Bi } from "../i18n";
import { Lightbox } from "./RealPhotos";
import "./Cast.css";

const WHO: Bi = { en: "Who's who", ja: "登場人物" };

/** Cards in the same row fade in one after another; a long grid animates row by row as it scrolls into view. */
const entrance = (i: number) => ({
  initial: { opacity: 0, y: 14 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { delay: (i % 6) * 0.06 },
});

/** Portrait cards for the people a lesson names: `<Cast ids={["robespierre", "danton"]} />`. A card opens its portrait full size. */
export function Cast({ ids, title = WHO }: { ids: readonly PersonId[]; title?: Bi }) {
  const t = useT();
  const [open, setOpen] = useState<Photo | null>(null);

  return (
    <section className="cast" aria-label={t(title)}>
      <div className="cast-title">{t(title)}</div>
      <ul className="cast-grid">
        {ids.map((id, i) => {
          const person = PEOPLE[id];
          const photo = portraitOf(person);
          const years = lifespan(person);
          const text = (
            <>
              <span className="cast-name">{t(person.name)}</span>
              <span className="cast-years">{t(years)}</span>
              <span className="cast-role">{t(person.role)}</span>
            </>
          );
          if (!photo)
            return (
              <motion.li key={id} {...entrance(i)}>
                <div className="cast-card cast-card-none">
                  <span className="cast-frame cast-none">{t(NO_PORTRAIT)}</span>
                  {text}
                </div>
              </motion.li>
            );
          const label: Bi = {
            en: `${person.name.en}, ${years.en}. ${person.role.en}. Enlarge portrait`,
            ja: `${person.name.ja}（${years.ja}）。${person.role.ja}。肖像画を拡大`,
          };
          return (
            <motion.li key={id} {...entrance(i)}>
              <button type="button" className="cast-card" aria-haspopup="dialog" aria-label={t(label)} onClick={() => setOpen(photo)}>
                <span className="cast-frame" style={faceCrop(person)}>
                  <img src={`${import.meta.env.BASE_URL}${photo.src}`} alt={t(photo.alt)} loading="lazy" decoding="async" />
                </span>
                {text}
              </button>
            </motion.li>
          );
        })}
      </ul>
      <Lightbox photo={open} onClose={() => setOpen(null)} />
    </section>
  );
}
