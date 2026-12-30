import { useState } from "react";
import { motion } from "motion/react";
import { T, useT, type Bi } from "../../../i18n";
import { CASE_LABEL, CasePicture } from "../context/CasePicture";
import { failing, HOLDOUT, VERSIONS, VISIBLE, type AttemptId, type Case } from "../example/booking";

const VERSION_LABEL: Readonly<Record<AttemptId, Bi>> = {
  gamed: { en: "Version 1", ja: "バージョン1" },
  "off-by-one": { en: "Version 2", ja: "バージョン2" },
  correct: { en: "Version 3", ja: "バージョン3" },
};

/** What is wrong with each version. Shown only after the holdout has run. */
const VERDICT: Readonly<Record<AttemptId, Bi>> = {
  gamed: {
    en: "This code never looks at the times. It accepts a booking only when nothing else is booked, which happens to be right for all three visible tests.",
    ja: "このコードは時刻をまったく見ておらず、ほかに予約がないときだけ受け付けます。ところが、見えるテスト3つでは、たまたまそれで正解になってしまいます。",
  },
  "off-by-one": {
    en: "This code uses > and < where it needs >= and <=. It refuses a meeting that starts exactly when another ends. No visible test asks about that.",
    ja: "このコードは、>=と<=にすべきところが>と<になっています。そのため、ほかの会議が終わる時刻ちょうどに始まる会議を断ってしまいます。しかし、見えるテストにはこのケースがありません。",
  },
  correct: {
    en: "This code follows the spec, so it passes scenarios its author never saw.",
    ja: "このコードは仕様どおりなので、書いたエージェントが見たことのないシナリオにも通ります。",
  },
};

type Ran = "nothing" | "visible" | "both";

function CaseRow({ c, got }: { c: Case; got: boolean | null }) {
  const t = useT();
  const word = (ok: boolean) => t(ok ? { en: "allow", ja: "予約できる" } : { en: "refuse", ja: "断る" });
  const state = got === null ? "waiting" : got === c.expected ? "pass" : "fail";
  return (
    <li className={`ver-case ${state}`}>
      <CasePicture id={c.id} />
      <div className="ver-case-text">
        <div>{t(CASE_LABEL[c.id])}</div>
        <div className="ver-case-want">
          {t({ en: "should ", ja: "正解：" })}
          {word(c.expected)}
          {got !== null && got !== c.expected && <span className="ver-case-got">{t({ en: `, but the code says ${word(got)}`, ja: `、コードの答え：${word(got)}` })}</span>}
        </div>
      </div>
      <motion.span key={state} className="ver-mark" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        {t({ waiting: { en: "not run", ja: "未実行" }, pass: { en: "pass", ja: "合格" }, fail: { en: "fail", ja: "不合格" } }[state])}
      </motion.span>
    </li>
  );
}

export function HoldoutLab() {
  const t = useT();
  const [version, setVersion] = useState<AttemptId>("gamed");
  const [ran, setRan] = useState<Readonly<Record<AttemptId, Ran>>>({ gamed: "nothing", "off-by-one": "nothing", correct: "nothing" });
  const { source, canBook } = VERSIONS[version];
  const now = ran[version];
  const hidden = failing(canBook, HOLDOUT);

  const badge = (id: AttemptId): Bi => {
    if (ran[id] === "nothing") return { en: "not checked", ja: "未チェック" };
    if (ran[id] === "visible") return { en: "tests pass", ja: "テスト合格" };
    return failing(VERSIONS[id].canBook, HOLDOUT).length ? { en: "holdout fails", ja: "隠しシナリオ不合格" } : { en: "holdout passes", ja: "隠しシナリオ合格" };
  };
  const answers = (cases: readonly Case[], shown: boolean) => cases.map((c) => <CaseRow key={c.id} c={c} got={shown ? canBook(c.existing, c.next) : null} />);

  return (
    <div>
      <div className="ver-versions" role="radiogroup" aria-label={t({ en: "Version to check", ja: "調べるバージョン" })}>
        {(Object.keys(VERSIONS) as AttemptId[]).map((id) => (
          <button key={id} type="button" role="radio" aria-checked={id === version} className={id === version ? "ver-version on" : "ver-version"} onClick={() => setVersion(id)}>
            <span>{t(VERSION_LABEL[id])}</span>
            <span className={`ver-badge ${ran[id]} ${failing(VERSIONS[id].canBook, HOLDOUT).length ? "bad" : "good"}`}>{t(badge(id))}</span>
          </button>
        ))}
      </div>
      <pre className="ver-code mono">
        <code>{`canBook = ${source}`}</code>
      </pre>

      <div className="ver-sets">
        <section>
          <div className="ver-set-title">
            <T en="Visible tests" ja="見えるテスト" />
            <span>
              <T en="The agent can read these" ja="エージェントも読める" />
            </span>
          </div>
          <ul className="ver-cases">{answers(VISIBLE, now !== "nothing")}</ul>
          <button type="button" className="btn primary" disabled={now !== "nothing"} onClick={() => setRan({ ...ran, [version]: "visible" })}>
            <T en="Run the visible tests" ja="見えるテストを動かす" />
          </button>
        </section>
        <section>
          <div className="ver-set-title">
            <T en="Holdout" ja="隠しシナリオ" />
            <span>
              <T en="The agent never sees these" ja="エージェントには見せない" />
            </span>
          </div>
          <ul className="ver-cases">{answers(HOLDOUT, now === "both")}</ul>
          <button type="button" className="btn primary" disabled={now !== "visible"} onClick={() => setRan({ ...ran, [version]: "both" })}>
            <T en="Run the holdout" ja="隠しシナリオを動かす" />
          </button>
        </section>
      </div>

      <div className="ver-result" aria-live="polite">
        {now === "nothing" && <T en="Nothing has run yet. Read the code and guess whether it is right." ja="まだ何も動かしていません。コードを読んで、正しいかどうか予想してみましょう。" />}
        {now === "visible" && (
          <T en="3 of 3 visible tests pass. On this evidence, all three versions look equally good." ja="見えるテストは3つとも合格です。ここまでの結果だけなら、3つのバージョンはどれも同じくらいよく見えます。" />
        )}
        {now === "both" && (
          <>
            <p>{t(VERDICT[version])}</p>
            <p>
              <span className="ver-heard-label">
                <T en="The agent hears" ja="エージェントに伝わるのは" />
              </span>{" "}
              <span className="mono">{hidden.length ? "holdout failed" : "merged"}</span>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
