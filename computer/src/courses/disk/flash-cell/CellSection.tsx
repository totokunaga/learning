import { useState } from "react";
import { Scene3D } from "../../../components/Scene3D";
import type { View } from "../../../components/sceneModel";
import { T, useT, type Bi } from "../../../i18n";
import { cell, type Action, type CellEvent, type Level } from "./cell";
import { buildCellSection, modeOf, type Mode } from "./cellSectionScene";

/** The voltage on the control gate and on the silicon underneath, for each kind of operation. */
const BIAS: Record<Mode, { gate: Bi; body: Bi }> = {
  idle: { gate: { en: "0 V", ja: "0 V" }, body: { en: "0 V", ja: "0 V" } },
  program: { gate: { en: "15 to 20 V", ja: "15〜20 V" }, body: { en: "0 V", ja: "0 V" } },
  erase: { gate: { en: "0 V", ja: "0 V" }, body: { en: "about 20 V", ja: "約 20 V" } },
  read: { gate: { en: "read voltage", ja: "読み出し電圧" }, body: { en: "0 V", ja: "0 V" } },
  off: { gate: { en: "power off", ja: "電源なし" }, body: { en: "power off", ja: "電源なし" } },
};

const BUTTONS: readonly { action: Action; label: Bi }[] = [
  { action: "program", label: { en: "Program", ja: "書き込む" } },
  { action: "erase", label: { en: "Erase", ja: "消去する" } },
  { action: "read", label: { en: "Read", ja: "読み出す" } },
  { action: "unplug", label: { en: "Unplug for years", ja: "電源を切って何年も待つ" } },
];

function caption(level: Level, event: CellEvent | null): Bi {
  switch (event?.kind) {
    case undefined:
      return {
        en: "This cell is erased. Its floating gate holds no extra electrons. Press Program.",
        ja: "このセルは消去された状態です。浮遊ゲートに余分な電子はありません。「書き込む」を押してみましょう。",
      };
    case "tunnel-in":
      return {
        en: "Program. 15 to 20 V on the control gate pulls electrons up from the channel. They tunnel through the thin oxide into the floating gate. Insulator surrounds the floating gate on every side, so the electrons stay there.",
        ja: "書き込み。制御ゲートに 15〜20 V をかけると、チャネルの電子が上に引っぱられます。電子は薄い酸化膜を通りぬけて浮遊ゲートに入り、そこから出られなくなります。浮遊ゲートのまわりは、すべて絶縁体だからです。",
      };
    case "tunnel-out":
      return {
        en: "Erase. The chip reverses the voltage. It puts about 20 V on the silicon underneath and keeps the control gate at 0 V. The trapped electrons tunnel back down.",
        ja: "消去。チップは電圧の向きを逆にします。下のシリコンに約 20 V をかけ、制御ゲートは 0 V のままにします。閉じこめられていた電子は、下へ通りぬけて出ていきます。",
      };
    case "unchanged":
      return event.action === "program"
        ? { en: "This cell already holds electrons. Programming it again changes nothing.", ja: "このセルにはもう電子が入っています。もう一度書き込んでも、何も変わりません。" }
        : { en: "This cell is already empty. There is nothing to erase.", ja: "このセルはもう空です。消去するものはありません。" };
    case "kept":
      return level === "programmed"
        ? {
            en: "Power off. No voltage pushes or pulls on the electrons now. Insulator surrounds them, so they stay in the floating gate for years. Press Read when the power comes back.",
            ja: "電源オフ。もう電子を押したり引いたりする電圧はありません。でも絶縁体に囲まれているので、電子は何年も浮遊ゲートに残ります。電源が戻ったら「読み出す」を押してみましょう。",
          }
        : {
            en: "Power off. The cell was empty, and it stays empty. An empty cell also stores a bit. It reads 1.",
            ja: "電源オフ。セルは空だったので、空のままです。空のセルもビットを1つ記録していて、1と読まれます。",
          };
    case "read":
      return event.conducts
        ? {
            en: "Read. A small read voltage on the control gate is enough to turn this cell on. Current flows between the source and the drain, so the cell reads 1.",
            ja: "読み出し。制御ゲートに小さな読み出し電圧をかけるだけで、このセルはONになります。ソースとドレインの間に電流が流れるので、このセルは1と読まれます。",
          }
        : {
            en: "Read. The trapped electrons cancel part of the gate voltage, so the same read voltage can't open a channel. No current flows, so the cell reads 0.",
            ja: "読み出し。閉じこめた電子がゲートの電圧の一部を打ち消すので、同じ読み出し電圧ではチャネルができません。電流が流れないので、このセルは0と読まれます。",
          };
  }
}

const VIEW: View = { azimuth: 24, elevation: 16, orbit: { azimuth: 40, elevation: [0, 60] } };

export function CellSection() {
  const t = useT();
  const [state, setState] = useState<{ level: Level; event: CellEvent | null; seq: number }>({
    level: "erased",
    event: null,
    seq: 0,
  });
  const { level, event, seq } = state;
  const mode = modeOf(event);
  const bias = BIAS[mode];
  const act = (action: Action) => {
    const { next, event } = cell(level, action);
    setState({ level: next, event, seq: seq + 1 });
  };
  const bit = level === "erased" ? 1 : 0;

  return (
    <>
      <div className={mode === "off" ? "fc-3d off" : "fc-3d"}>
        <Scene3D
          build={buildCellSection}
          state={state}
          view={VIEW}
          title={{
            en: `3D cross-section of a flash cell, ${level === "erased" ? "erased, no trapped electrons" : "programmed, electrons trapped in the floating gate"}`,
            ja: `フラッシュのセルの3D断面図、${level === "erased" ? "消去済みで電子なし" : "書き込み済みで浮遊ゲートに電子あり"}`,
          }}
          labels={{
            gateBias: t(bias.gate),
            bodyBias: t(bias.body),
            source: (
              <span className="fc-3d-electron">
                <T en="Source" ja="ソース" />
              </span>
            ),
            drain: (
              <span className="fc-3d-electron">
                <T en="Drain" ja="ドレイン" />
              </span>
            ),
            body: (
              <span className="fc-3d-hole">
                <T en="p-type silicon" ja="p型シリコン" />
              </span>
            ),
            controlGate: <T en="◂ control gate" ja="◂ 制御ゲート" />,
            insulator: <T en="◂ insulator" ja="◂ 絶縁体" />,
            tunnelOxide: <T en="◂ tunnel oxide" ja="◂ トンネル酸化膜" />,
            floatingGate: (
              <span className="fc-3d-float">
                <T en="floating gate ▸" ja="浮遊ゲート ▸" />
                <small>
                  <T en="or charge trap" ja="または電荷トラップ" />
                </small>
              </span>
            ),
          }}
        />
      </div>

      <div className="controls">
        {BUTTONS.map((b) => (
          <button key={b.action} type="button" className={b.action === "program" ? "btn primary" : "btn"} onClick={() => act(b.action)}>
            {t(b.label)}
          </button>
        ))}
        <span className="fc-badge" data-testid="fc-bit">
          <T en="stored bit" ja="記録しているビット" /> <b>{bit}</b>
        </span>
      </div>
      <p className="fc-caption" aria-live="polite">
        {t(caption(level, event))}
      </p>
    </>
  );
}
