import { useState } from "react";
import { Scene3D } from "../../../components/Scene3D";
import type { View } from "../../../components/sceneModel";
import { BitSwitch, useTicker } from "../../../components/ui";
import { T, useT } from "../../../i18n";
import { PULSE_TICKS, START, input, received, settled, step } from "./signalWire";
import { buildWire } from "./wireScene";

const VIEW: View = { azimuth: -32, elevation: 30, orbit: { azimuth: 25, elevation: [10, 55] } };

export function WireDemo() {
  const t = useT();
  const [wire, setWire] = useState(START);
  useTicker(!settled(wire), 32, () => setWire(step));
  const sent = input(wire);
  const got = received(wire);

  return (
    <>
      <Scene3D
        build={buildWire}
        state={{ wire }}
        view={VIEW}
        aspect={2}
        title={{
          en: `3D circuit board with a copper wire: sender ${sent ? 1 : 0}, receiver ${got ? 1 : 0}`,
          ja: `銅の配線がある3Dの回路基板：送信側 ${sent ? 1 : 0}、受信側 ${got ? 1 : 0}`,
          fr: `Carte électronique 3D avec une piste en cuivre : émetteur ${sent ? 1 : 0}, récepteur ${got ? 1 : 0}`,
        }}
        labels={{
          sender: <T en="Sender" ja="送信側" fr="Émetteur" />,
          receiver: <T en="Receiver" ja="受信側" fr="Récepteur" />,
          wire: <T en="copper wire" ja="銅の配線" fr="piste en cuivre" />,
          voltage: (
            <span className="sg-3d-voltage">
              <T en="voltage along the wire" ja="配線にそった電圧" fr="tension le long de la piste" />
            </span>
          ),
        }}
      />
      <div className="controls">
        <BitSwitch value={wire.level} onToggle={() => setWire((w) => ({ ...w, level: !w.level }))} label={t({ en: "sender", ja: "送信", fr: "émetteur" })} />
        <button type="button" className="btn" disabled={wire.level} onClick={() => setWire((w) => ({ ...w, pulse: PULSE_TICKS }))}>
          <T en="Send a quick pulse" ja="短いパルスを送る" fr="Envoyer une impulsion brève" />
        </button>
        <BitSwitch value={got} label={t({ en: "receiver", ja: "受信", fr: "récepteur" })} />
      </div>
    </>
  );
}
