import { useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useT } from "../i18n";
import { BIOS } from "../people/bios";
import { faceCrop } from "../people/face";
import { NO_PORTRAIT, PEOPLE, lifespan, type PersonId } from "../people/people";
import { portraitOf } from "../people/portrait";
import "./Who.css";

/** Pixels between the name and the card, and between the card and the edge of the window. */
const GAP = 8;
const MARGIN = 8;

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(v, hi));

/** Puts the card above the name when it fits there, else on the side with more room, and keeps it inside the window. */
function place(name: HTMLElement, card: HTMLElement) {
  const lines = name.getClientRects();
  const first = lines[0] ?? name.getBoundingClientRect();
  const last = lines[lines.length - 1] ?? first;
  const { width, height } = card.getBoundingClientRect();
  const vw = document.documentElement.clientWidth;
  const vh = document.documentElement.clientHeight;
  const above = height + GAP + MARGIN <= first.top || first.top > vh - last.bottom;
  const line = above ? first : last;
  return {
    left: clamp(line.left + line.width / 2 - width / 2, MARGIN, vw - width - MARGIN),
    top: clamp(above ? first.top - GAP - height : last.bottom + GAP, MARGIN, vh - height - MARGIN),
  };
}

/**
 * A person's name that opens a card with their portrait, life years, role and life story: `<Who id="robespierre">Robespierre</Who>`.
 * It opens on hover, on keyboard focus, and on tap, and Escape closes it. The card sits in `document.body`, so a
 * `Stage`'s `overflow: hidden` cannot clip it.
 */
export function Who({ id, children }: { id: PersonId; children: ReactNode }) {
  const t = useT();
  const cardId = useId();
  const name = useRef<HTMLSpanElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const pointer = useRef("mouse");
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState<{ left: number; top: number } | null>(null);

  const person = PEOPLE[id];
  const photo = portraitOf(person);
  const bio = t(BIOS[id]);

  useLayoutEffect(() => {
    if (!open) return setAt(null);
    const update = () => name.current && card.current && setAt(place(name.current, card.current));
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onDown = (e: PointerEvent) => !name.current?.contains(e.target as Node) && setOpen(false);
    update();
    // Capture, because scrolling any container under the window moves the name.
    window.addEventListener("scroll", update, { capture: true, passive: true });
    window.addEventListener("resize", update);
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("scroll", update, { capture: true });
      window.removeEventListener("resize", update);
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  return (
    <>
      <span
        ref={name}
        className="who"
        tabIndex={0}
        aria-describedby={open ? cardId : undefined}
        onPointerDown={(e) => (pointer.current = e.pointerType)}
        onPointerEnter={(e) => e.pointerType === "mouse" && setOpen(true)}
        onPointerLeave={(e) => e.pointerType === "mouse" && setOpen(false)}
        onFocus={(e) => e.currentTarget.matches(":focus-visible") && setOpen(true)}
        onBlur={() => setOpen(false)}
        onClick={() => pointer.current !== "mouse" && setOpen((o) => !o)}
        onKeyDown={(e) => {
          if (e.key !== "Enter" && e.key !== " ") return;
          e.preventDefault();
          setOpen((o) => !o);
        }}
      >
        {children}
      </span>
      {open &&
        createPortal(
          <div ref={card} id={cardId} role="tooltip" className="who-card" style={at ?? { visibility: "hidden" }}>
            <span className="who-frame" style={faceCrop(person)}>
              {photo ? (
                <img src={`${import.meta.env.BASE_URL}${photo.src}`} alt="" decoding="async" />
              ) : (
                <span className="who-none">{t(NO_PORTRAIT)}</span>
              )}
            </span>
            <span className="who-head">
              <strong className="who-name">{t(person.name)}</strong>
              <span className="who-years">{t(lifespan(person))}</span>
              <span className="who-role">{t(person.role)}</span>
            </span>
            {bio && <p className="who-bio">{bio}</p>}
          </div>,
          document.body,
        )}
    </>
  );
}
