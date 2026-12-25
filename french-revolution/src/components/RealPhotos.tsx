import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { PHOTOS, type PhotoId } from "../photos";
import type { Photo } from "../photos/types";
import { T, useT, type Bi } from "../i18n";

const url = (p: Photo) => `${import.meta.env.BASE_URL}${p.src}`;

const licenseName = (license: string): Bi =>
  license === "Public domain" ? { en: license, ja: "パブリックドメイン" } : { en: license, ja: license };

function Credit({ photo }: { photo: Photo }) {
  const t = useT();
  return (
    <span className="photo-credit">
      <T en="Image: " ja="画像：" />
      {photo.author}
      <T en=", " ja="、" />
      {photo.licenseUrl ? (
        <a href={photo.licenseUrl} target="_blank" rel="noreferrer">
          {t(licenseName(photo.license))}
        </a>
      ) : (
        t(licenseName(photo.license))
      )}
      <T en=", via " ja="／出典：" />
      <a href={photo.sourceUrl} target="_blank" rel="noreferrer">
        Wikimedia Commons
      </a>
    </span>
  );
}

const IN_REAL_LIFE: Bi = { en: "In real life", ja: "本物を見てみよう" };

export function RealPhotos({ ids, title = IN_REAL_LIFE }: { ids: readonly PhotoId[]; title?: Bi }) {
  const t = useT();
  const [open, setOpen] = useState<Photo | null>(null);
  const photos = ids.flatMap((id) => {
    const p = PHOTOS.get(id);
    if (!p) console.error(`Photo "${id}" is in a manifest but was not fetched. Run: bun run photos`);
    return p ? [p] : [];
  });
  if (!photos.length) return null;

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
              aria-label={t({ en: `Enlarge image: ${p.alt.en}`, ja: `画像を拡大：${p.alt.ja}` })}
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
      <Lightbox photo={open} onClose={() => setOpen(null)} />
    </section>
  );
}

/** A photo shown full size over the page with its caption and credit. Escape, a click outside, or Close calls `onClose`. */
export function Lightbox({ photo, onClose }: { photo: Photo | null; onClose: () => void }) {
  const t = useT();
  useEffect(() => {
    if (!photo) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [photo, onClose]);

  return (
    <AnimatePresence>
      {photo && (
        <motion.div
          className="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={t(photo.alt)}
          onClick={onClose}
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
            <img src={url(photo)} alt={t(photo.alt)} />
            <figcaption>
              {t(photo.caption)}
              <Credit photo={photo} />
            </figcaption>
            <button type="button" className="btn lightbox-close" onClick={onClose}>
              <T en="Close" ja="閉じる" />
            </button>
          </motion.figure>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
