import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { PHOTOS, type PhotoId } from "../photos";
import type { Photo } from "../photos/types";
import { T, useT, type Bi } from "../i18n";

const url = (p: Photo) => `${import.meta.env.BASE_URL}${p.src}`;

const licenseName = (license: string): Bi =>
  license === "Public domain" ? { en: license, ja: "パブリックドメイン", fr: "Domaine public" } : { en: license, ja: license, fr: license };

function Credit({ photo }: { photo: Photo }) {
  const t = useT();
  return (
    <span className="photo-credit">
      <T en="Photo: " ja="写真：" fr="Photo : " />
      {photo.author}
      <T en=", " ja="、" fr=", " />
      {photo.licenseUrl ? (
        <a href={photo.licenseUrl} target="_blank" rel="noreferrer">
          {t(licenseName(photo.license))}
        </a>
      ) : (
        t(licenseName(photo.license))
      )}
      <T en=", via " ja="／出典：" fr=", via " />
      <a href={photo.sourceUrl} target="_blank" rel="noreferrer">
        Wikimedia Commons
      </a>
    </span>
  );
}

const IN_REAL_LIFE: Bi = { en: "In real life", ja: "本物を見てみよう", fr: "En vrai" };

export function RealPhotos({ ids, title = IN_REAL_LIFE }: { ids: readonly PhotoId[]; title?: Bi }) {
  const t = useT();
  const [open, setOpen] = useState<Photo | null>(null);
  const photos = ids.map((id) => {
    const p = PHOTOS.get(id);
    if (!p) throw new Error(`Photo "${id}" is in a manifest but was not fetched. Run: bun run photos`);
    return p;
  });

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <section className="photos" aria-label={t(title)}>
      <div className="photos-title">📷 {t(title)}</div>
      <div className={photos.length === 1 ? "photos-grid single" : "photos-grid"}>
        {photos.map((p) => (
          <figure key={p.id} className="photo">
            <motion.button
              type="button"
              className="photo-frame"
              onClick={() => setOpen(p)}
              whileHover={{ scale: 1.02 }}
              aria-label={t({ en: `Enlarge photo: ${p.alt.en}`, ja: `写真を拡大：${p.alt.ja}`, fr: `Agrandir la photo : ${t(p.alt)}` })}
            >
              <img src={url(p)} alt={t(p.alt)} width={p.width} height={p.height} loading="lazy" decoding="async" />
            </motion.button>
            <figcaption>
              {t(p.caption)}
              <Credit photo={p} />
            </figcaption>
          </figure>
        ))}
      </div>
      <AnimatePresence>
        {open && (
          <motion.div
            className="lightbox"
            role="dialog"
            aria-modal="true"
            aria-label={t(open.alt)}
            onClick={() => setOpen(null)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.figure
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              onClick={(e) => e.stopPropagation()}
            >
              <img src={url(open)} alt={t(open.alt)} />
              <figcaption>
                {t(open.caption)}
                <Credit photo={open} />
              </figcaption>
              <button type="button" className="btn lightbox-close" onClick={() => setOpen(null)}>
                <T en="Close" ja="閉じる" fr="Fermer" />
              </button>
            </motion.figure>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
