import { useMemo, useState } from "react";
import { T, useLang, useT, type Bi } from "../../../i18n";
import { Readout, Slider, Stats, plural } from "../../../components/viz";
import { clean, SPECS, STEPS, type Detected, type Rule, type Settings, type Step, type Verdict } from "./crawl";
import { qualityFor } from "./model";
import { PAGES, TEST_SET, type Page } from "./pages";

const STEP_NAMES: Readonly<Record<Step, Bi>> = {
  language: { en: "Language", ja: "言語" },
  rules: { en: "Rules", ja: "ルール" },
  quality: { en: "Quality model", ja: "品質モデル" },
  dedup: { en: "Near duplicates", ja: "重複" },
  test: { en: "Test questions", ja: "テスト問題" },
};
const LANG_NAMES: Readonly<Record<Exclude<Detected, "unknown">, Bi>> = {
  en: { en: "English", ja: "英語" },
  ja: { en: "Japanese", ja: "日本語" },
  es: { en: "Spanish", ja: "スペイン語" },
  zh: { en: "Chinese", ja: "中国語" },
};
const RULE_NAMES: Readonly<Record<Rule, Bi>> = {
  length: { en: `fewer than ${SPECS.en.minLength} words`, ja: `${SPECS.ja.minLength}文字未満` },
  placeholder: { en: "placeholder text", ja: "ダミーの文章" },
  bracket: { en: "a curly bracket {", ja: "波かっこ {" },
  hash: { en: "too many # signs", ja: "#が多すぎる" },
  bullets: { en: "over 90% of lines are list items", ja: "9割以上の行が箇条書き" },
  stopWords: { en: "fewer than 2 of the, of, and, to...", ja: "は、が、を などが2種類未満" },
};

const site = (id: string) => PAGES.find((p) => p.id === id)!.site;

function reason(v: Verdict, threshold: number): Bi {
  const d = v.dropped!;
  const at = STEPS.indexOf(d.step) + 1;
  const why: Bi =
    d.step === "language"
      ? v.detected === "unknown"
        ? { en: "no language found", ja: "言語を判定できない" }
        : { en: `it reads as ${LANG_NAMES[v.detected].en}`, ja: `${LANG_NAMES[v.detected].ja}と判定` }
      : d.step === "rules"
        ? RULE_NAMES[d.rule!]
        : d.step === "quality"
          ? { en: `score ${v.score.toFixed(2)} < ${threshold.toFixed(2)}`, ja: `スコア ${v.score.toFixed(2)} < ${threshold.toFixed(2)}` }
          : d.step === "dedup"
            ? { en: `copy of ${site(d.copyOf!)}`, ja: `${site(d.copyOf!)} の写し` }
            : { en: "13 words from a test question", ja: "テスト問題と13文字が一致" };
  return { en: `Dropped at step ${at}: ${why.en}`, ja: `手順${at}で削除：${why.ja}` };
}

function PageText({ v, page }: { v: Verdict; page: Page }) {
  const t = useT();
  return (
    <div className="dc-text">
      {v.pieces.map((p, i) =>
        p.kind === "email" ? (
          <span key={i} className="dc-email">
            {t({ en: "[email removed]", ja: "［メールアドレスを削除］" })}
          </span>
        ) : (
          <span key={i}>{p.value}</span>
        ),
      )}
      <p className="dc-why">
        <b>{page.truth === "useful" ? <T en="Why it is useful: " ja="役に立つ理由：" /> : <T en="Why it is junk: " ja="不要な理由：" />}</b>
        {t(page.why)}
      </p>
    </div>
  );
}

