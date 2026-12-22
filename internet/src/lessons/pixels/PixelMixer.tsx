import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { T, useT, type Bi } from "../../i18n";
import { CHANNELS, cssColor, hexByte, matches, TARGETS, type Channel, type Rgb, type Target } from "./screen";

const TARGET_ORDER = Object.keys(TARGETS) as Target[];
const TARGET_NAMES: Readonly<Record<Target, Bi>> = {
  yellow: { en: "yellow", ja: "黄色" },
  cyan: { en: "cyan", ja: "水色（シアン）" },
  magenta: { en: "magenta", ja: "赤紫（マゼンタ）" },
  orange: { en: "orange", ja: "オレンジ" },
  gray: { en: "gray", ja: "灰色" },
  white: { en: "white", ja: "白" },
};
const CHANNEL: Readonly<Record<Channel, { name: Bi; color: string }>> = {
  r: { name: { en: "Red", ja: "赤" }, color: "#ff3b3b" },
  g: { name: { en: "Green", ja: "緑" }, color: "#2bd94a" },
  b: { name: { en: "Blue", ja: "青" }, color: "#3b6bff" },
};

type Kind = "oled" | "lcd";
/** An LCD's closed liquid crystal still lets a little backlight through. */
const LCD_LEAK = 0.04;

function CrossSection({ rgb, kind }: { rgb: Rgb; kind: Kind }) {
  const t = useT();
  return (
    <svg viewBox="0 0 300 210" className="pixels-cross" role="img" aria-label={t({ en: "How one pixel makes light", ja: "1つの画素が光をつくるしくみ" })}>
      <defs>
        <filter id="pixels-glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
      </defs>
      {CHANNELS.map((c, k) => {
        const x = 30 + k * 90;
        const v = rgb[c] / 255;
        const out = kind === "oled" ? v : Math.max(v, LCD_LEAK);
        const color = CHANNEL[c].color;
        return (
          <g key={c}>
            {[0, 1, 2].map((r) => (
              <motion.line
                key={r}
                x1={x + 15 + r * 15}
                x2={x + 15 + r * 15}
                y1={kind === "oled" ? 96 : 76}
                y2={8}
                stroke={color}
                strokeWidth={3}
                strokeLinecap="round"
                initial={false}
                animate={{ opacity: out }}
              />
            ))}
            {kind === "oled" ? (
              <>
                <motion.rect x={x - 4} y={96} width={68} height={34} rx={8} fill={color} filter="url(#pixels-glow)" initial={false} animate={{ opacity: v * 0.9 }} />
                <rect x={x} y={100} width={60} height={26} rx={5} fill={color} opacity={0.15 + 0.85 * v} />
                <rect x={x} y={134} width={60} height={10} rx={2} className="pixels-electrode" />
                <text x={x + 30} y={162} textAnchor="middle" className="pixels-cross-value">
                  {rgb[c]}
                </text>
              </>
            ) : (
              <>
                <rect x={x} y={78} width={60} height={14} rx={2} fill={color} opacity={0.85} />
                <rect x={x} y={100} width={60} height={22} rx={2} className="pixels-crystal" />
                <motion.rect x={x} y={100} height={22} rx={2} className="pixels-shutter" initial={false} animate={{ width: 30 * (1 - v) }} />
                <motion.rect y={100} height={22} rx={2} className="pixels-shutter" initial={false} animate={{ x: x + 30 + 30 * v, width: 30 * (1 - v) }} />
                <text x={x + 30} y={145} textAnchor="middle" className="pixels-cross-value">
                  {rgb[c]}
                </text>
              </>
            )}
          </g>
        );
      })}
      {kind === "oled" ? (
        <text x={150} y={196} textAnchor="middle" className="pixels-cross-label">
          {t({ en: "Each subpixel makes its own light", ja: "サブピクセルが1つずつ自分で光る" })}
        </text>
      ) : (
        <>
          <rect x={20} y={156} width={260} height={18} rx={4} className="pixels-backlight" />
          <text x={150} y={169} textAnchor="middle" className="pixels-backlight-label">
            {t({ en: "backlight, always on", ja: "バックライト（いつも点灯）" })}
          </text>
          <text x={150} y={196} textAnchor="middle" className="pixels-cross-label">
            {t({ en: "Liquid crystal sets how much light passes", ja: "液晶が、通す光の量を決める" })}
          </text>
        </>
      )}
    </svg>
  );
}

