import { useState } from "react";
import { motion } from "motion/react";
import { T, useT, type Bi } from "../../../i18n";
import { decide, EXAMPLES, ROUTES, RULES, sameChange, type Change, type ExampleId, type Route, type RuleId } from "./route";

const EXAMPLE_NAME: Record<ExampleId, Bi> = {
  "back-to-back": { en: "Allow back-to-back bookings", ja: "連続した予約を許可" },
  "room-size": { en: "Store each room's capacity", ja: "会議室の定員を保存" },
  "week-view": { en: "Redesign the week view", ja: "週表示を作り直す" },
  "guest-phones": { en: "Show guests' phone numbers", ja: "参加者の電話番号を表示" },
  "merge-tables": { en: "Merge two database tables", ja: "2つのテーブルを統合" },
};

/** One row per property. `risky` is the value that needs more care, and it is always the second button. */
const PROPERTIES: readonly { key: keyof Change; risky: boolean; name: Bi; safe: Bi; care: Bi }[] = [
  { key: "sensitive", risky: true, name: { en: "Payments or personal data", ja: "支払いや個人情報" }, safe: { en: "Not touched", ja: "触らない" }, care: { en: "Touched", ja: "触る" } },
  { key: "database", risky: true, name: { en: "Structure of the database", ja: "データベースの構造" }, safe: { en: "Same", ja: "そのまま" }, care: { en: "Changed", ja: "変える" } },
  { key: "large", risky: true, name: { en: "Size", ja: "大きさ" }, safe: { en: "Under 200 lines", ja: "200行未満" }, care: { en: "200 or more", ja: "200行以上" } },
  { key: "reversible", risky: false, name: { en: "Rolling it back", ja: "ロールバック" }, safe: { en: "Easy", ja: "簡単" }, care: { en: "Hard", ja: "難しい" } },
  { key: "covered", risky: false, name: { en: "Holdout scenarios", ja: "隠しシナリオ" }, safe: { en: "Check it", ja: "確認できる" }, care: { en: "Do not check it", ja: "確認できない" } },
];

const ROUTE: Record<Route, { icon: string; name: Bi; what: Bi }> = {
  auto: {
    icon: "🤖",
    name: { en: "Merges by itself", ja: "自動でマージ" },
    what: { en: "The checks passed, and that is enough.", ja: "チェックに合格していれば、それで十分です。" },
  },
  reviewer: {
    icon: "🧑‍💻",
    name: { en: "One reviewer", ja: "レビュアー1人" },
    what: { en: "Any teammate reads it before it merges.", ja: "マージの前に、チームのだれか1人が読みます。" },
  },
  specialist: {
    icon: "🧑‍🔬",
    name: { en: "Specialist", ja: "専門の担当者" },
    what: { en: "The person who knows that area reads it.", ja: "その分野に詳しい人が読みます。" },
  },
};

const RULE: Record<RuleId, { when: Bi; why: Bi }> = {
  sensitive: {
    when: { en: "Touches payments or personal data", ja: "支払いや個人情報に触る" },
    why: { en: "A mistake costs customers money or privacy.", ja: "間違えると、お客さんのお金や個人情報に被害が出ます。" },
  },
  "database-stuck": {
    when: { en: "Changes the database and is hard to roll back", ja: "データベースを変え、ロールバックも難しい" },
    why: { en: "Lost data does not come back with the old code.", ja: "コードを元に戻しても、消えたデータは戻りません。" },
  },
  database: {
    when: { en: "Changes the database", ja: "データベースを変える" },
    why: { en: "Every other part of the app reads the same data.", ja: "アプリのほかの部分もすべて、同じデータを読んでいます。" },
  },
  stuck: {
    when: { en: "Hard to roll back", ja: "ロールバックが難しい" },
    why: { en: "A mistake stays with users while you repair it.", ja: "直すまでのあいだ、利用者が間違いの影響を受け続けます。" },
  },
  uncovered: {
    when: { en: "Not checked by the holdout", ja: "隠しシナリオで確認できない" },
    why: { en: "Passing the checks says nothing about this part.", ja: "チェックに合格しても、この部分が正しいとは言えません。" },
  },
  large: {
    when: { en: "200 lines or more", ja: "200行以上" },
    why: { en: "A big change has more places for a mistake to hide.", ja: "変更が大きいほど、間違いが隠れる場所も増えます。" },
  },
};