export function Pipeline() {
  const t = useT();
  const lang = useLang();
  const [on, setOn] = useState<Settings["on"]>({ language: true, rules: true, quality: true, dedup: true, test: true });
  const [threshold, setThreshold] = useState(0.4);
  const [hideEmails, setHideEmails] = useState(true);
  const [open, setOpen] = useState<string>("library");
  const verdicts = useMemo(
    () => clean(PAGES.map((p) => ({ id: p.id, text: p.text[lang] })), lang, { on, threshold, hideEmails }, qualityFor(lang), TEST_SET[lang]),
    [lang, on, threshold, hideEmails],
  );
  const rows = verdicts.map((v, i) => ({ v, page: PAGES[i]! }));
  const kept = rows.filter((r) => !r.v.dropped);
  const lost = rows.filter((r) => r.v.dropped && r.page.truth === "useful");
  const slipped = kept.filter((r) => r.page.truth === "junk");
  const none = STEPS.every((s) => !on[s]);

  return (
    <div>
      <div className="dc-steps" role="group" aria-label={t({ en: "Steps of the pipeline", ja: "パイプラインの手順" })}>
        {STEPS.map((s, i) => (
          <button key={s} type="button" className={on[s] ? "viz-pill on" : "viz-pill"} aria-pressed={on[s]} onClick={() => setOn({ ...on, [s]: !on[s] })}>
            {i + 1}. {t(STEP_NAMES[s])}
          </button>
        ))}
        <button type="button" className={hideEmails ? "viz-pill on" : "viz-pill"} aria-pressed={hideEmails} onClick={() => setHideEmails(!hideEmails)}>
          <T en="Hide emails" ja="メールアドレスを隠す" />
        </button>
      </div>
      <Slider
        label={{ en: "Quality model keeps pages that score at least", ja: "品質モデルがページを保持するスコアの下限" }}
        value={threshold}
        min={0}
        max={0.9}
        step={0.05}
        format={(v) => v.toFixed(2)}
        onChange={setThreshold}
      />
      <Stats
        items={[
          { name: { en: "Pages kept", ja: "保持されたページ" }, value: `${kept.length} / ${rows.length}` },
          { name: { en: "Useful pages lost", ja: "削除された有用なページ" }, value: lost.length },
          { name: { en: "Junk kept", ja: "保持された不要なページ" }, value: slipped.length },
        ]}
      />
      <ul className="dc-pages">
        {rows.map(({ v, page }) => {
          const mistake = v.dropped ? (page.truth === "useful" ? "lost" : "") : page.truth === "junk" ? "slipped" : "";
          return (
            <li key={page.id} className={`dc-page ${v.dropped ? "dropped" : "kept"} ${mistake}`}>
              <button type="button" className="dc-row" aria-expanded={open === page.id} onClick={() => setOpen(open === page.id ? "" : page.id)}>
                <span className={`dc-truth ${page.truth}`}>{page.truth === "useful" ? t({ en: "✓ useful", ja: "✓ 有用" }) : t({ en: "✗ junk", ja: "✗ 不要" })}</span>
                <span className="dc-site">
                  {page.site}
                  <small>{t({ en: `quality score ${v.score.toFixed(2)}`, ja: `品質スコア ${v.score.toFixed(2)}` })}</small>
                </span>
                <span className="dc-verdict">
                  {v.dropped ? t(reason(v, threshold)) : t({ en: "Kept", ja: "保持" })}
                  {mistake === "lost" && <b>{t({ en: " · lost by mistake", ja: "・誤って削除" })}</b>}
                  {mistake === "slipped" && <b>{t({ en: " · slipped through", ja: "・すり抜けた" })}</b>}
                </span>
              </button>
              {open === page.id && <PageText v={v} page={page} />}
            </li>
          );
        })}
      </ul>
      <Readout>
        {none ? (
          <T en="With every step off, all 15 pages go into training, junk and copies included." ja="すべての手順をオフにすると、不要なページも写しも含めて、15ページすべてが学習に使われます。" />
        ) : (
          <>
            <T en={`${kept.length} of ${rows.length} pages ${plural(kept.length, "is", "are")} left. `} ja={`${rows.length}ページのうち${kept.length}ページが残りました。`} />
            {lost.length > 0 ? (
              <T
                en={`${lost.length} useful ${plural(lost.length, "page was", "pages were")} thrown away by mistake: ${lost.map((r) => r.page.site).join(", ")}. `}
                ja={`有用なページのうち${lost.length}つを、誤って捨てています（${lost.map((r) => r.page.site).join("、")}）。`}
              />
            ) : (
              <T en="No useful page was lost. " ja="有用なページは1つも失っていません。" />
            )}
            {slipped.length > 0 ? (
              <T
                en={`${slipped.length} junk ${plural(slipped.length, "page")} slipped through.`}
                ja={`一方で、不要なページが${slipped.length}つすり抜けました。`}
              />
            ) : (
              <T en="No junk is left." ja="不要なページは残っていません。" />
            )}
          </>
        )}
      </Readout>
    </div>
  );
}
