import { useState } from "react";
import { motion } from "motion/react";
import { T, useT } from "../../i18n";
import { PAGE_HTML } from "../shared/trip";
import { BODY_MARGIN, layout, type Block } from "./layout";
import { textInside, tokenize } from "./parse";

const TOKENS = tokenize(PAGE_HTML);
const TITLE = textInside(TOKENS, "title");
const H1 = textInside(TOKENS, "h1");

const MODES = [
  { id: "boxes", name: { en: "Layout: boxes", ja: "レイアウト：箱" } },
  { id: "paint", name: { en: "Paint: pixels", ja: "描画：色をぬる" } },
] as const;
type Mode = (typeof MODES)[number]["id"];

/** The SVG is drawn in CSS pixels, so a 360px wide screen is 360 units wide. */
const VIEW_W = 440;
const SCREEN_X = (VIEW_W - 412) / 2;
const SCREEN_Y = 34;

export function LayoutPaint() {
  const t = useT();
  const [width, setWidth] = useState(360);
  const [fontSize, setFontSize] = useState(16);
  const [mode, setMode] = useState<Mode>("boxes");
  const [para, setPara] = useState(() => textInside(TOKENS, "p"));
  const blocks: readonly Block[] = [
    { tag: "h1", text: H1 },
    { tag: "p", text: para },
  ];
  const { boxes, height } = layout(blocks, { width, fontSize });
  const screenH = Math.max(220, Math.ceil(height) + 16);
  const viewH = SCREEN_Y + screenH + 14;

  return (
    <>
      <div className="render-sliders">
        <label className="render-slider">
          <span>
            <T en="Screen width" ja="画面の幅" />
          </span>
          <input type="range" min={120} max={412} value={width} onChange={(e) => setWidth(Number(e.target.value))} />
          <span className="mono">{width}px</span>
        </label>
        <label className="render-slider">
          <span>
            <T en="Font size" ja="文字の大きさ" />
          </span>
          <input type="range" min={10} max={32} value={fontSize} onChange={(e) => setFontSize(Number(e.target.value))} />
          <span className="mono">{fontSize}px</span>
        </label>
        <label className="render-para">
          <span>
            <T en="Text inside <p>" ja="<p> の中の文字" />
          </span>
          <input type="text" value={para} maxLength={80} onChange={(e) => setPara(e.target.value)} />
        </label>
      </div>
      <div className="render-pills" role="radiogroup" aria-label={t({ en: "Step", ja: "段階" })}>
        {MODES.map((m) => (
          <button key={m.id} type="button" role="radio" aria-checked={m.id === mode} className={m.id === mode ? "render-pill on" : "render-pill"} onClick={() => setMode(m.id)}>
            {t(m.name)}
          </button>
        ))}
      </div>

      <div className="render-phone-frame">
        <svg viewBox={`0 0 ${VIEW_W} ${viewH}`} className="render-phone" role="img" aria-label={t({ en: "The page laid out on a phone screen", ja: "スマホの画面にレイアウトしたページ" })}>
          <g className="render-tab">
            <rect x={SCREEN_X} y={4} width={Math.min(width, 160)} height={26} rx={7} />
            <text x={SCREEN_X + 10} y={22}>
              {TITLE}
            </text>
          </g>
          <text x={SCREEN_X + Math.min(width, 160) + 8} y={22} className="render-tab-note">
            {t({ en: "← <title> goes here, not on the page", ja: "← <title> はページではなくここ" })}
          </text>
          <g className="render-screen">
            <rect x={SCREEN_X} y={SCREEN_Y} width={width} height={screenH} />
          </g>
          <svg x={SCREEN_X} y={SCREEN_Y} width={width} height={screenH} overflow="visible">
            {mode === "boxes" && (
              <g className="render-body-box">
                <rect x={BODY_MARGIN} y={BODY_MARGIN} width={width - 2 * BODY_MARGIN} height={Math.max(0, height - 2 * BODY_MARGIN)} />
                <text x={BODY_MARGIN + 4} y={BODY_MARGIN + 12}>
                  {"<body>"}
                </text>
              </g>
            )}
            {boxes.map((b, i) => (
              <g key={i}>
                {mode === "boxes" ? (
                  <g className={`render-box ${b.tag}${b.overflow ? " overflow" : ""}`}>
                    <rect x={b.x} y={b.y} width={b.width} height={b.height} />
                    <text x={b.x + 4} y={b.y + b.height / 2 + 5}>
                      {`${b.tag}  ${Math.round(b.width)} × ${Math.round(b.height)}`}
                    </text>
                  </g>
                ) : (
                  <motion.g className={`render-ink ${b.tag}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4, delay: i * 0.15 }}>
                    {b.lines.map((l, k) => (
                      <text key={k} x={b.x} y={l.y + b.fontSize * 0.95} fontSize={b.fontSize}>
                        {l.text}
                      </text>
                    ))}
                  </motion.g>
                )}
              </g>
            ))}
          </svg>
          {mode === "paint" && boxes.some((b) => b.overflow) && (
            <text x={SCREEN_X + 4} y={viewH - 2} className="render-warn">
              {t({ en: "A word too long for the line sticks out", ja: "行に入りきらない単語がはみ出しています" })}
            </text>
          )}
        </svg>
      </div>
      <div className="render-stats">
        {boxes.map((b, i) => (
          <span key={i} className={b.overflow ? "render-stat overflow" : "render-stat"}>
            <code>{`<${b.tag}>`}</code>{" "}
            {t({
              en: `${b.lines.length} ${b.lines.length === 1 ? "line" : "lines"}, ${b.fontSize}px text, top at ${Math.round(b.y)}px`,
              ja: `${b.lines.length}行、文字${b.fontSize}px、上端は${Math.round(b.y)}px`,
            })}
          </span>
        ))}
      </div>
    </>
  );
}