export function Router() {
  const t = useT();
  const [change, setChange] = useState<Change>(EXAMPLES[0]!.change);
  const { route, matched } = decide(change);

  return (
    <div className="people-router">
      <div className="people-label">
        <T en="Changes to the meeting room app" ja="会議室アプリの変更の例" />
      </div>
      <div className="people-pills">
        {EXAMPLES.map((e) => {
          const on = sameChange(e.change, change);
          return (
            <button key={e.id} type="button" aria-pressed={on} className={on ? "people-pill on" : "people-pill"} onClick={() => setChange(e.change)}>
              {t(EXAMPLE_NAME[e.id])}
            </button>
          );
        })}
      </div>

      <div className="people-props">
        {PROPERTIES.map((p) => (
          <div key={p.key} className="people-prop" role="radiogroup" aria-label={t(p.name)}>
            <span className="people-prop-name">{t(p.name)}</span>
            <span className="people-seg">
              {[!p.risky, p.risky].map((value) => {
                const on = change[p.key] === value;
                const care = value === p.risky;
                return (
                  <button
                    key={String(value)}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    className={`people-seg-btn${on ? " on" : ""}${care ? " care" : ""}`}
                    onClick={() => setChange({ ...change, [p.key]: value })}
                  >
                    {t(care ? p.care : p.safe)}
                  </button>
                );
              })}
            </span>
          </div>
        ))}
      </div>

      <div className="people-exits" aria-live="polite">
        {ROUTES.map((r) => (
          <div key={r} className={`people-exit ${r}${r === route ? " on" : ""}`}>
            <div className="people-exit-slot">
              {r === route && (
                <motion.span layoutId="people-change" className="people-box" transition={{ type: "spring", stiffness: 260, damping: 26 }}>
                  <T en="change" ja="変更" />
                </motion.span>
              )}
            </div>
            <div className="people-exit-name">
              <span aria-hidden>{ROUTE[r].icon}</span> {t(ROUTE[r].name)}
            </div>
            <div className="people-exit-what">{t(ROUTE[r].what)}</div>
          </div>
        ))}
      </div>

      <div className="people-label">
        <T en="The rules. The strictest one that matches decides." ja="ルール（当てはまるもののうち、いちばん厳しいもので決まります）" />
      </div>
      <ol className="people-rules">
        {RULES.map((r) => {
          const on = matched.includes(r.id);
          return (
            <li key={r.id} className={`people-rule ${r.route}${on ? " on" : ""}`}>
              <span className="people-rule-mark" aria-hidden>
                {on ? "●" : "○"}
              </span>
              <span className="people-rule-text">
                <span className="people-rule-when">{t(RULE[r.id].when)}</span>
                <span className="people-rule-why">{t(RULE[r.id].why)}</span>
              </span>
              <span className="people-rule-route">{t(ROUTE[r.route].name)}</span>
            </li>
          );
        })}
        <li className={`people-rule auto${matched.length === 0 ? " on" : ""}`}>
          <span className="people-rule-mark" aria-hidden>
            {matched.length === 0 ? "●" : "○"}
          </span>
          <span className="people-rule-text">
            <span className="people-rule-when">
              <T en="None of the above" ja="どれにも当てはまらない" />
            </span>
            <span className="people-rule-why">
              <T en="Small, checked, and quick to undo." ja="小さくて、確認ずみで、すぐ元に戻せる変更です。" />
            </span>
          </span>
          <span className="people-rule-route">{t(ROUTE.auto.name)}</span>
        </li>
      </ol>
      <p className="people-note">
        <T
          en="These rules, and the limit of 200 lines, are this course's example and not a standard. A real team writes its own, from the mistakes that would hurt its own users."
          ja="このルールも200行という線引きも、このコースが用意した例で、業界の標準ではありません。実際のチームは、どんな間違いが起きると自分たちの利用者が困るかを考えて、独自のルールを決めます。"
        />
      </p>
    </div>
  );
}
