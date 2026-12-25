import { useState } from "react";
import { motion } from "motion/react";
import { Stage, useTicker } from "../../../components/ui";
import { useT, type Bi } from "../../../i18n";
import { BURST_LENGTH, BUS_STEPS, BYTES_PER_BEAT, CHIPS, COMMAND_NS, LINE_BYTES, beatEdge, bytesReceived, type BusStep } from "./logic";

const CAPTION: Readonly<Record<BusStep["kind"] | "idle", (beat: number) => Bi>> = {
  idle: () => ({
    en: `The CPU needs ${LINE_BYTES} bytes from RAM. Press Send a read.`,
    ja: `CPUがRAMから${LINE_BYTES}バイトを必要としています。「読み出しを送る」を押しましょう。`,
    fr: `Le processeur a besoin de ${LINE_BYTES} octets venant de la RAM. Appuyez sur « Envoyer une lecture ».`,
  }),
  activate: () => ({
    en: "The memory controller sends Activate with a bank and a row number. Every chip on the stick opens that row.",
    ja: "メモリコントローラが、バンクと行の番号をつけてアクティベートを送ります。スティックのチップがすべて、その行を開きます。",
    fr: "Le contrôleur mémoire envoie la commande Activation avec un numéro de banc et un numéro de rangée. Chaque puce de la barrette ouvre cette rangée.",
  }),
  read: () => ({
    en: "Then it sends Read with a column number.",
    ja: "続けて、列の番号をつけてリードを送ります。",
    fr: "Puis il envoie la commande Lecture avec un numéro de colonne.",
  }),
  wait: () => ({
    en: `The chips need about ${COMMAND_NS.read} ns to get the first bits onto the data bus.`,
    ja: `チップが最初のビットをデータバスにのせるまで、約 ${COMMAND_NS.read} ns かかります。`,
    fr: `Les puces ont besoin d’environ ${COMMAND_NS.read} ns pour placer les premiers bits sur le bus de données.`,
  }),
  beat: (beat) => ({
    en: `Transfer ${beat + 1} of ${BURST_LENGTH}. Each of the ${CHIPS} chips puts 8 bits on its own 8 wires, so the data bus carries 64 bits at once.`,
    ja: `${BURST_LENGTH}回中${beat + 1}回目の転送です。${CHIPS}個のチップが、それぞれ自分の8本の配線に8ビットずつのせるので、データバスは一度に64ビットを運びます。`,
    fr: `Transfert ${beat + 1} sur ${BURST_LENGTH}. Chacune des ${CHIPS} puces place 8 bits sur ses 8 fils à elle, donc le bus de données transporte 64 bits à la fois.`,
  }),
  done: () => ({
    en: `${BURST_LENGTH} transfers of ${BYTES_PER_BEAT} bytes make ${LINE_BYTES} bytes, one cache line. Two transfers happen in each clock tick, so the burst took 4 ticks.`,
    ja: `${BYTES_PER_BEAT}バイトの転送を${BURST_LENGTH}回で${LINE_BYTES}バイト、キャッシュライン1本分です。クロック1回につき転送が2回あるので、このバーストは4クロックで終わりました。`,
    fr: `${BURST_LENGTH} transferts de ${BYTES_PER_BEAT} octets font ${LINE_BYTES} octets, soit une ligne de cache. Il y a deux transferts par tic d’horloge, donc la rafale a duré 4 tics.`,
  }),
};

const chipColor = (chip: number) => `hsl(${chip * 45} 75% 66%)`;

const CPU_RIGHT = 150;
const CONTACTS_X = 362;
const STICK_X = 376;
const CHIP_X = 391;
const CHIP_W = 90;
const CMD_Y = 76;
const DATA_Y = 148;
const chipY = (i: number) => 34 + i * 25;
const LINE_Y = 262;
const byteX = (beat: number, byte: number) => 12 + beat * 60 + byte * 7;
const CLOCK_X = 96;
const CYCLE_W = 100;
const CLOCK_HI = 300;
const CLOCK_LO = 320;
const edgeX = (beat: number) => {
  const { clock, edge } = beatEdge(beat);
  return CLOCK_X + clock * CYCLE_W + (edge === "falling" ? CYCLE_W / 2 : 0);
};

