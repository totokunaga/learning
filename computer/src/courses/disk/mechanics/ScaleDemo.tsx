import { useEffect, useRef, useState } from "react";
import { animate, useReducedMotion } from "motion/react";
import { T, useT, type Bi } from "../../../i18n";
import { formatNm, SCALE_STEPS, SCALE_VIEW, scaleBarNm, scaleLayout, timesGap, viewNmFor, type ScaleId } from "./disk";

const NAME: Record<ScaleId, Bi> = {
  hair: { en: "Human hair", ja: "人の髪の毛" },
  bloodCell: { en: "Red blood cell", ja: "赤血球" },
  smoke: { en: "Smoke particle", ja: "煙の粒" },
  gap: { en: "Gap under the head", ja: "ヘッドの下のすき間" },
};

const roughly = (x: number) => Number(x.toPrecision(2)).toLocaleString("en-US");

const STEP_TEXT: Record<ScaleId, Bi> = {
  hair: {
    en: `A human hair is about 70 µm thick, ${roughly(timesGap(70_000))} times the gap under the head. At this zoom the gap is thinner than one pixel, so the head seems to sit on the platter.`,
    ja: `人の髪の毛の太さは約 70 µm で、ヘッドの下のすき間の${roughly(timesGap(70_000))}倍です。この倍率では、すき間は1ピクセルより細いので、ヘッドがプラッタの上に乗っているように見えます。`,
  },
  bloodCell: {
    en: `A red blood cell is about 7 µm across, ${roughly(timesGap(7_000))} times the gap. The hair is now too big to fit, so only its edge shows at the top left.`,
    ja: `赤血球の直径は約 7 µm で、すき間の${roughly(timesGap(7_000))}倍です。髪の毛は大きすぎて入りきらず、左上にふちだけが見えています。`,
  },
  smoke: {
    en: `A smoke particle can be about 250 nm across, ${roughly(timesGap(250))} times the gap. The gap finally shows up as a thin dark line under the head.`,
    ja: `煙の粒は直径 250 nm ほどのものがあり、すき間の${roughly(timesGap(250))}倍です。ここでやっと、ヘッドの下のすき間が細い線として見えてきます。`,
  },
  gap: {
    en: `The head flies as little as 3 nm above the platter. A smoke particle is about ${roughly(timesGap(250))} times taller than this gap, so even one would strike the head.`,
    ja: `ヘッドは、プラッタからわずか 3 nm の高さを飛んでいます。煙の粒1つでも、このすき間の約${roughly(timesGap(250))}倍の高さがあるので、入りこめばヘッドにぶつかります。`,
  },
};