export function PixelMixer() {
  const t = useT();
  const [rgb, setRgb] = useState<Rgb>({ r: 255, g: 128, b: 0 });
  const [kind, setKind] = useState<Kind>("oled");
  const [goal, setGoal] = useState(0);
  const target = TARGET_ORDER[goal % TARGET_ORDER.length]!;
  const hit = matches(rgb, TARGETS[target]);

  return (
    <>
      <div className="pixels-mixer">
        <div className="pixels-mixer-controls">
          {CHANNELS.map((c) => (
            <label key={c} className={`pixels-slider ${c}`}>
              <span style={{ color: CHANNEL[c].color }}>{t(CHANNEL[c].name)}</span>
              <input type="range" min={0} max={255} value={rgb[c]} style={{ accentColor: CHANNEL[c].color }} onChange={(e) => setRgb({ ...rgb, [c]: Number(e.target.value) })} />
              <span className="mono">{rgb[c]}</span>
            </label>
          ))}
          <div className="pixels-bytes">
            <div className="pixels-bytes-title">
              <T en="In the frame buffer: 3 bytes" ja="フレームバッファの中：3バイト" />
            </div>
            <div className="pixels-byte-row">
              {CHANNELS.map((c) => (
                <span key={c} className="pixels-byte" style={{ borderColor: CHANNEL[c].color }}>
                  <b className="mono">{hexByte(rgb[c])}</b>
                  <span className="mono">{rgb[c].toString(2).padStart(8, "0")}</span>
                </span>
              ))}
            </div>
          </div>
        </div>
        <div className="pixels-mixer-out">
          <div className="pixels-swatch-row">
            <div className="pixels-swatch-wrap">
              <div className="pixels-swatch" style={{ background: cssColor(rgb) }} />
              <span>
                <T en="Your color" ja="つくった色" />
              </span>
            </div>
            <div className="pixels-swatch-wrap">
              <div className={hit ? "pixels-swatch goal hit" : "pixels-swatch goal"} style={{ background: cssColor(TARGETS[target]) }} />
              <span>
                <T en={`Goal: ${TARGET_NAMES[target].en}`} ja={`目標：${TARGET_NAMES[target].ja}`} />
              </span>
            </div>
          </div>
          <AnimatePresence mode="wait">
            <motion.p key={`${target}-${hit}`} className={hit ? "pixels-goal-note hit" : "pixels-goal-note"} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              {hit
                ? t({ en: `Matched ${TARGET_NAMES[target].en}!`, ja: `${TARGET_NAMES[target].ja}ができました！` })
                : t({ en: "Move the sliders until your color matches the goal.", ja: "スライダーを動かして、目標の色に合わせましょう。" })}
            </motion.p>
          </AnimatePresence>
          <button type="button" className={hit ? "btn primary" : "btn"} onClick={() => setGoal(goal + 1)}>
            <T en="Next goal" ja="次の目標" />
          </button>
        </div>
      </div>

      <div className="pixels-kind">
        <div className="pixels-pills" role="radiogroup" aria-label={t({ en: "Screen type", ja: "画面の種類" })}>
          {(["oled", "lcd"] as const).map((k) => (
            <button key={k} type="button" role="radio" aria-checked={k === kind} className={k === kind ? "pixels-pill on" : "pixels-pill"} onClick={() => setKind(k)}>
              {k === "oled" ? t({ en: "OLED", ja: "有機EL（OLED）" }) : t({ en: "LCD", ja: "液晶（LCD）" })}
            </button>
          ))}
        </div>
        <div className="pixels-cross-frame">
          <CrossSection rgb={rgb} kind={kind} />
        </div>
      </div>
    </>
  );
}