export function BusBurst() {
  const t = useT();
  const [step, setStep] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const last = BUS_STEPS.length - 1;
  const current = step >= 0 ? BUS_STEPS[step]! : null;
  const beatsDone = bytesReceived(step) / BYTES_PER_BEAT;
  useTicker(playing && step < last, current?.kind === "beat" ? 550 : 1200, () => {
    setStep((s) => Math.min(s + 1, last));
    if (step + 1 >= last) setPlaying(false);
  });

  const send = () => {
    setStep(0);
    setPlaying(true);
  };
  const next = () => {
    setPlaying(false);
    setStep((s) => Math.min(s + 1, last));
  };
  const kind = current?.kind ?? "idle";
  const beat = current?.kind === "beat" ? current.beat : -1;
  const wave = Array.from({ length: 4 }, (_, c) => {
    const x = CLOCK_X + c * CYCLE_W;
    return `V${CLOCK_HI} H${x + CYCLE_W / 2} V${CLOCK_LO} H${x + CYCLE_W}`;
  }).join(" ");

  return (
    <Stage
      title={{ en: "Send one read", ja: "読み出しを1回送ろう", fr: "Envoyer une lecture" }}
      hint={{
        en: "Press Send a read to watch one whole read, or press Step to go one step at a time.",
        ja: "「読み出しを送る」で読み出しを最後まで見られます。「1ステップ」で1つずつ進めることもできます。",
        fr: "Appuyez sur « Envoyer une lecture » pour voir une lecture entière, ou sur « Une étape » pour avancer étape par étape.",
      }}
    >
      <svg
        viewBox="0 0 504 336"
        width="100%"
        role="img"
        aria-label={t({
          en: `The CPU and a RAM stick joined by two buses. ${bytesReceived(step)} of ${LINE_BYTES} bytes received.`,
          ja: `2本のバスでつながったCPUとRAMスティック。${LINE_BYTES}バイト中${bytesReceived(step)}バイトを受信済み。`,
          fr: `Le processeur et une barrette de RAM reliés par deux bus. ${bytesReceived(step)} octets reçus sur ${LINE_BYTES}.`,
        })}
      >
        <rect x={8} y={30} width={CPU_RIGHT - 8} height={180} rx={14} strokeWidth={3} style={{ fill: "var(--panel-2)", stroke: "var(--accent-2)" }} />
        <text x={79} y={58} textAnchor="middle" fontSize={18} fontWeight={800} style={{ fill: "var(--text)" }}>
          CPU
        </text>
        <rect x={14} y={112} width={130} height={84} rx={10} style={{ fill: "var(--panel)", stroke: "var(--line)" }} />
        <text x={79} y={134} textAnchor="middle" fontSize={13} style={{ fill: "var(--muted)" }}>
          {t({ en: "memory controller", ja: "メモリコントローラ", fr: "contrôleur mémoire" })}
        </text>
        <text x={79} y={170} textAnchor="middle" fontSize={20} fontWeight={800} style={{ fill: "var(--accent)", fontFamily: "var(--mono)" }}>
          {t({ en: `${bytesReceived(step)} bytes`, ja: `${bytesReceived(step)}バイト`, fr: `${bytesReceived(step)} octets` })}
        </text>

        <text x={(CPU_RIGHT + CONTACTS_X) / 2} y={CMD_Y - 12} textAnchor="middle" fontSize={13} style={{ fill: "var(--muted)" }}>
          {t({ en: "address and command bus", ja: "アドレス・コマンドバス", fr: "bus d’adresses et de commandes" })}
        </text>
        <line x1={CPU_RIGHT} x2={CONTACTS_X} y1={CMD_Y} y2={CMD_Y} strokeWidth={4} style={{ stroke: "var(--line)" }} />
        {Array.from({ length: CHIPS }, (_, i) => (
          <line key={i} x1={CPU_RIGHT} x2={CONTACTS_X} y1={DATA_Y + i * 4} y2={DATA_Y + i * 4} strokeWidth={2} style={{ stroke: beat >= 0 ? chipColor(i) : "var(--line)" }} />
        ))}
        <text x={(CPU_RIGHT + CONTACTS_X) / 2} y={DATA_Y + 50} textAnchor="middle" fontSize={13} style={{ fill: "var(--muted)" }}>
          {t({ en: "data bus: 64 wires", ja: "データバス：64本の配線", fr: "bus de données : 64 fils" })}
        </text>

        <text x={STICK_X + 60} y={16} textAnchor="middle" fontSize={15} fontWeight={800} style={{ fill: "var(--text)" }}>
          {t({ en: "RAM stick", ja: "RAMスティック", fr: "Barrette de RAM" })}
        </text>
        <rect x={STICK_X} y={24} width={120} height={210} rx={6} style={{ fill: "color-mix(in srgb, var(--good) 22%, var(--panel))", stroke: "var(--line)" }} />
        {Array.from({ length: 21 }, (_, i) => (
          <rect key={i} x={CONTACTS_X} y={28 + i * 10} width={14} height={6} rx={1} style={{ fill: "var(--warn)" }} />
        ))}
        {Array.from({ length: CHIPS }, (_, i) => (
          <g key={i} style={{ fill: beat >= 0 ? chipColor(i) : "var(--off)" }}>
            <motion.rect
              x={CHIP_X}
              y={chipY(i)}
              width={CHIP_W}
              height={19}
              rx={3}
              animate={{ opacity: kind === "wait" ? [1, 0.45, 1] : 1 }}
              transition={kind === "wait" ? { duration: 0.6, repeat: Infinity } : { duration: 0.2 }}
            />
            <text x={CHIP_X + CHIP_W / 2} y={chipY(i) + 14} textAnchor="middle" fontSize={12} style={{ fill: beat >= 0 ? "var(--bg)" : "var(--muted)", fontFamily: "var(--mono)" }}>
              {t({ en: `chip ${i}`, ja: `チップ${i}`, fr: `puce ${i}` })}
            </text>
          </g>
        ))}

        {(kind === "activate" || kind === "read") && (
          <motion.g key={kind} initial={{ x: CPU_RIGHT + 4 }} animate={{ x: CONTACTS_X - 96 }} transition={{ duration: 0.9, ease: "easeInOut" }}>
            <rect x={0} y={CMD_Y - 13} width={92} height={26} rx={6} style={{ fill: "var(--accent-2)" }} />
            <text x={46} y={CMD_Y + 5} textAnchor="middle" fontSize={12} fontWeight={800} style={{ fill: "var(--bg)", fontFamily: "var(--mono)" }}>
              {t(kind === "activate" ? { en: "Activate", ja: "アクティベート", fr: "Activation" } : { en: "Read", ja: "リード", fr: "Lecture" })}
            </text>
          </motion.g>
        )}
        {beat >= 0 && (
          <motion.g key={`beat-${beat}`} initial={{ x: CONTACTS_X - 72 }} animate={{ x: CPU_RIGHT + 4 }} transition={{ duration: 0.45, ease: "easeIn" }}>
            {Array.from({ length: CHIPS }, (_, i) => (
              <rect key={i} x={i * 9} y={DATA_Y - 12} width={8} height={52} rx={2} style={{ fill: chipColor(i) }} />
            ))}
          </motion.g>
        )}

        <text x={12} y={LINE_Y - 10} fontSize={13} style={{ fill: "var(--muted)" }}>
          {t({
            en: `cache line in the CPU: ${bytesReceived(step)} of ${LINE_BYTES} bytes`,
            ja: `CPUの中のキャッシュライン：${LINE_BYTES}バイト中 ${bytesReceived(step)}バイト`,
            fr: `ligne de cache du processeur : ${bytesReceived(step)} octets sur ${LINE_BYTES}`,
          })}
        </text>
        {Array.from({ length: BURST_LENGTH }, (_, b) =>
          Array.from({ length: BYTES_PER_BEAT }, (_, i) => (
            <rect
              key={`${b}-${i}`}
              x={byteX(b, i)}
              y={LINE_Y}
              width={6}
              height={18}
              rx={1.5}
              style={{ fill: b < beatsDone ? chipColor(i) : "var(--off)", transition: "fill .3s" }}
            />
          )),
        )}

        <text x={CLOCK_X - 14} y={CLOCK_LO - 2} textAnchor="end" fontSize={13} style={{ fill: "var(--muted)" }}>
          {t({ en: "clock", ja: "クロック", fr: "horloge" })}
        </text>
        <path d={`M${CLOCK_X} ${CLOCK_LO} ${wave}`} fill="none" strokeWidth={2} style={{ stroke: "var(--muted)" }} />
        {Array.from({ length: BURST_LENGTH }, (_, b) => (
          <g key={b}>
            <circle cx={edgeX(b)} cy={(CLOCK_HI + CLOCK_LO) / 2} r={8} style={{ fill: b < beatsDone ? "var(--accent)" : "var(--panel)", stroke: b === beat ? "var(--text)" : "var(--line)" }} strokeWidth={b === beat ? 2 : 1} />
            <text x={edgeX(b)} y={(CLOCK_HI + CLOCK_LO) / 2 + 4} textAnchor="middle" fontSize={10} fontWeight={700} style={{ fill: b < beatsDone ? "var(--bg)" : "var(--muted)" }}>
              {b + 1}
            </text>
          </g>
        ))}
      </svg>
      <div className="controls">
        <button type="button" className="btn primary" onClick={send} disabled={playing}>
          {t({ en: "Send a read", ja: "読み出しを送る", fr: "Envoyer une lecture" })}
        </button>
        <button type="button" className="btn" onClick={next} disabled={step >= last}>
          {t({ en: "Step", ja: "1ステップ", fr: "Une étape" })}
        </button>
        <button
          type="button"
          className="btn"
          onClick={() => {
            setPlaying(false);
            setStep(-1);
          }}
        >
          {t({ en: "Reset", ja: "リセット", fr: "Réinitialiser" })}
        </button>
      </div>
      <p className="addressing-status" aria-live="polite">
        {t(CAPTION[kind](beat))}
      </p>
    </Stage>
  );
}
