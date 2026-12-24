import { useState } from "react";
import { useAnimationFrame, useReducedMotion } from "motion/react";
import { Scene3D } from "../../../components/Scene3D";
import { T, useT, type Bi } from "../../../i18n";
import { GATE_DRIVER_VIEW, buildGateDriver } from "./gateDriverScene";
import { RAIL_VOLTS, channelOf, chargeStep, gatePhaseOf, type GatePhase, type Rail } from "./gateCharge";

const PHASE_TEXT: Record<GatePhase, Bi> = {
  charging: {
    en: "Charging. Electrons leave the gate through the wire, toward the power line. The gate turns more positive, and once it passes the threshold voltage, the channel forms.",
    ja: "充電中。電子が配線を通ってゲートから出ていき、電源線へ向かいます。ゲートはだんだんプラスになり、しきい値電圧を超えるとチャネルができます。",
    fr: "Charge. Des électrons quittent la grille par le fil, vers la ligne d’alimentation. La grille devient plus positive, et une fois la tension de seuil dépassée, le canal se forme.",
  },
  on: {
    en: "ON, and holding. The gate has reached the power line's voltage, so the current stops. The oxide blocks the path into the silicon, so the transistor stays ON without drawing current.",
    ja: "ONのまま保持。ゲートが電源線と同じ電圧になったので、電流は止まりました。酸化膜がシリコンへの道をふさいでいるので、トランジスタは電流を使わずにONのままでいられます。",
    fr: "ON, et stable. La grille a atteint la tension de la ligne d’alimentation, donc le courant s’arrête. L’oxyde bloque le passage vers le silicium : le transistor reste ON sans consommer de courant.",
  },
  discharging: {
    en: "Discharging. Electrons flow back onto the gate from ground. The gate's voltage falls, and once it drops below the threshold voltage, the channel disappears.",
    ja: "放電中。電子がグラウンドからゲートへ戻ってきます。ゲートの電圧が下がり、しきい値電圧より下になるとチャネルが消えます。",
    fr: "Décharge. Des électrons reviennent sur la grille depuis la masse. La tension de la grille baisse, et une fois qu’elle passe sous la tension de seuil, le canal disparaît.",
  },
  off: {
    en: "OFF, and holding. The gate sits at 0 V, the same as ground, so no current flows and there is no channel.",
    ja: "OFFのまま保持。ゲートはグラウンドと同じ0 Vなので、電流は流れず、チャネルもありません。",
    fr: "OFF, et stable. La grille est à 0 V, comme la masse : aucun courant ne circule et il n’y a pas de canal.",
  },
};

export function GateDriver() {
  const t = useT();
  const reduce = useReducedMotion();
  const [rail, setRail] = useState<Rail>("ground");
  const [volts, setVolts] = useState(0);

  const phase = gatePhaseOf(volts, rail);
  const on = channelOf(volts) > 0;

  useAnimationFrame((_, delta) => {
    if (phase === "on" || phase === "off") return;
    if (reduce) {
      setVolts(RAIL_VOLTS[rail]);
      return;
    }
    setVolts((v) => chargeStep(v, rail, Math.min(delta, 50) / 1000));
  });

  return (
    <>
      <Scene3D
        build={buildGateDriver}
        state={{ volts, rail }}
        view={GATE_DRIVER_VIEW}
        title={{
          en: `3D model of a transistor whose gate is wired to the ${rail === "supply" ? "power line" : "ground"}, gate at ${volts.toFixed(2)} volts`,
          ja: `ゲートが${rail === "supply" ? "電源線" : "グラウンド"}につながったトランジスタの3Dモデル、ゲート電圧 ${volts.toFixed(2)} V`,
          fr: `Modèle 3D d’un transistor dont la grille est reliée ${rail === "supply" ? "à la ligne d’alimentation" : "à la masse"}, grille à ${volts.toFixed(2).replace(".", ",")} volt`,
        }}
        labels={{
          supply: (
            <span className="tr-3d-supply">
              <T en="power line, 1 V" ja="電源線 1 V" fr="alimentation, 1 V" />
            </span>
          ),
          ground: <T en="ground, 0 V" ja="グラウンド 0 V" fr="masse, 0 V" />,
          lever: <T en="other transistors pick a line" ja="ほかのトランジスタが線を選ぶ" fr="d’autres transistors choisissent la ligne" />,
          wire: <T en="copper wire" ja="銅の配線" fr="fil de cuivre" />,
          plug: <T en="tungsten plug" ja="タングステンの柱" fr="plot de tungstène" />,
          gate: (
            <>
              <T en="gate" ja="ゲート" fr="grille" /> {volts.toFixed(2)} V
            </>
          ),
          oxide: <T en="◂ oxide" ja="◂ 酸化膜" fr="◂ oxyde" />,
          channel: (
            <span className="tr-3d-electron">
              <T en="channel" ja="チャネル" fr="canal" />
            </span>
          ),
          body: (
            <span className="tr-3d-hole">
              <T en="silicon" ja="シリコン" fr="silicium" />
            </span>
          ),
        }}
      />

      <div className="controls">
        <button type="button" className="btn primary" onClick={() => setRail(rail === "supply" ? "ground" : "supply")}>
          {rail === "supply" ? <T en="Connect to ground" ja="グラウンドにつなぐ" fr="Relier à la masse" /> : <T en="Connect to the power line" ja="電源線につなぐ" fr="Relier à la ligne d’alimentation" />}
        </button>
        <span className="tr-value">{volts.toFixed(2)} V</span>
        <span className={on ? "tr-badge on" : "tr-badge"}>{on ? "ON" : "OFF"}</span>
        <span className="tr-note">
          {phase === "charging" || phase === "discharging" ? (
            <T en="current flowing in the wire" ja="配線に電流が流れている" fr="du courant circule dans le fil" />
          ) : (
            <T en="no current in the wire" ja="配線に電流は流れていない" fr="aucun courant dans le fil" />
          )}
        </span>
      </div>
      <p className="tr-caption">{t(PHASE_TEXT[phase])}</p>
    </>
  );
}
