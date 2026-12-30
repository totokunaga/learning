import { useState } from "react";
import { motion } from "motion/react";
import { T, useT, type Bi } from "../../../i18n";
import { ACTOR_NAME, ActorIcon } from "./actors";
import { ACCOUNTS, account, type Account, type AccountId, type Reading } from "./claims";

const READING: Readonly<Record<Reading, Bi>> = {
  nobody: { en: "Nobody", ja: "だれも読まない" },
  person: { en: "A person", ja: "人" },
  asked: { en: "A person, when asked", ja: "頼まれた人" },
};

function Loop({ a }: { a: Account }) {
  const t = useT();
  return (
    <div className="what-loop">
      <ol>
        {a.loop.map((s, i) => (
          <motion.li key={`${a.id}-${i}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.12, duration: 0.25 }}>
            <span className="what-loop-who">
              <ActorIcon actor={s.by} /> {t(ACTOR_NAME[s.by])}
            </span>
            <span>
              <span className="what-loop-n">{i + 1}</span> {t(s.does)}
            </span>
          </motion.li>
        ))}
      </ol>
      <p className="what-loop-back">
        {a.backTo === null ? (
          <T en="He describes no loop." ja="繰り返しについては書いていません。" />
        ) : (
          <T en={`↺ Then back to step ${a.backTo + 1}.`} ja={`↺ そのあと、手順${a.backTo + 1}に戻ります。`} />
        )}
      </p>
    </div>
  );
}

export function Accounts() {
  const t = useT();
  const [picked, setPicked] = useState<AccountId>("shapiro");
  const [seen, setSeen] = useState<ReadonlySet<AccountId>>(new Set(["shapiro"]));
  const a = account(picked);

  const pick = (id: AccountId) => {
    setPicked(id);
    setSeen((s) => new Set(s).add(id));
  };

  return (
    <div>
      <div className="what-picker" role="group" aria-label={t({ en: "Accounts", ja: "説明" })}>
        {ACCOUNTS.map((x) => (
          <button key={x.id} type="button" className={x.id === picked ? "what-pick on" : "what-pick"} aria-pressed={x.id === picked} onClick={() => pick(x.id)}>
            {t(x.who)}
          </button>
        ))}
      </div>

      <div className="what-account" aria-live="polite">
        <p className="what-about">{t(a.about)}</p>
        <blockquote>{t({ en: `"${a.quote.en}"`, ja: `「${a.quote.ja}」（訳）` })}</blockquote>
        <Loop a={a} />
        <dl className="what-facts">
          <div>
            <dt>
              <T en="Who writes the code" ja="コードを書くのは" />
            </dt>
            <dd>{t(a.writes)}</dd>
          </div>
          <div>
            <dt>
              <T en="Who reads it" ja="コードを読むのは" />
            </dt>
            <dd>{t(a.reads)}</dd>
          </div>
          <div>
            <dt>
              <T en="What keeps it going" ja="仕事を進めるもの" />
            </dt>
            <dd>{t(a.drives)}</dd>
          </div>
        </dl>
      </div>

      <table className="what-table">
        <thead>
          <tr>
            <th scope="col">
              <T en="Account" ja="説明" />
            </th>
            <th scope="col">
              <T en="Writes" ja="書く" />
            </th>
            <th scope="col">
              <T en="Reads" ja="読む" />
            </th>
            <th scope="col">
              <T en="Keeps it going" ja="進めるもの" />
            </th>
          </tr>
        </thead>
        <tbody>
          {ACCOUNTS.map((x) => {
            const open = seen.has(x.id);
            return (
              <tr key={x.id} className={x.id === picked ? "on" : undefined}>
                <th scope="row">{t(x.who)}</th>
                <td>{open ? t({ en: "Agents", ja: "エージェント" }) : "?"}</td>
                <td className={open ? `reading ${x.reading}` : undefined}>{open ? t(READING[x.reading]) : "?"}</td>
                <td>{open ? t(x.drivesShort) : "?"}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="what-verdict">
        {seen.size < ACCOUNTS.length ? (
          <T
            en={`Open all four to fill in the table. ${ACCOUNTS.length - seen.size} to go.`}
            ja={`4つとも開くと表が埋まります。あと${ACCOUNTS.length - seen.size}つです。`}
          />
        ) : (
          <T
            en="The first column is the same in every row. The second is where they disagree."
            ja="「書く」の列はどの行も同じですが、「読む」の列では意見が分かれています。"
          />
        )}
      </p>
    </div>
  );
}
