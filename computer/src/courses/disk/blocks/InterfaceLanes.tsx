import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { T, useT, type Bi } from "../../../i18n";
import { INTERFACES, linkMBps, transferSeconds, type InterfaceId } from "./interfaces";

const CORES = [0, 1, 2, 3];
const coreY = (i: number) => 31 + i * 52;
const OUT_X = 76;
const QUEUE_END = 296;
const DRIVE_X = 344;
const MERGE = { x: 140, y: 109 };
const FILE_BYTES = 4e9;

const fmt = (n: number, digits = 0) => n.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });

type Dot = { key: string; xs: number[]; ys: number[]; times: number[]; duration: number; delay: number };

function along(points: readonly (readonly [number, number])[]) {
  const lens = points.slice(1).map(([x, y], i) => Math.hypot(x - points[i]![0], y - points[i]![1]));
  const total = lens.reduce((a, b) => a + b, 0);
  let acc = 0;
  return {
    xs: points.map(([x]) => x),
    ys: points.map(([, y]) => y),
    times: [0, ...lens.map((l) => (acc += l) / total)],
  };
}

/** SATA: every core's commands squeeze into one queue and one narrow link, so they take turns. */
const SATA_DOTS: readonly Dot[] = CORES.map((i) => ({
  key: `s${i}`,
  ...along([
    [OUT_X, coreY(i)],
    [MERGE.x, MERGE.y],
    [QUEUE_END, MERGE.y],
    [DRIVE_X, MERGE.y],
  ]),
  duration: 3.2,
  delay: i * 0.8,
}));

/** NVMe: each core has its own queue, and the wide link carries all of them at once. */
const NVME_DOTS: readonly Dot[] = CORES.flatMap((i) =>
  [0, 1, 2].map((k) => ({
    key: `n${i}-${k}`,
    ...along([
      [OUT_X, coreY(i)],
      [DRIVE_X, coreY(i)],
    ]),
    duration: 1.2,
    delay: k * 0.4 + i * 0.1,
  })),
);

const ROWS: readonly { label: Bi; value: Record<InterfaceId, Bi | string> }[] = [
  {
    label: { en: "Link", ja: "接続" },
    value: {
      sata: { en: "one cable, 6 Gb/s", ja: "ケーブル1本、6 Gb/s" },
      nvme: { en: "PCIe 4.0, 4 lanes of 16 GT/s", ja: "PCIe 4.0、16 GT/s のレーン4本" },
    },
  },
  {
    label: { en: "Most data per second", ja: "1秒に運べる最大のデータ" },
    value: {
      sata: `${fmt(linkMBps(INTERFACES.sata))} MB/s`,
      nvme: `${fmt(linkMBps(INTERFACES.nvme))} MB/s`,
    },
  },
  {
    label: { en: "Command queues", ja: "コマンドの待ち行列" },
    value: {
      sata: { en: `${INTERFACES.sata.queues}`, ja: `${INTERFACES.sata.queues}本` },
      nvme: { en: `up to ${fmt(INTERFACES.nvme.queues)}`, ja: `最大${fmt(INTERFACES.nvme.queues)}本` },
    },
  },
  {
    label: { en: "Commands per queue", ja: "1本の待ち行列に入るコマンド" },
    value: {
      sata: { en: `${INTERFACES.sata.depth}`, ja: `${INTERFACES.sata.depth}個` },
      nvme: { en: `up to ${fmt(INTERFACES.nvme.depth)}`, ja: `最大${fmt(INTERFACES.nvme.depth)}個` },
    },
  },
  {
    label: { en: "Moving a 4 GB file at full link speed", ja: "4 GBのファイルを最大の速さで運ぶ時間" },
    value: {
      sata: { en: `${fmt(transferSeconds(INTERFACES.sata, FILE_BYTES), 1)} s`, ja: `${fmt(transferSeconds(INTERFACES.sata, FILE_BYTES), 1)}秒` },
      nvme: { en: `${fmt(transferSeconds(INTERFACES.nvme, FILE_BYTES), 2)} s`, ja: `${fmt(transferSeconds(INTERFACES.nvme, FILE_BYTES), 2)}秒` },
    },
  },
];

