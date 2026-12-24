import { useEffect, useState } from "react";
import { motion, useAnimationFrame, useMotionValue, useReducedMotion } from "motion/react";
import { Scene3D } from "../../../components/Scene3D";
import { pick, T, useT } from "../../../i18n";
import { CHIP_VIEW, buildChipLayers } from "./chipLayersScene";
import { LAYERS, METALS, PAUSE_SECONDS, crossSeconds, type Metal } from "./chipStack";

const STRIP = { x0: 64, x1: 584, a: 44, b: 78, h: 14, pulse: 56 } as const;
const MEET_X = (STRIP.x0 + STRIP.x1) / 2;
const GAP = STRIP.b - STRIP.a - STRIP.h;
function wireBPath(lift: number) {
  const [l, r, m] = [MEET_X - 44, MEET_X + 44, MEET_X];
  const top = STRIP.b;
  const bottom = STRIP.b + STRIP.h;
  return [
    `M${STRIP.x0} ${top} H${l} C${m - 22} ${top} ${m - 22} ${top - lift} ${m} ${top - lift} C${m + 22} ${top - lift} ${m + 22} ${top} ${r} ${top}`,
    `H${STRIP.x1} V${bottom} H${r} C${m + 22} ${bottom} ${m + 22} ${bottom - lift} ${m} ${bottom - lift} C${m - 22} ${bottom - lift} ${m - 22} ${bottom} ${l} ${bottom}`,
    `H${STRIP.x0} Z`,
  ].join(" ");
}
const B_STRAIGHT = wireBPath(0);
const B_SHORTED = wireBPath(GAP);

function SignalStrip({ metal, shorted }: { metal: Metal; shorted: boolean }) {
  const t = useT();
  const reduce = useReducedMotion();
  const cross = crossSeconds(metal);
  const elapsed = useMotionValue(reduce ? cross : 0);
  const pulseX = useMotionValue(STRIP.x1 - STRIP.pulse);
  const copperX = useMotionValue(STRIP.x1 - STRIP.pulse);
  const leakWidth = useMotionValue(0);
  const arrived = useMotionValue(0);
  const along = (seconds: number, total: number) => STRIP.x0 + Math.min(seconds / total, 1) * (STRIP.x1 - STRIP.x0 - STRIP.pulse);

  const show = (seconds: number) => {
    const x = along(seconds, cross);
    pulseX.set(x);
    copperX.set(along(seconds, crossSeconds("copper")));
    leakWidth.set(shorted ? Math.max(0, x + STRIP.pulse - MEET_X) : 0);
    arrived.set(seconds >= cross ? 1 : 0.15);
  };

  useEffect(() => {
    elapsed.set(reduce ? cross : 0);
    show(elapsed.get());
  }, [reduce, cross, shorted]);

  useAnimationFrame((_, delta) => {
    if (reduce) return;
    let s = elapsed.get() + Math.min(delta, 50) / 1000;
    if (s > cross + PAUSE_SECONDS) s = 0;
    elapsed.set(s);
    show(s);
  });

  const color = METALS[metal].color;
  return (
    <svg viewBox="0 0 640 112" width="100%" role="img" aria-label={t({ en: "Wires A and B seen from above, with a signal pulse on wire A", ja: "上から見た配線AとB。配線Aを信号のパルスが進む", fr: "Fils A et B vus de dessus, avec une impulsion de signal sur le fil A" })}>
      <defs>
        <filter id="si-pulse-glow" x="-50%" y="-200%" width="200%" height="500%">
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <text x={STRIP.x0} y={24} fontSize={17} fill="var(--muted)">
        <T en="Wires A and B, seen from above" ja="上から見た配線AとB" fr="Fils A et B, vus de dessus" />
      </text>
      <text x={40} y={STRIP.a + 12} textAnchor="middle" fontSize={18} fontWeight={800} fill="var(--text)">
        A
      </text>
      <text x={40} y={STRIP.b + 12} textAnchor="middle" fontSize={18} fontWeight={800} fill="var(--text)">
        B
      </text>
      <g fill={color} style={{ transition: "fill .4s" }}>
        <rect x={STRIP.x0} y={STRIP.a} width={STRIP.x1 - STRIP.x0} height={STRIP.h} rx={3} />
        <motion.path initial={false} animate={{ d: shorted ? B_SHORTED : B_STRAIGHT }} transition={{ type: "spring", stiffness: 120, damping: 14 }} />
      </g>
      <g fill="var(--bad)" opacity={shorted ? 0.85 : 0}>
        <motion.rect x={MEET_X} y={STRIP.b} height={STRIP.h} width={leakWidth} rx={3} filter="url(#si-pulse-glow)" />
      </g>
      {metal !== "copper" && (
        <g fill="none" stroke={METALS.copper.color} strokeWidth={2.5} strokeDasharray="5 4">
          <motion.rect x={copperX} y={STRIP.a - 4} width={STRIP.pulse} height={STRIP.h + 8} rx={6} />
        </g>
      )}
      <g fill="var(--accent)">
        <motion.rect x={pulseX} y={STRIP.a} width={STRIP.pulse} height={STRIP.h} rx={4} filter="url(#si-pulse-glow)" />
      </g>
      {shorted && (
        <g fill="var(--warn)">
          <circle cx={MEET_X} cy={STRIP.a + STRIP.h + GAP / 2} r={5} filter="url(#si-pulse-glow)" />
        </g>
      )}
      <g fill="var(--accent)">
        <motion.circle cx={606} cy={STRIP.a + STRIP.h / 2} r={9} style={{ opacity: arrived }} />
      </g>
      <g fill="var(--bad)" opacity={shorted ? 1 : 0}>
        <motion.circle cx={606} cy={STRIP.b + STRIP.h / 2} r={9} style={{ opacity: arrived }} />
      </g>
      <circle cx={606} cy={STRIP.a + STRIP.h / 2} r={9} fill="none" stroke="var(--line)" strokeWidth={2} />
      <circle cx={606} cy={STRIP.b + STRIP.h / 2} r={9} fill="none" stroke="var(--line)" strokeWidth={2} />
    </svg>
  );
}

