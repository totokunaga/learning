import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useTicker } from "../../components/ui";
import { T, useT, type Bi } from "../../i18n";
import { TRIP } from "../shared/trip";
import {
  applyKey,
  BOARD,
  centroid,
  changedCount,
  crossing,
  GRID,
  KEYS,
  keyAt,
  keyCenter,
  senseGrid,
  tapsFor,
  type Key,
  type Point,
} from "./keyboard";

type Tap = {
  readonly n: number;
  readonly finger: Point;
  readonly grid: number[][];
  readonly reported: Point | null;
  readonly key: Key | null;
};

const DEMO_TEXT = TRIP.host;

/** The keys that are not letters: what is printed on them, and what the pipeline calls them. */
const WIDE: Record<"space" | "backspace" | "enter", { readonly label: Bi; readonly name: Bi }> = {
  space: { label: { en: "space", ja: "空白" }, name: { en: "space", ja: "空白" } },
  backspace: { label: { en: "⌫", ja: "⌫" }, name: { en: "backspace", ja: "削除" } },
  enter: { label: { en: "Enter", ja: "エンター" }, name: { en: "Enter", ja: "エンター" } },
};

const ROWS = Array.from({ length: GRID.rows }, (_, r) => r);
const COLS = Array.from({ length: GRID.cols }, (_, c) => c);

function keyName(k: Key | null): Bi {
  if (!k) return { en: "no key there", ja: "キーなし" };
  if (k.action.kind === "char") return { en: `"${k.action.char}" key`, ja: `「${k.action.char}」キー` };
  return { en: `${WIDE[k.action.kind].name.en} key`, ja: `${WIDE[k.action.kind].name.ja}キー` };
}

