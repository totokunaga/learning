import { useEffect, useRef, useState } from "react";
import { animate } from "motion/react";
import { Scene3D } from "../../../components/Scene3D";
import type { View } from "../../../components/sceneModel";
import { T, useT, type Bi } from "../../../i18n";
import { buildCrossSection } from "./crossSectionScene";
import { V_MAX, V_TH, channelOf } from "./gateCharge";

type Phase = "off" | "gathering" | "on";
const phaseOf = (v: number): Phase => (v > V_TH + 1e-9 ? "on" : v > 0.02 ? "gathering" : "off");
const PHASE_TEXT: Record<Phase, Bi> = {
  off: {
    en: "OFF. No voltage on the gate, so there is no channel. The p-type silicon blocks the path and no current flows.",
    ja: "OFF。ゲートに電圧がないので、チャネルはありません。p型シリコンが道をふさいでいて、電流は流れません。",
    fr: "OFF. Pas de tension sur la grille, donc pas de canal. Le silicium de type p bloque le passage, et aucun courant ne circule.",
  },
  gathering: {
    en: `Still OFF. The gate pulls a few electrons up and pushes holes away, but below the threshold voltage of ${V_TH} V there aren't enough electrons to connect the source to the drain.`,
    ja: `まだOFF。ゲートが電子を少し引き寄せ、正孔を押しのけています。でも、しきい値電圧（${V_TH} V）より下では、ソースとドレインをつなぐのに十分な電子が集まりません。`,
    fr: `Toujours OFF. La grille attire quelques électrons et repousse les trous, mais sous la tension de seuil de ${String(V_TH).replace(".", ",")} V, il n’y a pas assez d’électrons pour relier la source au drain.`,
  },
  on: {
    en: "ON. Enough electrons collect under the gate to form a channel. Electrons flow from the source to the drain, and the bulb lights.",
    ja: "ON。ゲートの下に十分な電子が集まって、チャネルができました。ソースからドレインへ電子が流れ、電球が光ります。",
    fr: "ON. Assez d’électrons s’accumulent sous la grille pour former un canal. Les électrons vont de la source au drain, et l’ampoule s’allume.",
  },
};

function Faucet({ open }: { open: number }) {
  const t = useT();
  const percent = Math.round(open * 100);
  return (
    <svg viewBox="0 0 170 124" width={170} className="tr-faucet" role="img" aria-label={t({ en: `Faucet ${percent}% open`, ja: `蛇口の開き ${percent}%`, fr: `Robinet ouvert à ${percent} %` })}>
      <rect x={0} y={34} width={104} height={16} rx={3} fill="#94a3b8" />
      <path d="M96 34 h10 a14 14 0 0 1 14 14 v22 h-16 v-20 h-8 z" fill="#94a3b8" />
      <rect x={48} y={24} width={20} height={12} rx={2} fill="#64748b" />
      <g transform={`rotate(${-70 * open} 58 20)`}>
        <rect x={52} y={14} width={40} height={10} rx={5} fill={open > 0 ? "var(--accent)" : "#cbd5e1"} />
      </g>
      <circle cx={58} cy={20} r={6} fill="#475569" />
      <rect x={112 - (2 + 10 * open) / 2} y={70} width={2 + 10 * open} height={50} rx={3} fill="var(--electron)" opacity={open > 0 ? 0.85 : 0} />
      <text x={2} y={80} fontSize={12} fill="var(--muted)">
        <T en="handle = gate" ja="ハンドル = ゲート" fr="poignée = grille" />
      </text>
      <text x={2} y={96} fontSize={12} fill="var(--muted)">
        <T en="water = electrons" ja="水 = 電子" fr="eau = électrons" />
      </text>
    </svg>
  );
}

const VIEW: View = { azimuth: 24, elevation: 16, orbit: { azimuth: 40, elevation: [0, 60] } };

export function CrossSection() {
  const t = useT();
  const [volts, setVolts] = useState(0);
  const flip = useRef<{ stop: () => void } | null>(null);
  useEffect(() => () => flip.current?.stop(), []);

  const channel = channelOf(volts);
  const phase = phaseOf(volts);
  const on = phase === "on";

  const setByHand = (v: number) => {
    flip.current?.stop();
    setVolts(v);
  };
  const toggle = () => {
    flip.current?.stop();
    flip.current = animate(volts, on ? 0 : V_MAX, { duration: 0.7, ease: "easeInOut", onUpdate: setVolts });
  };

  return (
    <>
      <Scene3D
        build={buildCrossSection}
        state={{ volts }}
        view={VIEW}
        title={{
          en: `3D cross-section of an nMOS transistor, gate at ${volts.toFixed(2)} volts, ${on ? "on" : "off"}`,
          ja: `nMOSトランジスタの3D断面図、ゲート電圧 ${volts.toFixed(2)} V、${on ? "ON" : "OFF"}`,
          fr: `Coupe 3D d’un transistor nMOS, grille à ${volts.toFixed(2).replace(".", ",")} volt, ${on ? "allumé" : "éteint"}`,
        }}
        labels={{
          nmos: <T en="nMOS transistor" ja="nMOSトランジスタ" fr="transistor nMOS" />,
          body: (
            <span className="tr-3d-hole">
              <T en="p-type silicon (holes, almost no free electrons)" ja="p型シリコン（正孔はあるが、自由電子はほとんどない）" fr="silicium de type p (des trous, presque pas d’électrons libres)" />
            </span>
          ),
          source: (
            <span className="tr-3d-electron">
              <T en="Source (n-type)" ja="ソース（n型）" fr="Source (type n)" />
            </span>
          ),
          drain: (
            <span className="tr-3d-electron">
              <T en="Drain (n-type)" ja="ドレイン（n型）" fr="Drain (type n)" />
            </span>
          ),
          channel: (
            <span className="tr-3d-electron">
              <T en="channel" ja="チャネル" fr="canal" />
            </span>
          ),
          oxide: <T en="◂ oxide (insulator)" ja="◂ 酸化膜（絶縁体）" fr="◂ oxyde (isolant)" />,
          gate: (
            <>
              <T en="Gate" ja="ゲート" fr="Grille" /> {volts.toFixed(2)} V
            </>
          ),
          battery: <T en="battery" ja="電池" fr="pile" />,
          bulb: <T en="bulb" ja="電球" fr="ampoule" />,
          minus: "−",
          plus: "+",
        }}
        onPick={(id) => id === "gate" && toggle()}
      />

      <div className="controls tr-controls">
        <div className="tr-dial">
          <label className="tr-slider">
            <T en="Gate voltage" ja="ゲート電圧" fr="Tension de grille" />
            <input type="range" min={0} max={V_MAX} step={0.01} value={volts} onChange={(e) => setByHand(Number(e.target.value))} />
            <span className="tr-value">{volts.toFixed(2)} V</span>
          </label>
          <div className="controls">
            <button type="button" className="btn primary" onClick={toggle}>
              {on ? <T en="Turn it OFF" ja="OFFにする" fr="Éteindre (OFF)" /> : <T en="Turn it ON" ja="ONにする" fr="Allumer (ON)" />}
            </button>
            <span className={on ? "tr-badge on" : "tr-badge"}>{on ? "ON" : "OFF"}</span>
            <span className="tr-note">{t({ en: `turns on above ${V_TH} V`, ja: `${V_TH} Vを超えるとON`, fr: `passe à ON au-dessus de ${String(V_TH).replace(".", ",")} V` })}</span>
          </div>
        </div>
        <Faucet open={channel} />
      </div>
      <p className="tr-caption">{t(PHASE_TEXT[phase])}</p>
    </>
  );
}
