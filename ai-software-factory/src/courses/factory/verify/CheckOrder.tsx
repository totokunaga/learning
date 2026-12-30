import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { SHAPES } from "../../../components/scene/shapes";
import { useTicker } from "../../../components/ui";
import { T, useLang, useT, type Bi, type Lang } from "../../../i18n";
import { catchAll, catchFlaw, CHEAP_FIRST, CHECKS, FLAWS, move, type CheckId, type FlawId, type Spent } from "./checks";

const CHECK_LABEL: Readonly<Record<CheckId, Bi>> = {
  lint: { en: "Lint", ja: "リント" },
  types: { en: "Type check", ja: "型チェック" },
  tests: { en: "Visible tests", ja: "見えるテスト" },
  holdout: { en: "Holdout", ja: "隠しシナリオ" },
  judge: { en: "LLM judge", ja: "LLMによる審査" },
  person: { en: "A person", ja: "人" },
};

const FLAW_LABEL: Readonly<Record<FlawId, Bi>> = {
  unused: { en: "Leaves an unused variable", ja: "使わない変数が残っている" },
  type: { en: "Passes text where a number goes", ja: "数値のところに文字列を渡す" },
  overlap: { en: "Allows two meetings at once", ja: "同じ時間の会議を2つ認める" },
  gamed: { en: "Only looks right to the tests", ja: "テストに通るだけのコード" },
  scope: { en: "Also changes the login page", ja: "ログインページまで変える" },
  "wrong-spec": { en: "Follows a spec that was wrong", ja: "仕様どおりだが、仕様が間違い" },
};

/** The order in a team where a reviewer looks before the machines do. */
const START: readonly CheckId[] = ["person", "judge", "holdout", "tests", "types", "lint"];

function time(seconds: number, lang: Lang): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  const parts = lang === "en" ? [m && `${m} min`, s && `${s} s`] : [m && `${m}分`, s && `${s}秒`];
  return parts.filter(Boolean).join(lang === "en" ? " " : "") || (lang === "en" ? "0 s" : "0秒");
}
const money = (cents: number) => `$${(cents / 100).toFixed(2)}`;

const BEST = catchAll(CHEAP_FIRST);

/** The flaw itself, moving down the list until a check catches it. */
function Flaw() {
  return (
    <motion.span layoutId="ver-flaw" className="ver-flaw" transition={{ type: "spring", stiffness: 300, damping: 32 }} aria-hidden>
      <svg viewBox="0 0 24 24">
        <path d={SHAPES.bug} fill="currentColor" fillRule="evenodd" />
      </svg>
    </motion.span>
  );
}

export function CheckOrder() {
  const t = useT();
  const lang = useLang();
  const [order, setOrder] = useState(START);
  const [flaw, setFlaw] = useState<FlawId>("unused");
  const { ran, ...spent } = catchFlaw(order, flaw);
  const last = ran.length - 1;
  const reduced = useReducedMotion();
  /** How many checks the flaw has gone past. A new flaw or a new order starts it from the top. */
  const [passed, setPassed] = useState(0);
  const at = reduced ? last : Math.min(passed, last);
  useTicker(at < last, 700, () => setPassed(at + 1));
  const all = catchAll(order);
  const isBest = all.seconds === BEST.seconds && all.cents === BEST.cents;

  const pick = (f: FlawId) => {
    setFlaw(f);
    setPassed(0);
  };
  const reorder = (next: readonly CheckId[]) => {
    setOrder(next);
    setPassed(0);
  };

  const readout = (label: Bi, value: Spent, tone: string) => (
    <div className="ver-readout">
      <span className="ver-readout-name">{t(label)}</span>
      <span className={`ver-readout-value mono ${tone}`}>
        {time(value.seconds, lang)} · {money(value.cents)}
      </span>
    </div>
  );

  return (
    <div>
      <div className="ver-pills" role="radiogroup" aria-label={t({ en: "Flaw in the change", ja: "変更にひそむ問題" })}>
        <span className="ver-pills-label">
          <T en="Flaw" ja="問題" />
        </span>
        {FLAWS.map((f) => (
          <button key={f} type="button" role="radio" aria-checked={f === flaw} className={f === flaw ? "ver-pill on" : "ver-pill"} onClick={() => pick(f)}>
            {t(FLAW_LABEL[f])}
          </button>
        ))}
      </div>

      <ol className="ver-order">
        {order.map((id, i) => {
          const state = i < at ? "missed" : i > last ? "idle" : i > at ? "waiting" : at === last ? "caught" : "looking";
          const c = CHECKS[id];
          return (
            <motion.li key={id} layout transition={{ type: "spring", stiffness: 400, damping: 34 }} className={`ver-check ${state}`}>
              <span className="ver-check-n mono">{i === at ? <Flaw /> : i + 1}</span>
              <span className="ver-check-name">{t(CHECK_LABEL[id])}</span>
              <span className="ver-check-cost mono">
                {time(c.seconds, lang)} · {money(c.cents)}
              </span>
              <span className="ver-check-state">
                {t({ missed: { en: "sees nothing", ja: "気づかない" }, caught: { en: "catches it", ja: "見つける" }, idle: { en: "never runs", ja: "実行されない" }, looking: { en: "looking", ja: "確認中" }, waiting: { en: "", ja: "" } }[state])}
              </span>
              <span className="ver-check-move">
                <button type="button" disabled={i === 0} onClick={() => reorder(move(order, i, -1))} aria-label={t({ en: `Move ${CHECK_LABEL[id].en} up`, ja: `${CHECK_LABEL[id].ja}を上へ` })}>
                  ▲
                </button>
                <button type="button" disabled={i === order.length - 1} onClick={() => reorder(move(order, i, 1))} aria-label={t({ en: `Move ${CHECK_LABEL[id].en} down`, ja: `${CHECK_LABEL[id].ja}を下へ` })}>
                  ▼
                </button>
              </span>
            </motion.li>
          );
        })}
      </ol>

      <div className="ver-readouts">
        {readout({ en: "To catch this flaw", ja: "この問題を見つけるまで" }, spent, "")}
        {readout({ en: "To catch all six, one change each", ja: "6つの問題を1件ずつ見つけるまで" }, all, isBest ? "good" : "warn")}
        {readout({ en: "The least any order needs for all six", ja: "いちばんよい順番の場合" }, BEST, "")}
      </div>
      <p className="ver-story" aria-live="polite">
        {isBest ? (
          <T
            en="No order does better. The fast checks remove the easy flaws first, so the person sees only the change that a machine cannot judge."
            ja="これよりよい順番はありません。速いチェックが簡単な問題を先に取り除くので、人が見るのは、機械には判断できない変更だけです。"
          />
        ) : (
          <T en="Some other order catches the same six flaws for less." ja="同じ6つの問題を、もっと少ない時間と費用で見つけられる順番があります。" />
        )}
      </p>
      <div className="controls">
        <button type="button" className="btn" disabled={order === START} onClick={() => reorder(START)}>
          <T en="Reset the order" ja="順番を元に戻す" />
        </button>
      </div>
      <p className="ver-note">
        <T
          en="Every time and price is made up, and so is the person who catches everything. Real reviewers miss things too."
          ja="時間と金額はどれも架空の数字です。また、ここでは人がすべての問題を見つけることにしていますが、実際のレビュアーは見落とすこともあります。"
        />
      </p>
    </div>
  );
}
