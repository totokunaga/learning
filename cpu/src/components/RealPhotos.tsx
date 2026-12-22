import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { PHOTOS, type PhotoId } from "../photos";
import type { PhotoMeta } from "../photos/types";

const url = (p: PhotoMeta) => `${import.meta.env.BASE_URL}${p.src}`;

function Credit({ photo }: { photo: PhotoMeta }) {
  return (
    <span className="photo-credit">
      Photo: {photo.author},{" "}
      {photo.licenseUrl ? (
        <a href={photo.licenseUrl} target="_blank" rel="noreferrer">
          {photo.license}
        </a>
      ) : (
        photo.license
      )}
      , via{" "}
      <a href={photo.sourceUrl} target="_blank" rel="noreferrer">
        Wikimedia Commons
      </a>
    </span>
  );
}

export function RealPhotos({ ids, title = "In real life" }: { ids: readonly PhotoId[]; title?: string }) {
  const [open, setOpen] = useState<PhotoMeta | null>(null);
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
    <section className="photos" aria-label={title}>
      <div className="photos-title">📷 {title}</div>
      <div className={photos.length === 1 ? "photos-grid single" : "photos-grid"}>
        {photos.map((p) => (
          <figure key={p.id} className="photo">
            <motion.button
              type="button"
              className="photo-frame"
              onClick={() => setOpen(p)}
              whileHover={{ scale: 1.02 }}
              aria-label={`Enlarge photo: ${p.alt}`}
            >
              <img src={url(p)} alt={p.alt} width={p.width} height={p.height} loading="lazy" decoding="async" />
            </motion.button>
            <figcaption>
              {p.caption}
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
            aria-label={open.alt}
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
              <img src={url(open)} alt={open.alt} />
              <figcaption>
                {open.caption}
                <Credit photo={open} />
              </figcaption>
              <button type="button" className="btn lightbox-close" onClick={() => setOpen(null)}>
                Close
              </button>
            </motion.figure>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