export function InterfaceLanes() {
  const t = useT();
  const reduce = useReducedMotion();
  const [id, setId] = useState<InterfaceId>("sata");
  const sata = id === "sata";
  const dots = sata ? SATA_DOTS : NVME_DOTS;
  const say = (v: Bi | string) => (typeof v === "string" ? v : t(v));

  return (
    <>
      <div className="bk-pills" role="radiogroup" aria-label={t({ en: "Interface", ja: "インターフェース" })}>
        {(["sata", "nvme"] as const).map((x) => (
          <button key={x} type="button" role="radio" aria-checked={x === id} className={x === id ? "bk-pill on" : "bk-pill"} onClick={() => setId(x)}>
            {x === "sata" ? "SATA" : "NVMe"}
          </button>
        ))}
      </div>
      <svg viewBox="0 0 420 214" className="bk-lanes" role="img" aria-label={t(sata ? { en: "Four CPU cores share one SATA queue and one narrow link", ja: "4つのCPUコアが、SATAの1本の待ち行列と細い接続を共有している図" } : { en: "Four CPU cores each have their own NVMe queue on a wide PCIe link", ja: "4つのCPUコアがそれぞれ自分のNVMeの待ち行列を持ち、太いPCIeの接続を使っている図" })}>
        {CORES.map((i) => (
          <g key={i}>
            <rect x={4} y={coreY(i) - 17} width={72} height={34} rx={7} fill="#1e293b" stroke="#475569" />
            <text x={40} y={coreY(i) + 5} textAnchor="middle" fontSize={14} fill="var(--text)">
              {t({ en: `core ${i}`, ja: `コア${i}` })}
            </text>
          </g>
        ))}
        {sata ? (
          <g>
            {CORES.map((i) => (
              <line key={i} x1={OUT_X} y1={coreY(i)} x2={MERGE.x} y2={MERGE.y} stroke="#475569" strokeWidth={2} />
            ))}
            <rect x={MERGE.x + 6} y={MERGE.y - 15} width={QUEUE_END - MERGE.x - 6} height={30} rx={6} fill="#111827" stroke="var(--accent-2)" />
            {Array.from({ length: 8 }, (_, k) => (
              <line key={k} x1={MERGE.x + 24 + k * 17} x2={MERGE.x + 24 + k * 17} y1={MERGE.y - 15} y2={MERGE.y + 15} stroke="#334155" />
            ))}
            <text x={(MERGE.x + QUEUE_END) / 2} y={MERGE.y - 22} textAnchor="middle" fontSize={13} fill="var(--accent-2)">
              {t({ en: "1 queue, 32 commands", ja: "待ち行列1本、コマンド32個" })}
            </text>
            <rect x={QUEUE_END} y={MERGE.y - 4} width={DRIVE_X - QUEUE_END} height={8} fill="#64748b" />
          </g>
        ) : (
          <g>
            <rect x={QUEUE_END} y={8} width={DRIVE_X - QUEUE_END} height={198} rx={8} fill="#64748b" opacity={0.55} />
            {CORES.map((i) => (
              <g key={i}>
                <rect x={OUT_X + 30} y={coreY(i) - 11} width={QUEUE_END - OUT_X - 30} height={22} rx={5} fill="#111827" stroke="var(--accent-2)" />
                <text x={OUT_X + 34} y={coreY(i) - 14} fontSize={12} fill="var(--accent-2)">
                  {t({ en: `queue ${i}`, ja: `待ち行列${i}` })}
                </text>
              </g>
            ))}
          </g>
        )}
        <rect x={DRIVE_X} y={14} width={72} height={186} rx={10} fill="#1e293b" stroke="var(--accent)" />
        <text x={DRIVE_X + 36} y={112} textAnchor="middle" fontSize={14} fontWeight={700} fill="var(--accent)">
          SSD
        </text>
        {dots.map((d) =>
          reduce ? null : (
            <motion.circle
              key={`${id}-${d.key}`}
              r={5}
              fill="var(--warn)"
              initial={{ cx: d.xs[0], cy: d.ys[0], opacity: 0 }}
              animate={{ cx: d.xs, cy: d.ys, opacity: d.xs.map(() => 1) }}
              transition={{ duration: d.duration, times: d.times, delay: d.delay, repeat: Infinity, ease: "linear" }}
            />
          ),
        )}
      </svg>
      <table className="bk-iface">
        <thead>
          <tr>
            <th />
            <th className={sata ? "on" : undefined}>SATA</th>
            <th className={sata ? undefined : "on"}>NVMe</th>
          </tr>
        </thead>
        <tbody>
          {ROWS.map((r) => (
            <tr key={r.label.en}>
              <th scope="row">{t(r.label)}</th>
              <td className={sata ? "on" : undefined}>{say(r.value.sata)}</td>
              <td className={sata ? undefined : "on"}>{say(r.value.nvme)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="bk-caption">
        {sata ? (
          <T
            en="SATA was designed for HDDs. One queue of 32 commands is plenty for a drive that finishes about 80 reads a second. An SSD can finish tens of thousands of reads a second, but every core has to wait its turn for the same queue."
            ja="SATAはHDDのために作られました。1秒に約80回しか読み出せないドライブなら、コマンド32個の待ち行列1本で十分です。SSDは1秒に何万回も読み出せますが、どのコアも同じ待ち行列の順番を待たなければなりません。"
          />
        ) : (
          <T
            en="NVMe was designed for flash. Each CPU core gets its own queue, so cores never wait for each other. The PCIe link also carries about 13 times as much data per second as SATA."
            ja="NVMeはフラッシュのために作られました。CPUコアごとに自分の待ち行列があるので、コアどうしが待ち合うことはありません。さらにPCIeの接続は、1秒にSATAの約13倍のデータを運べます。"
          />
        )}
      </p>
    </>
  );
}
