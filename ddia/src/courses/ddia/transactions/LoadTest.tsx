import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { T, useT, type Bi } from "../../../i18n";
import { LOAD_LEVELS, measure, type LoadLevel, type LoadResult } from "./load";

const CLIENTS = [1, 2, 4, 8, 16] as const;
const ROWS = [100, 50, 20, 10, 5, 2] as const;

const NAME: Record<LoadLevel, Bi> = {
  "read-committed": { en: "Read committed", ja: "リードコミッテッド" },
  "two-phase-locking": { en: "2PL", ja: "2PL" },
  ssi: { en: "SSI", ja: "SSI" },
};

type Gauge = { name: Bi; unit: Bi; value: (r: LoadResult) => number; max: (all: readonly LoadResult[], clients: number) => number; bad?: boolean };

const GAUGES: readonly Gauge[] = [
  {
    name: { en: "Committed per second", ja: "1秒あたりのコミット数" },
    unit: { en: "/s", ja: "/秒" },
    value: (r) => r.perSecond,
    // The most this many clients can finish: one transaction every 4 ms each.
    max: (_, clients) => clients * 250,
  },
  {
    name: { en: "Attempts aborted", ja: "アボートされた試行" },
    unit: { en: "%", ja: "%" },
    value: (r) => r.abortRate,
    max: () => 100,
    bad: true,
  },
  {
    name: { en: "p99 time to commit", ja: "コミットまでの時間のp99" },
    unit: { en: " ms", ja: " ms" },
    value: (r) => r.p99,
    max: (all) => Math.max(20, ...all.map((r) => r.p99)),
    bad: true,
  },
  {
    name: { en: "Increments lost, per 100 commits", ja: "消えた足し算（コミット100件あたり）" },
    unit: { en: "", ja: "" },
    value: (r) => r.lostPer100,
    max: () => 100,
    bad: true,
  },
];

export function LoadTest() {
  const t = useT();
  const [c, setC] = useState(3);
  const [r, setR] = useState(3);
  const clients = CLIENTS[c]!;
  const rows = ROWS[r]!;
  const results = useMemo(() => LOAD_LEVELS.map((level) => measure({ level, clients, rows })), [clients, rows]);
  const [rc, tpl, ssi] = results as [LoadResult, LoadResult, LoadResult];

  return (
    <>
      <div className="tx-sliders">
        <label className="tx-slider">
          <span>
            <T en="Clients at once" ja="同時に動くクライアント" />: <strong className="mono">{clients}</strong>
          </span>
          <input type="range" min={0} max={CLIENTS.length - 1} step={1} value={c} onChange={(e) => setC(Number(e.target.value))} />
        </label>
        <label className="tx-slider">
          <span>
            <T en="Rows they share" ja="共有する行の数" />: <strong className="mono">{rows}</strong>
          </span>
          <input type="range" min={0} max={ROWS.length - 1} step={1} value={r} onChange={(e) => setR(Number(e.target.value))} />
        </label>
      </div>
      <div className="tx-gauges">
        {GAUGES.map((g) => {
          const max = g.max(results, clients);
          return (
            <div key={g.name.en} className="tx-gauge" role="table" aria-label={t(g.name)}>
              <div className="tx-gauge-name">{t(g.name)}</div>
              {LOAD_LEVELS.map((level, i) => {
                const v = g.value(results[i]!);
                return (
                  <div key={level} className="tx-gauge-row" role="row">
                    <span className="tx-gauge-level" role="rowheader">
                      {t(NAME[level])}
                    </span>
                    <span className="tx-gauge-track" role="cell">
                      <motion.span
                        className={g.bad && v > 0 ? "tx-gauge-bar bad" : "tx-gauge-bar"}
                        initial={false}
                        animate={{ width: `${Math.max(0.5, Math.min(100, (v / max) * 100))}%` }}
                        transition={{ type: "spring", stiffness: 90, damping: 18 }}
                      />
                    </span>
                    <span className="tx-gauge-value mono">
                      {v.toLocaleString("en-US")}
                      {t(g.unit)}
                    </span>
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
      <p className="tx-caption">
        {clients === 1
          ? t({
              en: "With one client, nothing runs at the same time, so every level gives the same numbers and nothing goes wrong.",
              ja: "クライアントが1つなら、同時に動くものがないので、どの分離レベルでも数字は同じで、何もおかしくなりません。",
            })
          : t({
              en: `With ${clients} clients on ${rows} rows, read committed never aborts, but it loses ${rc.lostPer100} of every 100 increments. 2PL and SSI lose none. Instead they abort ${tpl.abortRate}% and ${ssi.abortRate}% of attempts and commit ${tpl.perSecond.toLocaleString("en-US")} and ${ssi.perSecond.toLocaleString("en-US")} transactions per second.`,
              ja: `${clients}個のクライアントが${rows}行を共有すると、リードコミッテッドは一度もアボートしませんが、足し算100回のうち${rc.lostPer100}回が消えます。2PLとSSIは1回も消えません。そのかわり、試行の${tpl.abortRate}%と${ssi.abortRate}%がアボートし、1秒あたりのコミットは${tpl.perSecond.toLocaleString("en-US")}件と${ssi.perSecond.toLocaleString("en-US")}件です。`,
            })}
      </p>
    </>
  );
}
