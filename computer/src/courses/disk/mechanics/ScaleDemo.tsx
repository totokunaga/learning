import { useEffect, useRef, useState } from "react";
import { animate } from "motion/react";
import { Scene3D, useStill } from "../../../components/Scene3D";
import type { View } from "../../../components/sceneModel";
import { T, useT, type Bi } from "../../../i18n";
import { formatNm, OBJECTS, SCALE_STEPS, scaleBarNm, timesGap, viewNmFor, type ScaleId } from "./disk";
import { buildScale } from "./scaleScene";

const NAME: Record<ScaleId, Bi> = {
  hair: { en: "Human hair", ja: "人の髪の毛", fr: "Cheveu humain" },
  bloodCell: { en: "Red blood cell", ja: "赤血球", fr: "Globule rouge" },
  smoke: { en: "Smoke particle", ja: "煙の粒", fr: "Particule de fumée" },
  gap: { en: "Gap under the head", ja: "ヘッドの下のすき間", fr: "Espace sous la tête" },
};

const roughly = (x: number, locale = "en-US") => Number(x.toPrecision(2)).toLocaleString(locale);

const STEP_TEXT: Record<ScaleId, Bi> = {
  hair: {
    en: `A human hair is about 80 µm thick, ${roughly(timesGap(80_000))} times the gap under the head. At this zoom the gap is thinner than one pixel, so the head seems to sit on the platter.`,
    ja: `人の髪の毛の太さは約 80 µm で、ヘッドの下のすき間の${roughly(timesGap(80_000))}倍です。この倍率では、すき間は1ピクセルより細いので、ヘッドがプラッタの上に乗っているように見えます。`,
    fr: `Un cheveu humain fait environ 80 µm d’épaisseur, soit ${roughly(timesGap(80_000), "fr-FR")} fois l’espace sous la tête. À ce zoom, l’espace est plus fin qu’un pixel : la tête semble posée sur le plateau.`,
  },
  bloodCell: {
    en: `A red blood cell is about 7 µm across, ${roughly(timesGap(7_000))} times the gap. The hair is now too big to fit, so only its edge shows at the top left.`,
    ja: `赤血球の直径は約 7 µm で、すき間の${roughly(timesGap(7_000))}倍です。髪の毛は大きすぎて入りきらず、左上にふちだけが見えています。`,
    fr: `Un globule rouge mesure environ 7 µm de diamètre, soit ${roughly(timesGap(7_000), "fr-FR")} fois l’espace. Le cheveu est maintenant trop gros pour tenir dans la vue : seul son bord apparaît en haut à gauche.`,
  },
  smoke: {
    en: `A smoke particle can be about 250 nm across, ${roughly(timesGap(250))} times the gap. The gap finally shows up as a thin dark line under the head.`,
    ja: `煙の粒は直径 250 nm ほどのものがあり、すき間の${roughly(timesGap(250))}倍です。ここでやっと、ヘッドの下のすき間が細い線として見えてきます。`,
    fr: `Une particule de fumée peut mesurer environ 250 nm de diamètre, soit ${roughly(timesGap(250), "fr-FR")} fois l’espace. L’espace apparaît enfin, comme une fine ligne sombre sous la tête.`,
  },
  gap: {
    en: `The head flies as little as 3 nm above the platter. A smoke particle is about ${roughly(timesGap(250))} times taller than this gap, so even one would strike the head.`,
    ja: `ヘッドは、プラッタからわずか 3 nm の高さを飛んでいます。煙の粒1つでも、このすき間の約${roughly(timesGap(250))}倍の高さがあるので、入りこめばヘッドにぶつかります。`,
    fr: `La tête vole à seulement 3 nm au-dessus du plateau. Une particule de fumée est environ ${roughly(timesGap(250), "fr-FR")} fois plus haute que cet espace : une seule suffirait à heurter la tête.`,
  },
};

const VIEW: View = { azimuth: -18, elevation: 12, orbit: { azimuth: 40, elevation: [0, 50] } };

export function ScaleDemo() {
  const t = useT();
  const reduce = useStill();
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

  const id = SCALE_STEPS[step]!.id;

  return (
    <>
      <div className="mech-pills" role="group" aria-label={t({ en: "Zoom to", ja: "拡大する対象", fr: "Zoomer jusqu’à" })}>
        {SCALE_STEPS.map((s, i) => (
          <button key={s.id} type="button" className={i === step ? "mech-pill active" : "mech-pill"} aria-pressed={i === step} onClick={() => go(i)}>
            {t(NAME[s.id])} <span className="mech-pill-num">{formatNm(s.nm)}</span>
          </button>
        ))}
        <button type="button" className="btn primary" onClick={() => go(step + 1)} disabled={step === SCALE_STEPS.length - 1}>
          <T en="Zoom in" ja="拡大する" fr="Zoom avant" />
        </button>
      </div>
      <Scene3D
        build={buildScale}
        state={{ viewNm }}
        view={VIEW}
        aspect={2}
        title={{ en: `3D view ${formatNm(viewNm)} wide of the head flying over the platter`, ja: `プラッタの上を飛ぶヘッドの3D図。幅 ${formatNm(viewNm)} の範囲`, fr: `Vue 3D, large de ${formatNm(viewNm).replace(".", ",")}, de la tête qui vole au-dessus du plateau` }}
        labels={{
          ...Object.fromEntries(OBJECTS.map((o) => [o.id, `${t(NAME[o.id])} ${formatNm(o.nm)}`])),
          head: <T en="head" ja="ヘッド" fr="tête" />,
          platter: <T en="platter" ja="プラッタ" fr="plateau" />,
          gap: <T en="gap: 3 nm" ja="すき間：3 nm" fr="espace : 3 nm" />,
          bar: formatNm(scaleBarNm(viewNm)),
        }}
      />
      <p className="mech-status" aria-live="polite">
        {t(STEP_TEXT[id])}
      </p>
    </>
  );
}
