import { useState } from "react";
import { motion } from "motion/react";
import { T, useT, type Bi } from "../../../i18n";
import { cell, TRAPPED, type Action, type CellEvent, type Level } from "./cell";

type Mode = "idle" | "program" | "erase" | "read" | "off";

const modeOf = (event: CellEvent | null): Mode => {
  switch (event?.kind) {
    case "tunnel-in":
      return "program";
    case "tunnel-out":
      return "erase";
    case "read":
      return "read";
    case "kept":
      return "off";
    default:
      return "idle";
  }
};

/** The voltage on the control gate and on the silicon underneath, for each kind of operation. */
const BIAS: Record<Mode, { gate: Bi; body: Bi; gateOn: number }> = {
  idle: { gate: { en: "0 V", ja: "0 V" }, body: { en: "0 V", ja: "0 V" }, gateOn: 0 },
  program: { gate: { en: "15 to 20 V", ja: "15〜20 V" }, body: { en: "0 V", ja: "0 V" }, gateOn: 1 },
  erase: { gate: { en: "0 V", ja: "0 V" }, body: { en: "about 20 V", ja: "約 20 V" }, gateOn: 0 },
  read: { gate: { en: "read voltage", ja: "読み出し電圧" }, body: { en: "0 V", ja: "0 V" }, gateOn: 0.45 },
  off: { gate: { en: "power off", ja: "電源なし" }, body: { en: "power off", ja: "電源なし" }, gateOn: 0 },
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

const SLOTS = Array.from({ length: TRAPPED.programmed }, (_, k) => 175 + k * 26);
const FG_Y = 101;
const CHANNEL_Y = 136;

function Electron({ x, k, level, event }: { x: number; k: number; level: Level; event: CellEvent | null }) {
  if (event?.kind === "tunnel-in")
    return (
      <motion.circle
        cx={x}
        r={6}
        initial={{ cy: CHANNEL_Y, opacity: 0 }}
        animate={{ cy: [CHANNEL_Y, CHANNEL_Y, FG_Y], opacity: [0, 1, 1] }}
        transition={{ duration: 1.3, delay: k * 0.14, times: [0, 0.35, 1], ease: "easeInOut" }}
      />
    );
  if (event?.kind === "tunnel-out")
    return (
      <motion.circle
        cx={x}
        r={6}
        initial={{ cy: FG_Y, opacity: 1 }}
        animate={{ cy: [FG_Y, CHANNEL_Y + 20, 230], opacity: [1, 1, 0] }}
        transition={{ duration: 1.3, delay: k * 0.12, ease: "easeIn" }}
      />
    );
  return <circle cx={x} cy={FG_Y} r={6} opacity={level === "programmed" ? 1 : 0} />;
}

const FLOW = Array.from({ length: 8 }, (_, i) => i / 8);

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
  const conducts = event?.kind === "read" && event.conducts;
  const act = (action: Action) => {
    const { next, event } = cell(level, action);
    setState({ level: next, event, seq: seq + 1 });
  };
  const bit = level === "erased" ? 1 : 0;

  return (
    <>
      <svg
        viewBox="0 0 480 320"
        width="100%"
        role="img"
        aria-label={t({
          en: `Flash cell cross-section, ${level === "erased" ? "erased, no trapped electrons" : "programmed, electrons trapped in the floating gate"}`,
          ja: `フラッシュのセルの断面図、${level === "erased" ? "消去済みで電子なし" : "書き込み済みで浮遊ゲートに電子あり"}`,
        })}
      >
        <line x1={240} x2={240} y1={10} y2={30} stroke="var(--muted)" strokeWidth={2.5} />
        <circle cx={240} cy={10} r={4} fill="var(--muted)" />
        <text x={252} y={16} fontSize={16} fontWeight={700} fill="var(--text)">
          {t(bias.gate)}
        </text>

        <rect x={10} y={130} width={460} height={150} rx={10} fill="var(--warn)" fillOpacity={0.1} stroke="var(--warn)" strokeOpacity={0.35} />
        <motion.rect
          x={10}
          y={130}
          width={460}
          height={150}
          rx={10}
          fill="var(--warn)"
          initial={false}
          animate={{ opacity: mode === "erase" ? 0.28 : 0 }}
        />
        <path d="M20 130 H150 V172 Q150 186 136 186 H34 Q20 186 20 172 Z" fill="var(--electron)" fillOpacity={0.22} stroke="var(--electron)" strokeOpacity={0.5} />
        <path d="M330 130 H460 V172 Q460 186 446 186 H344 Q330 186 330 172 Z" fill="var(--electron)" fillOpacity={0.22} stroke="var(--electron)" strokeOpacity={0.5} />
        <text x={85} y={165} textAnchor="middle" fontSize={16} fontWeight={700} fill="var(--electron)">
          <T en="Source" ja="ソース" />
        </text>
        <text x={395} y={165} textAnchor="middle" fontSize={16} fontWeight={700} fill="var(--electron)">
          <T en="Drain" ja="ドレイン" />
        </text>
        <text x={240} y={240} textAnchor="middle" fontSize={15} fill="var(--warn)">
          <T en="p-type silicon" ja="p型シリコン" />
        </text>
        <line x1={240} x2={240} y1={280} y2={298} stroke="var(--muted)" strokeWidth={2.5} />
        <circle cx={240} cy={300} r={4} fill="var(--muted)" />
        <text x={252} y={306} fontSize={16} fontWeight={700} fill="var(--text)">
          {t(bias.body)}
        </text>

        <motion.rect
          x={150}
          y={131}
          width={180}
          height={10}
          fill="var(--electron)"
          initial={false}
          animate={{ opacity: conducts ? 0.75 : mode === "program" ? 0.35 : 0 }}
        />
        {conducts && (
          <g fill="var(--electron)">
            {FLOW.map((offset) => (
              <motion.circle
                key={`${seq}-${offset}`}
                cy={CHANNEL_Y}
                r={4}
                initial={{ cx: 60 + offset * 360 }}
                animate={{ cx: [60 + offset * 360, 420, 60, 60 + offset * 360] }}
                transition={{ duration: 2.4, repeat: Infinity, ease: "linear", times: [0, 1 - offset, 1 - offset, 1] }}
              />
            ))}
          </g>
        )}

        <rect x={140} y={66} width={200} height={64} fill="#e2e8f0" opacity={0.4} />
        <rect x={150} y={84} width={180} height={34} rx={3} fill="var(--accent-2)" fillOpacity={0.22} stroke="var(--accent-2)" strokeOpacity={0.6} />
        <rect x={150} y={30} width={180} height={36} rx={4} fill="#64748b" />
        <motion.rect x={150} y={30} width={180} height={36} rx={4} fill="var(--accent)" initial={false} animate={{ opacity: bias.gateOn * 0.85 }} />
        <g fill="var(--electron)">
          {SLOTS.map((x, k) => (
            <Electron key={`${k}-${seq}`} x={x} k={k} level={level} event={event} />
          ))}
        </g>

        <g fontSize={15} fill="var(--muted)">
          <text x={346} y={53}>
            <T en="◂ control gate" ja="◂ 制御ゲート" />
          </text>
          <text x={346} y={80}>
            <T en="◂ insulator" ja="◂ 絶縁体" />
          </text>
          <text x={346} y={126}>
            <T en="◂ tunnel oxide" ja="◂ トンネル酸化膜" />
          </text>
          <text x={134} y={99} textAnchor="end" fill="var(--accent-2)" fontWeight={700}>
            <T en="floating gate ▸" ja="浮遊ゲート ▸" />
          </text>
          <text x={124} y={117} textAnchor="end" fontSize={13}>
            <T en="or charge trap" ja="または電荷トラップ" />
          </text>
        </g>

        <motion.rect
          x={0}
          y={0}
          width={480}
          height={320}
          fill="#0b1020"
          pointerEvents="none"
          initial={false}
          animate={{ opacity: mode === "off" ? 0.45 : 0 }}
        />
      </svg>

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
