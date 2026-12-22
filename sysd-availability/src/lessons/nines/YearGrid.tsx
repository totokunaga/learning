import { useState } from "react";
import { motion } from "motion/react";
import { useT, type Bi } from "../../i18n";
import { downtimeSeconds } from "../shared/availability";
import { durationText, percentText } from "../shared/format";
import { downCells, paint, RUNGS, ZOOM_ORDER, ZOOMS, zoomToSee, type Zoom } from "./nines";

const MONTH_DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const MONTHS: readonly Bi[] = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].map((en, i) => ({
  en,
  ja: `${i + 1}月`,
}));

const ZOOM_TEXT: Record<Zoom, { button: Bi; cell: Bi; whole: Bi }> = {
  year: {
    button: { en: "The whole year", ja: "1年全体" },
    cell: { en: "day", ja: "日" },
    whole: { en: "Each square is one day.", ja: "1マスが1日です。" },
  },
  day: {
    button: { en: "Zoom in: January 1", ja: "拡大：1月1日" },
    cell: { en: "hour", ja: "時間" },
    whole: { en: "Each square is one hour of January 1.", ja: "1マスが、1月1日の1時間です。" },
  },
  hour: {
    button: { en: "Zoom in: its first hour", ja: "拡大：最初の1時間" },
    cell: { en: "minute", ja: "分" },
    whole: { en: "Each square is one minute of the first hour of the year.", ja: "1マスが、1年の最初の1時間のうちの1分です。" },
  },
};

const S = 14;
const GAP = 2;
/** Tall enough for every zoom, so the stage keeps its height when zooming. */
const HEIGHT = 184;

/** Where each cell sits: the year view is a calendar with one row per month. */
function layout(zoom: Zoom): { x: number; y: number; w: number; h: number }[] {
  if (zoom === "year") {
    const out: { x: number; y: number; w: number; h: number }[] = [];
    MONTH_DAYS.forEach((n, m) => {
      for (let d = 0; d < n; d++) out.push({ x: 38 + d * S, y: m * S, w: S - GAP, h: S - GAP });
    });
    return out;
  }
  const cols = zoom === "day" ? 8 : 12;
  const size = (31 * S) / cols;
  return Array.from({ length: ZOOMS[zoom].cells }, (_, i) => ({
    x: 38 + (i % cols) * size,
    y: Math.floor(i / cols) * size,
    w: size - GAP * 2,
    h: size - GAP * 2,
  }));
}

function caption(a: number, zoom: Zoom): Bi {
  const n = downCells(a, zoom);
  const cells = ZOOMS[zoom].cells;
  const cell = ZOOM_TEXT[zoom].cell;
  const total = durationText(downtimeSeconds(a, "year"));
  const amount = n >= 10 ? n.toFixed(0) : n >= 1 ? n.toFixed(1) : n.toFixed(n >= 0.01 ? 2 : 4);
  const better = zoomToSee(a);
  const lead: Bi = {
    en: `At ${percentText(a)}, the year's downtime adds up to ${total.en}.`,
    ja: `${percentText(a)}なら、1年の停止時間は合わせて${total.ja}です。`,
  };
  const body: Bi =
    n > cells
      ? {
          en: `It fills all ${cells} squares here and keeps going past them.`,
          ja: `ここにある${cells}マスをすべてぬりつぶし、さらにその先まで続きます。`,
        }
      : n >= 1
        ? { en: `That fills ${amount} ${cell.en} squares.`, ja: `ぬられるのは${amount}マス分（${amount}${cell.ja}）です。` }
        : {
            en: `That covers ${amount} of one ${cell.en} square, a sliver you can hardly see.${ZOOM_ORDER.indexOf(better) > ZOOM_ORDER.indexOf(zoom) ? " Zoom in." : ""}`,
            ja: `ぬられるのは1マスの${amount}倍だけで、ほとんど見えません。${ZOOM_ORDER.indexOf(better) > ZOOM_ORDER.indexOf(zoom) ? "拡大してみましょう。" : ""}`,
          };
  return { en: `${lead.en} ${body.en}`, ja: `${lead.ja}${body.ja}` };
}

export function YearGrid() {
  const t = useT();
  const [picked, setPicked] = useState(1);
  const [zoom, setZoom] = useState<Zoom>("year");
  const a = RUNGS[picked]!;
  const fills = paint(a, zoom);
  const cells = layout(zoom);

  return (
    <>
      <div className="nn-pills" role="radiogroup" aria-label={t({ en: "Availability", ja: "可用性" })}>
        {RUNGS.map((r, i) => (
          <button key={r} type="button" role="radio" aria-checked={i === picked} className={i === picked ? "nn-pill num on" : "nn-pill num"} onClick={() => setPicked(i)}>
            {percentText(r)}
          </button>
        ))}
      </div>
      <div className="nn-pills" role="radiogroup" aria-label={t({ en: "Zoom", ja: "拡大" })}>
        {ZOOM_ORDER.map((z) => (
          <button key={z} type="button" role="radio" aria-checked={z === zoom} className={z === zoom ? "nn-pill zoom on" : "nn-pill zoom"} onClick={() => setZoom(z)}>
            {t(ZOOM_TEXT[z].button)}
          </button>
        ))}
      </div>

      <div className="nn-year-frame">
        <motion.svg
          key={zoom}
          viewBox={`0 -2 ${38 + 31 * S} ${HEIGHT}`}
          className="nn-year"
          role="img"
          aria-label={t(caption(a, zoom))}
          initial={zoom === "year" ? { opacity: 0 } : { opacity: 0, scale: 0.15 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.55, ease: [0.2, 0.7, 0.2, 1] }}
          style={{ transformOrigin: "8% 0%" }}
        >
          {zoom === "year" &&
            MONTHS.map((m, i) => (
              <text key={i} x={0} y={i * S + S - 4} className="nn-month">
                {t(m)}
              </text>
            ))}
          {cells.map((c, i) => (
            <g key={i}>
              <rect x={c.x} y={c.y} width={c.w} height={c.h} rx={zoom === "year" ? 2 : 4} className={i === 0 && zoom !== "hour" ? "nn-cell first" : "nn-cell"} />
              <g className="nn-down">
                <motion.rect
                  x={c.x}
                  y={c.y}
                  height={c.h}
                  rx={zoom === "year" ? 2 : 4}
                  initial={{ width: 0 }}
                  animate={{ width: c.w * fills[i]! }}
                  transition={{ duration: 0.5, delay: Math.min(i, 30) * 0.02 }}
                />
              </g>
              {zoom !== "year" && (
                <text x={c.x + c.w / 2} y={c.y + c.h / 2 + 4} textAnchor="middle" className="nn-cell-label">
                  {zoom === "day" ? `${i}:00` : `:${String(i).padStart(2, "0")}`}
                </text>
              )}
            </g>
          ))}
        </motion.svg>
      </div>
      <p className="nn-grid-note">{t(ZOOM_TEXT[zoom].whole)}</p>
      <p className="nn-caption" aria-live="polite">
        {t(caption(a, zoom))}
      </p>
    </>
  );
}
