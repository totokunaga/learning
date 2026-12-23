import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { T, useT, type Bi } from "../../../i18n";
import { PLANS, START, memory, recover, total, type Account, type Entry, type Mode } from "./atomicity";

const ACCOUNTS: readonly Account[] = ["account1", "account2"];
const ACCOUNT_NAME: Record<Account, Bi> = { account1: { en: "Account 1", ja: "口座1" }, account2: { en: "Account 2", ja: "口座2" } };

const MODES: readonly { mode: Mode; name: Bi }[] = [
  { mode: "separate", name: { en: "Two separate writes", ja: "別々の2回の書き込み" } },
  { mode: "transaction", name: { en: "One transaction", ja: "1つのトランザクション" } },
];

const entryText = (e: Entry): Bi =>
  e.kind === "commit"
    ? { en: `T${e.tx}: commit`, ja: `T${e.tx}：コミット` }
    : { en: `T${e.tx}: ${ACCOUNT_NAME[e.account].en} = $${e.value}`, ja: `T${e.tx}：${ACCOUNT_NAME[e.account].ja} = ${e.value}ドル` };

const money = (n: number): Bi => ({ en: `$${n.toLocaleString("en-US")}`, ja: `${n.toLocaleString("en-US")}ドル` });

export function Crash() {
  const t = useT();
  const [mode, setMode] = useState<Mode>("transaction");
  const [written, setWritten] = useState(0);
  const [crashed, setCrashed] = useState(false);
  const plan = PLANS[mode];
  const after = recover(plan, written);
  const balances = crashed ? after.balances : memory(plan, written);
  const sum = total(balances);
  const reset = () => {
    setWritten(0);
    setCrashed(false);
  };

  return (
    <>
      <div className="tx-pills" role="radiogroup" aria-label={t({ en: "How the app writes", ja: "アプリの書き方" })}>
        {MODES.map((m) => (
          <button
            key={m.mode}
            type="button"
            role="radio"
            aria-checked={m.mode === mode}
            className={m.mode === mode ? "tx-pill on" : "tx-pill"}
            onClick={() => {
              setMode(m.mode);
              reset();
            }}
          >
            {t(m.name)}
          </button>
        ))}
      </div>
      <div className="tx-crash">
        <div className="tx-crash-side">
          <div className="tx-crash-head">
            {crashed ? <T en="After the restart" ja="再起動のあと" /> : <T en="The database right now" ja="いまのデータベース" />}
          </div>
          <div className="tx-accounts">
            {ACCOUNTS.map((a) => (
              <div key={a} className={balances[a] === START[a] ? "tx-account" : "tx-account changed"}>
                <span className="tx-account-name">{t(ACCOUNT_NAME[a])}</span>
                <motion.span key={`${a}-${balances[a]}`} className="tx-account-value mono" initial={{ opacity: 0.2 }} animate={{ opacity: 1 }}>
                  {t(money(balances[a]))}
                </motion.span>
              </div>
            ))}
          </div>
          <p className={sum === 1000 ? "tx-total good" : "tx-total bad"}>
            {sum === 1000
              ? t({ en: `Total ${t(money(sum))}. No money is missing.`, ja: `合計${t(money(sum))}。なくなったお金はありません。` })
              : t({ en: `Total ${t(money(sum))}. $${1000 - sum} has vanished.`, ja: `合計${t(money(sum))}。${1000 - sum}ドルが消えました。` })}
          </p>
        </div>
        <div className="tx-crash-side">
          <div className="tx-crash-head">
            <T en="The log on disk" ja="ディスク上のログ" />
          </div>
          <ol className="tx-log-entries">
            {plan.map((e, i) => {
              const state = i >= written ? "todo" : crashed ? (after.kept[i] ? "kept" : "undone") : "logged";
              return (
                <li key={i} className={`tx-entry ${state}`}>
                  <span className="mono">{t(entryText(e))}</span>
                  <AnimatePresence>
                    {state === "kept" && (
                      <motion.span className="tx-entry-tag" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                        <T en="kept" ja="残る" />
                      </motion.span>
                    )}
                    {state === "undone" && (
                      <motion.span className="tx-entry-tag" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                        <T en="no commit: undone" ja="コミットなし：取り消し" />
                      </motion.span>
                    )}
                  </AnimatePresence>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
      <div className="controls">
        <button type="button" className="btn primary" disabled={crashed || written === plan.length} onClick={() => setWritten((n) => n + 1)}>
          <T en="Next step" ja="次へ" />
        </button>
        <button type="button" className="btn tx-plug" disabled={crashed} onClick={() => setCrashed(true)}>
          <T en="Pull the plug" ja="電源を抜く" />
        </button>
        <button type="button" className="btn" disabled={written === 0 && !crashed} onClick={reset}>
          <T en="Start over" ja="最初から" />
        </button>
      </div>
    </>
  );
}