const FILL: Record<Exclude<ScaleId, "gap">, string> = { hair: "#8b5a2b", bloodCell: "#dc2626", smoke: "#9ca3af" };
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export function ScaleDemo() {
  const t = useT();
  const reduce = useReducedMotion();
  const [step, setStep] = useState(0);
  const [viewNm, setViewNm] = useState(viewNmFor(SCALE_STEPS[0].nm));
  const zoom = useRef<{ stop: () => void } | null>(null);
  useEffect(() => () => zoom.current?.stop(), []);

  const go = (i: number) => {
    setStep(i);
    const to = viewNmFor(SCALE_STEPS[i]!.nm);
    zoom.current?.stop();
    if (reduce) return setViewNm(to);
    zoom.current = animate(Math.log10(viewNm), Math.log10(to), { duration: 1.4, ease: "easeInOut", onUpdate: (v) => setViewNm(10 ** v) });
  };

  const { pxPerNm, gapPx, items } = scaleLayout(viewNm);
  const { headX, surfaceY, width, height } = SCALE_VIEW;
  const bar = scaleBarNm(viewNm);
  const id = SCALE_STEPS[step]!.id;

  return (
    <>
      <div className="mech-pills" role="group" aria-label={t({ en: "Zoom to", ja: "拡大する対象" })}>
        {SCALE_STEPS.map((s, i) => (
          <button key={s.id} type="button" className={i === step ? "mech-pill active" : "mech-pill"} aria-pressed={i === step} onClick={() => go(i)}>
            {t(NAME[s.id])} <span className="mech-pill-num">{formatNm(s.nm)}</span>
          </button>
        ))}
        <button type="button" className="btn primary" onClick={() => go(step + 1)} disabled={step === SCALE_STEPS.length - 1}>
          <T en="Zoom in" ja="拡大する" />
        </button>
      </div>
      <svg viewBox={`0 0 ${width} ${height}`} width="100%" data-theme="dark" role="img" aria-label={t({ en: `View ${formatNm(viewNm)} wide`, ja: `幅 ${formatNm(viewNm)} の範囲` })}>
        <defs>
          <clipPath id="mech-scale-clip">
            <rect width={width} height={height} />
          </clipPath>
        </defs>
        <g clipPath="url(#mech-scale-clip)">
          <rect width={width} height={height} fill="#0e1428" />
          {items.map((it) => (
            <g key={it.id}>
              <circle cx={it.cx} cy={surfaceY - it.r} r={it.r} fill={FILL[it.id as Exclude<ScaleId, "gap">]} opacity={0.9} />
              {it.id === "bloodCell" && <circle cx={it.cx} cy={surfaceY - it.r} r={it.r * 0.45} fill="#f87171" opacity={0.7} />}
            </g>
          ))}
          <rect x={0} y={surfaceY} width={width} height={height - surfaceY} fill="#8a94a8" />
          <text x={16} y={surfaceY + 34} fontSize={20} fill="#0b1020">
            <T en="platter" ja="プラッタ" />
          </text>
          <rect x={headX} y={-10} width={width - headX + 10} height={surfaceY - gapPx + 10} fill="#1f2433" stroke="#e2b34d" strokeWidth={2} />
          <text x={headX + 16} y={40} fontSize={20} fill="#e2b34d">
            <T en="head" ja="ヘッド" />
          </text>
          {items.filter((it) => it.r >= 8).map((it) => (
            <text key={`l${it.id}`} x={clamp(it.cx, 120, headX - 120)} y={clamp(surfaceY - 2 * it.r - 12, 40, surfaceY - 12)} textAnchor="middle" fontSize={21} fontWeight={700} fill="var(--text)">
              {t(NAME[it.id])} {formatNm(SCALE_STEPS.find((s) => s.id === it.id)!.nm)}
            </text>
          ))}
          {gapPx >= 14 ? (
            <g>
              <line x1={headX - 26} x2={headX - 26} y1={surfaceY - gapPx} y2={surfaceY} stroke="var(--accent)" strokeWidth={2} />
              <line x1={headX - 34} x2={headX - 18} y1={surfaceY - gapPx} y2={surfaceY - gapPx} stroke="var(--accent)" strokeWidth={2} />
              <line x1={headX - 34} x2={headX - 18} y1={surfaceY} y2={surfaceY} stroke="var(--accent)" strokeWidth={2} />
              <text x={headX - 40} y={surfaceY - gapPx / 2 + 8} textAnchor="end" fontSize={24} fontWeight={800} fill="var(--accent)">
                3 nm
              </text>
            </g>
          ) : (
            <g>
              <path d={`M${headX + 40} ${surfaceY - 42} Q${headX + 14} ${surfaceY - 30} ${headX + 4} ${surfaceY - 6}`} stroke="var(--accent)" strokeWidth={2} fill="none" />
              <text x={headX + 12} y={surfaceY - 50} fontSize={19} fill="var(--accent)">
                <T en="gap: 3 nm" ja="すき間：3 nm" />
              </text>
            </g>
          )}
          <g>
            <line x1={width - 20 - bar * pxPerNm} x2={width - 20} y1={surfaceY + 16} y2={surfaceY + 16} stroke="#0b1020" strokeWidth={3} />
            <text x={width - 20} y={surfaceY + 42} textAnchor="end" fontSize={18} fill="#0b1020">
              {formatNm(bar)}
            </text>
          </g>
        </g>
      </svg>
      <p className="mech-status" aria-live="polite">
        {t(STEP_TEXT[id])}
      </p>
    </>
  );
}
