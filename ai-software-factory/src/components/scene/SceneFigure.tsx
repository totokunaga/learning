import { useEffect, useRef, useState } from "react";
import { motion, MotionConfig, useInView, useReducedMotion } from "motion/react";
import { useLang, useT, type Bi } from "../../i18n";
import { Steady } from "../ui";
import { beatMs, LABEL_SIZE, labelY, posesAt, WIDTH, type Mark, type Picture, type Poses, type Scene } from "./scene";
import { SHAPES } from "./shapes";
import "./scene.css";

const MARK: Readonly<Record<Mark, string>> = { pass: "✓", fail: "✕", ask: "?" };

/** Draws one moment. When `poses` changes, everything glides to its new place. */
export function ScenePicture({ picture, poses, label }: { picture: Picture; poses: Poses; label: Bi }) {
  const t = useT();
  return (
    <svg className="scene-picture" viewBox={`0 0 ${WIDTH} ${picture.height}`} role="img" aria-label={t(label)}>
      {picture.zones?.map((z) => (
        <g key={z.label.en} className="scene-zone">
          <rect x={z.x} y={z.y} width={z.w} height={z.h} rx="8" />
          <text x={z.x + 8} y={z.y + 15} fontSize={LABEL_SIZE}>
            {t(z.label)}
          </text>
        </g>
      ))}
      {picture.tracks?.map((p) => <line key={p.join()} className="scene-track" x1={p[0]} y1={p[1]} x2={p[2]} y2={p[3]} />)}
      {picture.props.map(({ id, shape, size, delay = 0 }) => {
        const pose = poses[id]!;
        return (
          <motion.g key={id} initial={false} animate={{ x: pose.x, y: pose.y, opacity: pose.shown ? 1 : 0 }} transition={{ duration: 0.8, ease: "easeInOut", delay }}>
            <g className={`scene-prop ${pose.tone}`} style={{ transitionDelay: `${delay}s` }}>
              <path d={SHAPES[shape]} fillRule="evenodd" transform={`translate(${-size / 2} ${-size / 2}) scale(${size / 24})`} />
              {pose.mark && (
                <g className={`scene-mark ${pose.mark}`} transform={`translate(${size / 2} ${-size / 2 + 1})`}>
                  <circle r="7" />
                  <text y="3.6" fontSize="10" textAnchor="middle">
                    {MARK[pose.mark]}
                  </text>
                </g>
              )}
              {pose.label && (
                <text className="scene-label" y={labelY(size)} fontSize={LABEL_SIZE} textAnchor="middle">
                  {t(pose.label)}
                </text>
              )}
            </g>
          </motion.g>
        );
      })}
    </svg>
  );
}

/**
 * A short animated picture with a caption for each beat. It plays once when the reader reaches it, then stays on the last beat.
 * With reduced motion it waits on the first beat, and the reader steps through.
 */
export function SceneFigure({ scene }: { scene: Scene }) {
  const t = useT();
  const lang = useLang();
  const reduced = useReducedMotion();
  const figure = useRef<HTMLElement>(null);
  const inView = useInView(figure, { amount: 0.6 });
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(!reduced);
  const last = scene.beats.length - 1;
  const running = playing && inView && at < last;

  useEffect(() => {
    if (!running) return;
    const id = window.setTimeout(() => setAt(at + 1), beatMs(scene.beats[at]!.caption, lang));
    return () => window.clearTimeout(id);
  }, [running, at, lang, scene]);

  const go = (to: number) => {
    setPlaying(false);
    setAt(to);
  };
  const ended = at === last;
  const play = ended ? { en: "Play again", ja: "もう一度見る" } : playing ? { en: "Pause", ja: "一時停止" } : { en: "Play", ja: "再生" };

  return (
    <MotionConfig reducedMotion="user">
      <figure className="scene" ref={figure}>
        <div className="scene-title">{t(scene.title)}</div>
        <ScenePicture picture={scene} poses={posesAt(scene, at)} label={scene.title} />
        <figcaption aria-live={playing ? "off" : "polite"}>
          <Steady all={scene.beats.map((b) => t(b.caption))}>{t(scene.beats[at]!.caption)}</Steady>
        </figcaption>
        <div className="scene-controls">
          <button
            type="button"
            className="btn scene-play"
            onClick={() => {
              if (ended) setAt(0);
              setPlaying(ended || !playing);
            }}
          >
            <span aria-hidden>{ended ? "↻" : playing ? "❚❚" : "▶"}</span> {t(play)}
          </button>
          <button type="button" className="btn" disabled={at === 0} onClick={() => go(at - 1)} aria-label={t({ en: "Previous step", ja: "前の場面" })}>
            ◀
          </button>
          <button type="button" className="btn scene-next" disabled={ended} onClick={() => go(at + 1)} aria-label={t({ en: "Next step", ja: "次の場面" })}>
            ▶
          </button>
          <span className="scene-count mono">
            {at + 1} / {scene.beats.length}
          </span>
        </div>
      </figure>
    </MotionConfig>
  );
}
