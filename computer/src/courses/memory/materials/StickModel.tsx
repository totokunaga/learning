import { useEffect, useRef, useState } from "react";
import { T, useLang, useT, type Bi } from "../../../i18n";
import { isFaded, type PartId, type Vec3 } from "./stick";
import { createStickScene, type StickScene } from "./stickScene";

type Side = "above" | "below" | "left" | "right";

/** A name shown next to a piece while the stick is apart. `at` is a point of the piece's box, as fractions of its size. */
export type StickLabel = { part: PartId; piece: number; at: Vec3; side: Side; text: Bi };

/** `onPick(null)` comes from a click on empty space. */
type Props = { apart: boolean; picked: PartId | null; onPick: (id: PartId | null) => void; labels: readonly StickLabel[] };

const GAP_PX = 3;
const EDGE_PX = 4;

/** Where a label's top left corner goes, from the point it names and the label's size. */
const OFFSET: Record<Side, (w: number, h: number) => [number, number]> = {
  above: (w, h) => [-w / 2, -h - GAP_PX],
  below: (w) => [-w / 2, GAP_PX],
  left: (w, h) => [-w - GAP_PX, -h / 2],
  right: (_, h) => [GAP_PX, -h / 2],
};

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(v, hi));

export default function StickModel({ apart, picked, onPick, labels }: Props) {
  const t = useT();
  const lang = useLang();
  const host = useRef<HTMLDivElement>(null);
  const scene = useRef<StickScene | null>(null);
  const labelEls = useRef<(HTMLSpanElement | null)[]>([]);
  const latest = useRef({ onPick, labels });
  latest.current = { onPick, labels };
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const placeLabels = () => {
      const s = scene.current;
      if (!s) return;
      const { w, h } = s.size();
      latest.current.labels.forEach((label, i) => {
        const el = labelEls.current[i];
        if (!el) return;
        const p = s.project(label.part, label.piece, label.at);
        const [dx, dy] = OFFSET[label.side](el.offsetWidth, el.offsetHeight);
        const x = clamp(p.x + dx, EDGE_PX, w - el.offsetWidth - EDGE_PX);
        const y = clamp(p.y + dy, EDGE_PX, h - el.offsetHeight - EDGE_PX);
        el.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
      });
    };
    try {
      scene.current = createStickScene(host.current!, { pick: (id) => latest.current.onPick(id), frame: placeLabels });
    } catch {
      setFailed(true);
      return;
    }
    return () => {
      scene.current?.dispose();
      scene.current = null;
    };
  }, []);

  useEffect(() => scene.current?.setApart(apart), [apart]);
  useEffect(() => scene.current?.setPicked(picked), [picked]);
  useEffect(() => scene.current?.refresh(), [lang]);

  if (failed)
    return (
      <p className="materials-stick-note">
        <T
          en="The 3D model needs WebGL, and this browser cannot use it. The part buttons below still work."
          ja="3Dモデルを表示するにはWebGLが必要ですが、このブラウザでは使えません。下の部品のボタンは使えます。"
          fr="Le modèle 3D a besoin de WebGL, que ce navigateur ne peut pas utiliser. Les boutons des pièces ci-dessous fonctionnent quand même."
        />
      </p>
    );

  return (
    <>
      <div ref={host} className="materials-stick-gl" />
      <div className={apart ? "materials-labels shown" : "materials-labels"} aria-hidden>
        {labels.map((label, i) => (
          <span
            key={i}
            ref={(el) => {
              labelEls.current[i] = el;
            }}
            className={isFaded(label.part, picked) ? "materials-label dim" : "materials-label"}
          >
            {t(label.text)}
          </span>
        ))}
      </div>
    </>
  );
}