export function ChipLayers() {
  const t = useT();
  const [selected, setSelected] = useState(0);
  const [insulated, setInsulated] = useState(true);
  const [metal, setMetal] = useState<Metal>("copper");
  const layer = LAYERS[selected]!;

  return (
    <>
      <div className="si-pills" role="group" aria-label={t({ en: "Chip layers", ja: "チップの層", fr: "Couches de la puce" })}>
        {LAYERS.map((l, i) => (
          <button key={l.name.en} type="button" className={i === selected ? "si-pill active" : "si-pill"} onClick={() => setSelected(i)} aria-pressed={i === selected}>
            <span className="si-pill-num">{i + 1}</span> {t(l.name)}
          </button>
        ))}
      </div>
      <Scene3D
        build={buildChipLayers}
        state={{ selected: layer.id, insulated, metal }}
        view={CHIP_VIEW}
        aspect={16 / 10}
        title={{
          en: `3D cross-section of a chip, ${layer.name.en} selected${insulated ? "" : ", insulation removed"}, ${METALS[metal].name.en.toLowerCase()} wires`,
          ja: `チップの3D断面図。「${layer.name.ja}」を選択中${insulated ? "" : "、絶縁膜なし"}、${METALS[metal].name.ja}の配線`,
          fr: `Coupe 3D d’une puce, couche « ${pick(layer.name, "fr")} » sélectionnée${insulated ? "" : ", sans isolant"}, fils en ${pick(METALS[metal].name, "fr").toLowerCase()}`,
        }}
        labels={{
          [layer.id]: <span className="si-3d-layer">{t(layer.name)}</span>,
          a: "A",
          b: <span className={insulated ? undefined : "si-3d-bad"}>B</span>,
        }}
        onPick={(id) => id && setSelected(LAYERS.findIndex((l) => l.id === id))}
      />
      <SignalStrip metal={metal} shorted={!insulated} />
      <div className="controls">
        <button type="button" className={insulated ? "btn" : "btn primary"} onClick={() => setInsulated((v) => !v)} aria-pressed={!insulated}>
          {insulated ? <T en="Remove the insulation" ja="絶縁膜を取り除く" fr="Retirer l’isolant" /> : <T en="Put the insulation back" ja="絶縁膜を元に戻す" fr="Remettre l’isolant" />}
        </button>
        <button type="button" className={metal === "aluminum" ? "btn primary" : "btn"} onClick={() => setMetal((m) => (m === "copper" ? "aluminum" : "copper"))} aria-pressed={metal === "aluminum"}>
          {metal === "copper" ? <T en="Use aluminum instead of copper" ja="銅の代わりにアルミニウムを使う" fr="Passer à l’aluminium" /> : <T en="Back to copper" ja="銅に戻す" fr="Revenir au cuivre" />}
        </button>
      </div>
      <ul className="si-effects">
        <li className={insulated ? "pro" : "con"}>
          <span aria-hidden>{insulated ? "✓" : "✗"}</span>{" "}
          {insulated ? (
            <T en="Insulation keeps the wires apart. The signal stays on wire A, and wire B gets no signal." ja="絶縁膜が配線どうしを離しています。信号は配線Aだけを進み、配線Bには届きません。" fr="L’isolant sépare les fils. Le signal reste sur le fil A, et le fil B ne reçoit aucun signal." />
          ) : (
            <T
              en="Short circuit. Without insulation, nothing holds the wires apart. Wires A and B touch, so the signal meant for A leaks into B."
              ja="ショート（短絡）です。絶縁膜がないと、配線を離しておくものがありません。配線AとBが触れてしまい、Aに送ったはずの信号がBにも漏れます。"
              fr="Court-circuit. Sans isolant, rien ne sépare les fils. Les fils A et B se touchent, et le signal destiné à A fuit dans B."
            />
          )}
        </li>
        <li className={metal === "copper" ? "pro" : "con"}>
          <span aria-hidden>{metal === "copper" ? "✓" : "✗"}</span>{" "}
          {metal === "copper" ? (
            <T
              en="Copper wires. Resistivity measures how strongly a material resists current. Copper's is 1.7 µΩ·cm, so the pulse crosses quickly."
              ja="銅の配線です。抵抗率は、材料の電流の流れにくさを表す値です。銅の抵抗率は1.7 µΩ·cmと小さいので、パルスはすばやく端まで届きます。"
              fr="Fils de cuivre. La résistivité mesure à quel point un matériau freine le courant. Celle du cuivre vaut 1,7 µΩ·cm : l’impulsion traverse vite."
            />
          ) : (
            <T
              en={`Aluminum wires. Aluminum's resistivity is 2.7 µΩ·cm and copper's is 1.7, so in this simple model the same pulse takes about ${(METALS.aluminum.resistivity / METALS.copper.resistivity).toFixed(1)} times as long to cross. The dashed box shows where a pulse on copper would be.`}
              ja={`アルミニウムの配線です。アルミニウムの抵抗率は2.7 µΩ·cm、銅は1.7 µΩ·cmです。そのため、この単純なモデルでは、同じパルスが端まで届くのに約${(METALS.aluminum.resistivity / METALS.copper.resistivity).toFixed(1)}倍の時間がかかります。点線の枠は、銅の配線ならパルスがどこまで進んでいるかを表しています。`}
              fr={`Fils d’aluminium. La résistivité de l’aluminium vaut 2,7 µΩ·cm, et celle du cuivre 1,7. Dans ce modèle simple, la même impulsion met donc environ ${(METALS.aluminum.resistivity / METALS.copper.resistivity).toFixed(1).replace(".", ",")} fois plus de temps à traverser. Le cadre en pointillés montre où serait une impulsion sur du cuivre.`}
            />
          )}
        </li>
      </ul>
      <div className="si-card">
        <div className="si-card-head">
          <span className="si-pill-num">{selected + 1}</span>
          <strong>{t(layer.name)}</strong>
        </div>
        <dl className="si-facts">
          <div>
            <dt>
              <T en="Made of" ja="材料" fr="Matériau" />
            </dt>
            <dd>{t(layer.material)}</dd>
          </div>
          <div>
            <dt>
              <T en="Why it is there" ja="なぜ必要か" fr="À quoi elle sert" />
            </dt>
            <dd>{t(layer.why)}</dd>
          </div>
        </dl>
      </div>
    </>
  );
}
