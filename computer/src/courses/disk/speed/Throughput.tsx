import { useState } from "react";
import { motion } from "motion/react";
import { T, useT, type Bi } from "../../../i18n";
import { DRIVES, SEQUENTIAL_MBPS, iops, type DriveId } from "./timing";

type Metric = "mbps" | "iops";

const NAME: Record<DriveId, Bi> = {
  hdd: { en: "HDD", ja: "HDD" },
  sata: { en: "SATA SSD", ja: "SATA SSD" },
  nvme: { en: "NVMe SSD", ja: "NVMe SSD" },
};

const VALUE: Record<Metric, (id: DriveId) => number> = {
  mbps: (id) => SEQUENTIAL_MBPS[id],
  iops: (id) => iops(id),
};

/** Two significant digits: the model gives typical values, not measurements. */
const fmt = (n: number) => {
  const step = 10 ** Math.max(0, Math.floor(Math.log10(n)) - 1);
  return (Math.round(n / step) * step).toLocaleString("en-US");
};

export function Throughput() {
  const t = useT();
  const [metric, setMetric] = useState<Metric>("mbps");
  const value = VALUE[metric];
  const max = Math.max(...DRIVES.map(value));
  const times = (id: DriveId) => Math.round(value(id) / value("hdd"));

  return (
    <>
      <div className="sp-pills" role="radiogroup" aria-label={t({ en: "What to measure", ja: "何を測るか" })}>
        <button type="button" role="radio" aria-checked={metric === "mbps"} className={metric === "mbps" ? "sp-pill on" : "sp-pill"} onClick={() => setMetric("mbps")}>
          <T en="One big file: MB per second" ja="大きなファイル1つ：1秒に何MB" />
        </button>
        <button type="button" role="radio" aria-checked={metric === "iops"} className={metric === "iops" ? "sp-pill on" : "sp-pill"} onClick={() => setMetric("iops")}>
          <T en="Scattered blocks: reads per second" ja="ばらばらのブロック：1秒に何回" />
        </button>
      </div>
      <div className="sp-bars" role="table" aria-label={t(metric === "mbps" ? { en: "Read speed for one big file", ja: "大きなファイル1つを読む速さ" } : { en: "Scattered reads per second, one at a time", ja: "ばらばらのブロックを1回ずつ読んだときの、1秒あたりの回数" })}>
        {DRIVES.map((id) => (
          <div key={id} className="sp-bar-row" role="row" title={`${t(NAME[id])}: ${fmt(value(id))}`}>
            <span className="sp-bar-name" role="rowheader">
              {t(NAME[id])}
            </span>
            <span className="sp-bar-track" role="cell">
              <motion.span className="sp-bar" initial={false} animate={{ width: `${Math.max(0.5, (value(id) / max) * 100)}%` }} transition={{ type: "spring", stiffness: 90, damping: 18 }} />
              <span className="sp-bar-value mono">
                {fmt(value(id))} {metric === "mbps" ? "MB/s" : t({ en: "reads/s", ja: "回/秒" })}
              </span>
            </span>
          </div>
        ))}
      </div>
      <p className="sp-caption">
        {metric === "mbps"
          ? t({
              en: `For one big file, the NVMe SSD is ${times("nvme")} times as fast as the HDD. The SATA SSD has the same flash, but its link carries at most 600 MB/s. Makers rate real SATA SSDs at up to about 560 MB/s. The fastest PCIe 4.0 SSDs reach about 7,000 MB/s.`,
              ja: `大きなファイル1つなら、NVMe SSDはHDDの${times("nvme")}倍の速さです。SATA SSDも同じフラッシュを使っていますが、接続が600 MB/sで頭打ちになります。本物のSATA SSDの公称値は最大で約560 MB/s、いちばん速いPCIe 4.0のSSDは約7,000 MB/sです。`,
            })
          : t({
              en: `For scattered blocks read one at a time, the NVMe SSD does ${times("nvme")} times as many reads as the HDD. The SATA SSD does ${times("sata")} times as many. The link makes little difference here. The HDD's moving parts set its speed.`,
              ja: `ばらばらのブロックを1回ずつ読むと、NVMe SSDはHDDの${times("nvme")}倍、SATA SSDは${times("sata")}倍の回数を読めます。ここでは接続のちがいはほとんど関係ありません。HDDの速さを決めているのは、動く部品です。`,
            })}
      </p>
    </>
  );
}
