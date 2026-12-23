import { useState } from "react";
import { motion } from "motion/react";
import { T, useT, type Bi } from "../../../i18n";
import { LADDER, LATENCY_NS, humanScale, type LevelId, type Unit } from "./timing";

const NAME: Record<LevelId, Bi> = {
  ram: { en: "RAM", ja: "RAM" },
  nvme: { en: "NVMe SSD", ja: "NVMe SSD" },
  sata: { en: "SATA SSD", ja: "SATA SSD" },
  hdd: { en: "HDD", ja: "HDD" },
};

const UNIT: Record<Unit, Bi<(n: number) => string>> = {
  second: { en: (n) => `${n} second${n === 1 ? "" : "s"}`, ja: (n) => `${n}秒` },
  minute: { en: (n) => `${n} minutes`, ja: (n) => `${n}分` },
  hour: { en: (n) => `${n} hours`, ja: (n) => `${n}時間` },
  day: { en: (n) => `${n} days`, ja: (n) => `${n}日` },
};

/** Real latency, written the way an engineer would say it. */
function realTime(ns: number): string {
  if (ns < 1000) return `${Math.round(ns)} ns`;
  if (ns < 1e6) return `${Math.round(ns / 1000)} µs`;
  return `${(ns / 1e6).toFixed(1)} ms`;
}

/** Each zoom makes one rung fill the bar. */
const ZOOMS: readonly LevelId[] = ["hdd", "sata", "ram"];

export function Ladder() {
  const t = useT();
  const [fit, setFit] = useState<LevelId>("hdd");
  const full = LATENCY_NS[fit];

  return (
    <>
      <div className="sp-pills" role="radiogroup" aria-label={t({ en: "Zoom", ja: "拡大" })}>
        <span className="sp-pills-label">
          <T en="Make the bar fit" ja="バーの幅に合わせる" />
        </span>
        {ZOOMS.map((z) => (
          <button key={z} type="button" role="radio" aria-checked={z === fit} className={z === fit ? "sp-pill on" : "sp-pill"} onClick={() => setFit(z)}>
            {t(NAME[z])}
          </button>
        ))}
      </div>
      <div className="sp-ladder">
        <span className="sp-ladder-head" />
        <span className="sp-ladder-head">
          <T en="One scattered read" ja="ばらばらの読み出し1回" />
        </span>
        <span className="sp-ladder-head">
          <T en="If RAM took 1 second" ja="RAMが1秒だとしたら" />
        </span>
        {LADDER.map((id) => {
          const ns = LATENCY_NS[id];
          const share = ns / full;
          const human = humanScale(id);
          return (
            <div key={id} className="sp-rung">
              <strong className="sp-rung-name">{t(NAME[id])}</strong>
              <div className="sp-rung-track">
                <motion.div className="sp-rung-bar" initial={false} animate={{ width: `${Math.max(0.4, Math.min(1, share) * 100)}%` }} transition={{ type: "spring", stiffness: 90, damping: 18 }} />
                <span className="sp-rung-value mono">
                  {realTime(ns)}
                  {share > 1.05 && <em>{t({ en: ` · ${Math.round(share).toLocaleString("en-US")}× past the edge`, ja: ` ・ 表示幅の${Math.round(share).toLocaleString("en-US")}倍の長さ` })}</em>}
                </span>
              </div>
              <span className="sp-rung-human">{t(UNIT[human.unit])(human.n)}</span>
            </div>
          );
        })}
      </div>
      <p className="sp-caption">
        {fit === "hdd" ? (
          <T
            en="At the HDD's scale, RAM and both SSDs are too thin to see. Zoom in to find them."
            ja="HDDの目盛りでは、RAMもSSDも細すぎて見えません。拡大して探してみましょう。"
          />
        ) : fit === "sata" ? (
          t({
            en: `At SSD scale, the two SSDs are close. Both use the same kind of flash, and the flash read takes most of the time. The HDD bar would run ${Math.round(LATENCY_NS.hdd / LATENCY_NS.sata)} times past the edge.`,
            ja: `SSDの目盛りでは、2つのSSDはほとんど同じです。どちらも同じ種類のフラッシュを使い、時間のほとんどはフラッシュの読み出しにかかるからです。HDDのバーは、表示幅の${Math.round(LATENCY_NS.hdd / LATENCY_NS.sata)}倍の長さになります。`,
          })
        ) : (
          <T en="At RAM scale, even the fastest SSD bar runs hundreds of times past the edge." ja="RAMの目盛りでは、いちばん速いSSDのバーでさえ、表示幅の何百倍もの長さになります。" />
        )}
      </p>
    </>
  );
}