export function TouchKeyboard({ onEnter }: { onEnter: (text: string) => void }) {
  const t = useT();
  const svg = useRef<SVGSVGElement>(null);
  const [text, setText] = useState("");
  const [tap, setTap] = useState<Tap | null>(null);
  const [sent, setSent] = useState<string | null>(null);
  const [demo, setDemo] = useState<{ points: readonly Point[]; i: number } | null>(null);

  const press = (finger: Point) => {
    const grid = senseGrid(finger);
    const reported = centroid(grid);
    const key = reported && keyAt(reported);
    setTap((prev) => ({ n: (prev?.n ?? 0) + 1, finger, grid, reported, key }));
    if (key?.action.kind === "enter") {
      if (text.trim() !== "") {
        setSent(text);
        onEnter(text);
      }
      return;
    }
    setSent(null);
    setText((s) => applyKey(s, key));
  };

  useTicker(demo !== null, 520, () => {
    if (!demo) return;
    const p = demo.points[demo.i];
    if (!p) return setDemo(null);
    press(p);
    setDemo({ ...demo, i: demo.i + 1 });
  });

  const fromPointer = (e: PointerEvent<SVGSVGElement>) => {
    const m = svg.current?.getScreenCTM();
    if (!m) return;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    setDemo(null);
    press({ x: p.x, y: p.y });
  };

  const fromKeyboard = (e: KeyboardEvent<SVGSVGElement>) => {
    const id = e.key === "Enter" ? "enter" : e.key === "Backspace" ? "backspace" : e.key === " " ? "space" : e.key.toLowerCase();
    const k = KEYS.find((key) => key.id === id);
    if (!k) return;
    e.preventDefault();
    setDemo(null);
    press(keyCenter(k));
  };

  const startDemo = () => {
    setText("");
    setSent(null);
    setDemo({ points: tapsFor(DEMO_TEXT), i: 0 });
  };

  const changed = tap ? changedCount(tap.grid) : 0;

  return (
    <>
      <div className="enter-bar" aria-live="polite">
        <span className="enter-bar-icon" aria-hidden>
          🔍
        </span>
        {text === "" ? (
          <span className="enter-bar-placeholder">{t({ en: "Search or type a web address", ja: "検索またはURLを入力" })}</span>
        ) : (
          <span className="enter-bar-text mono">
            {text.slice(0, -1)}
            <motion.span
              key={text.length}
              className="enter-bar-new"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.45, duration: 0.2 }}
            >
              {text.slice(-1)}
            </motion.span>
          </span>
        )}
        <span className="enter-caret" aria-hidden />
      </div>

      <svg
        ref={svg}
        className="enter-kb"
        viewBox={`0 0 ${BOARD.width} ${BOARD.height}`}
        tabIndex={0}
        role="application"
        aria-label={t({
          en: "Phone keyboard. Tap a key, or type on your own keyboard.",
          ja: "スマホのキーボード。キーをタップするか、手元のキーボードで入力してください。",
        })}
        onPointerDown={fromPointer}
        onKeyDown={fromKeyboard}
      >
        <rect className="enter-kb-glass" x={0} y={0} width={BOARD.width} height={BOARD.height} rx={12} />
        {KEYS.map((k) => {
          const hit = tap?.key?.id === k.id;
          return (
            <g key={k.id} className={hit ? "enter-key hit" : "enter-key"}>
              <rect x={k.x} y={k.y} width={k.w} height={k.h} rx={6} />
              {hit && (
                <motion.rect
                  key={tap!.n}
                  className="enter-key-flash"
                  x={k.x}
                  y={k.y}
                  width={k.w}
                  height={k.h}
                  rx={6}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: [0, 1, 0.55] }}
                  transition={{ delay: 0.35, duration: 0.5 }}
                />
              )}
              <text
                x={k.x + k.w / 2}
                y={k.y + k.h / 2 + 6}
                textAnchor="middle"
                className={k.action.kind === "char" ? "enter-key-label" : "enter-key-label small"}
              >
                {k.action.kind === "char" ? k.action.char : t(WIDE[k.action.kind].label)}
              </text>
            </g>
          );
        })}

        <g className="enter-wires" aria-hidden>
          {COLS.map((c) => (
            <line key={`c${c}`} x1={crossing(0, c).x} x2={crossing(0, c).x} y1={2} y2={BOARD.height - 2} />
          ))}
          {ROWS.map((r) => (
            <line key={`r${r}`} y1={crossing(r, 0).y} y2={crossing(r, 0).y} x1={2} x2={BOARD.width - 2} />
          ))}
        </g>

        <AnimatePresence>
          {tap && (
            <motion.g key={tap.n} aria-hidden initial={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.3 } }}>
              <g className="enter-finger">
                <motion.circle
                  cx={tap.finger.x}
                  cy={tap.finger.y}
                  initial={{ r: 30, opacity: 0 }}
                  animate={{ r: 21, opacity: [0, 0.55, 0.25] }}
                  transition={{ duration: 0.5 }}
                />
              </g>
              <g className="enter-cells">
                {tap.grid.flatMap((cells, r) =>
                  cells.map((v, c) =>
                    v > 0 ? (
                      <motion.circle
                        key={`${r}-${c}`}
                        cx={crossing(r, c).x}
                        cy={crossing(r, c).y}
                        initial={{ r: 0, opacity: 0 }}
                        animate={{ r: 2 + 6 * v, opacity: 0.35 + 0.65 * v }}
                        transition={{ duration: 0.25, delay: 0.08 }}
                      />
                    ) : null,
                  ),
                )}
              </g>
              {tap.reported && (
                <g className="enter-aim">
                  <motion.g
                    initial={{ opacity: 0, scale: 1.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.25, duration: 0.25 }}
                    style={{ transformBox: "fill-box", transformOrigin: "center" }}
                  >
                    <circle cx={tap.reported.x} cy={tap.reported.y} r={6} />
                    <line x1={tap.reported.x - 11} x2={tap.reported.x + 11} y1={tap.reported.y} y2={tap.reported.y} />
                    <line x1={tap.reported.x} x2={tap.reported.x} y1={tap.reported.y - 11} y2={tap.reported.y + 11} />
                  </motion.g>
                </g>
              )}
            </motion.g>
          )}
        </AnimatePresence>
      </svg>

      <ol className="enter-pipe" aria-live="polite">
        {[
          {
            label: { en: "Finger", ja: "指" },
            value: tap ? { en: "touches the glass", ja: "ガラスにふれた" } : { en: "waiting", ja: "待機中" },
          },
          {
            label: { en: "Sensor grid", ja: "センサーの格子" },
            value: tap ? { en: `${changed} ${changed === 1 ? "crossing" : "crossings"} changed`, ja: `${changed}か所の交点が変化` } : { en: "no change", ja: "変化なし" },
          },
          {
            label: { en: "Touch controller", ja: "タッチコントローラー" },
            value: tap?.reported
              ? {
                  en: `reports (${Math.round(tap.reported.x)}, ${Math.round(tap.reported.y)})`,
                  ja: `(${Math.round(tap.reported.x)}, ${Math.round(tap.reported.y)}) を報告`,
                }
              : { en: "nothing to report", ja: "報告なし" },
          },
          { label: { en: "Keyboard map", ja: "キーの配置表" }, value: tap ? keyName(tap.key) : { en: "no key yet", ja: "まだキーなし" } },
        ].map((s, i) => (
          <li key={s.label.en} className={tap ? "enter-pipe-step on" : "enter-pipe-step"}>
            <span className="enter-pipe-label">{t(s.label)}</span>
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={tap?.n ?? 0}
                className="enter-pipe-value"
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ delay: 0.12 * i, duration: 0.2 }}
              >
                {t(s.value)}
              </motion.span>
            </AnimatePresence>
          </li>
        ))}
      </ol>

      <div className="controls">
        <button type="button" className="btn primary" onClick={demo ? () => setDemo(null) : startDemo}>
          {demo ? <T en="⏸ Pause" ja="⏸ 一時停止" /> : <T en={`▶ Type ${DEMO_TEXT} for me`} ja={`▶ ${DEMO_TEXT} を自動で入力`} />}
        </button>
        <button
          type="button"
          className="btn"
          onClick={() => {
            setDemo(null);
            setText("");
            setTap(null);
            setSent(null);
          }}
        >
          <T en="Clear" ja="消す" />
        </button>
      </div>
      <p className="enter-caption" aria-live="polite">
        {sent !== null ? (
          <T
            en={
              <>
                You pressed Enter, so the keyboard handed <code>{sent}</code> to the browser. The next stage shows how the browser reads it.
              </>
            }
            ja={
              <>
                エンターを押したので、キーボードが <code>{sent}</code>{" "}
                をブラウザにわたしました。ブラウザがこれをどう読むかは、次のステージで見られます。
              </>
            }
          />
        ) : tap ? (
          tap.key ? (
            <T
              en="The glass never felt which key you meant. It only felt where your finger was, and the keyboard map turned that point into a key."
              ja="ガラスが感じたのは、どのキーをねらったかではなく、指の位置だけです。その点を、キーの配置表がキーに変えました。"
            />
          ) : (
            <T
              en="The controller found a point, but no key is drawn there, so nothing was typed."
              ja="コントローラーは点を見つけましたが、そこにキーがなかったので、何も入力されませんでした。"
            />
          )
        ) : (
          <T
            en="Tap any key. Watch which crossings of the grid change under your finger."
            ja="どれかのキーをタップしてみましょう。指の下で、格子のどの交点が変化するかを見てください。"
          />
        )}
      </p>
    </>
  );
}
