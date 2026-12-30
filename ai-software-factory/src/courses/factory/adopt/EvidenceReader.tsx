import { useState } from "react";
import { motion } from "motion/react";
import { T, useT, type Bi } from "../../../i18n";
import { about, type Chart, type Direction, type EvidenceId, type Kind, type Question } from "./evidence";

const QUESTION: Record<Question, { ask: Bi; verdict: Bi }> = {
  speed: {
    ask: { en: "Does more work get finished?", ja: "終わる仕事は増える？" },
    verdict: {
      en: "Probably, but by less than the amount of code suggests. The two sources that say yes did not run an experiment, and the one that did could not settle it.",
      ja: "おそらく増えますが、コードの量が増えるほどには増えません。「はい」に傾く2つの資料は実験ではなく、実験をした1つの資料では決着がつきませんでした。",
    },
  },
  quality: {
    ask: { en: "Does quality hold up?", ja: "品質は保てる？" },
    verdict: {
      en: "Not by itself. Three sources point to more problems. The one good result comes from a project where people judged each change.",
      ja: "何もしなければ、保てません。3つの資料は、問題が増える方向を示しています。一方、良い結果が出た1つは、人が変更を1つずつ判断しているプロジェクトのものです。",
    },
  },
  unread: {
    ask: { en: "Can people stop reading the code?", ja: "人はコードを読まなくてよい？" },
    verdict: {
      en: "Nobody has shown it either way. The two companies contradict each other, so treat it as an open question. Keep people reading until your own numbers say otherwise.",
      ja: "どちらとも、まだ示されていません。2社の話も正反対なので、答えの出ていない問題だと考えましょう。自分たちの数字で「読まなくても大丈夫だ」とわかるまでは、人が読み続けます。",
    },
  },
};
const QUESTIONS = Object.keys(QUESTION) as Question[];

const KIND: Record<Kind, { name: Bi; means: Bi }> = {
  observational: {
    name: { en: "Observational study", ja: "観察研究" },
    means: { en: "It watches what happened to firms that made their own choices.", ja: "導入を自分で決めた会社に、何が起きたかを調べます。" },
  },
  trial: {
    name: { en: "Controlled trial", ja: "比較実験" },
    means: { en: "Chance decides which tasks use AI, so other causes even out. This is the strongest kind here.", ja: "AIを使う作業をくじで決めるので、ほかの原因の影響がならされます。ここにある中では、いちばん強い種類の証拠です。" },
  },
  benchmark: {
    name: { en: "Benchmark check", ja: "ベンチマークの検証" },
    means: { en: "It tests models on a fixed set of tasks, not at a real company.", ja: "実際の会社ではなく、決まった問題集でモデルを調べます。" },
  },
  survey: {
    name: { en: "Survey", ja: "アンケート" },
    means: { en: "It asks people what they do and what they see.", ja: "何をしているか、どう見えているかを、本人に聞きます。" },
  },
  vendor: {
    name: { en: "Company report", ja: "企業のレポート" },
    means: { en: "A company studies its customers' data and sells a product on the same subject.", ja: "会社が顧客のデータを調べたものですが、その会社は同じ分野の製品を売っています。" },
  },
  account: {
    name: { en: "A team's own account", ja: "当事者の話" },
    means: { en: "One team tells what happened to it.", ja: "1つのチームが、自分たちに起きたことを語ったものです。" },
  },
};

const DIRECTION: Record<Direction, { mark: string; name: Bi }> = {
  yes: { mark: "▲", name: { en: "points to yes", ja: "「はい」に傾く" } },
  no: { mark: "▼", name: { en: "points to no", ja: "「いいえ」に傾く" } },
  unclear: { mark: "◆", name: { en: "unclear", ja: "はっきりしない" } },
};

function Bars({ chart }: { chart: Chart }) {
  const t = useT();
  const lows = chart.rows.map((r) => Math.min(0, r.low ?? r.value));
  const highs = chart.rows.map((r) => Math.max(0, r.high ?? r.value));
  const min = Math.min(...lows);
  const max = chart.scale === "share" ? 100 : Math.max(...highs);
  const at = (v: number) => ((v - min) / (max - min)) * 100;
  const text = (v: number) => (chart.scale === "share" ? `${v}%` : `${v > 0 ? "+" : "−"}${Math.abs(v)}%`);

  return (
    <div className="adopt-bars">
      <div className="adopt-bars-title">{t(chart.title)}</div>
      {chart.rows.map((r) => (
        <div key={r.label.en} className="adopt-bar-row">
          <span className="adopt-bar-label">{t(r.label)}</span>
          <span className="adopt-track">
            <motion.span
              className={r.value < 0 ? "adopt-bar below" : "adopt-bar"}
              style={{ left: `${at(Math.min(0, r.value))}%` }}
              initial={{ width: 0 }}
              animate={{ width: `${at(Math.max(0, r.value)) - at(Math.min(0, r.value))}%` }}
              transition={{ duration: 0.35 }}
            />
            {r.low !== undefined && r.high !== undefined && <span className="adopt-range" style={{ left: `${at(r.low)}%`, width: `${at(r.high) - at(r.low)}%` }} />}
            <span className="adopt-zero" style={{ left: `${at(0)}%` }} />
          </span>
          <span className="adopt-bar-value">
            {text(r.value)}
            {r.low !== undefined && r.high !== undefined && <small>{t({ en: `${text(r.low)} to ${text(r.high)}`, ja: `${text(r.low)}〜${text(r.high)}` })}</small>}
          </span>
        </div>
      ))}
    </div>
  );
}

function Debate() {
  const t = useT();
  return (
    <div className="adopt-debate">
      <div className="adopt-side yes">
        <div className="adopt-side-name">{"StrongDM"}</div>
        <p className="adopt-quote">
          {t({
            en: '"non-interactive development where specs + scenarios drive agents that write code, run harnesses, and converge without human review."',
            ja: "「仕様とシナリオに沿って動くエージェントが、コードを書き、テストの仕組みを動かし、人のレビューなしで完成へ近づいていく、対話のいらない開発」",
          })}
        </p>
        <p>
          <T
            en="It says this works in its own team. It keeps scenarios outside the code, tests against copies of services such as Slack, and says to spend at least $1,000 in tokens per engineer per day. The article gives no numbers on mistakes."
            ja="自社のチームでは、このやり方がうまくいっているという話です。シナリオをコードの外に置き、Slackなどのサービスの複製を使ってテストします。また、トークンには、エンジニア1人につき1日1,000ドル以上使うべきだと書いています。ただし、間違いの数についてのデータは、記事にありません。"
          />
        </p>
      </div>
      <div className="adopt-side no">
        <div className="adopt-side-name">{"HumanLayer"}</div>
        <p className="adopt-quote">{t({ en: '"the lights off factory does not work."', ja: "「無人ファクトリーはうまくいかない」" })}</p>
        <p>
          <T
            en="It tried for about four months and rewrote the code by hand. It argues that tests do not see code getting harder to change. The author admits that he cannot prove the general claim."
            ja="このやり方を約4か月試したあと、コードを手で書き直しました。そして、コードがだんだん変えにくくなっていっても、テストではわからないと主張しています。ただし、どこでも同じになるとは証明できないと、筆者自身が認めています。"
          />
        </p>
      </div>
      <p className="adopt-why">
        <strong>
          <T en="Why can both be honest?" ja="どちらも正直な話だとしたら、なぜ結果が違うのでしょうか？" />
        </strong>{" "}
        <T
          en="They built different things. The amount of testing, the money spent, the kind of product, and the models may all differ. Neither compares itself with a similar team that kept reading the code."
          ja="2社が作ったものは、別物だからです。テストの量も、かけたお金も、製品の種類も、使ったモデルも違うかもしれません。しかも、どちらの会社も、コードを読み続けた似たチームとは比べていません。"
        />
      </p>
    </div>
  );
}

export function EvidenceReader() {
  const t = useT();
  const [question, setQuestion] = useState<Question>("speed");
  const [open, setOpen] = useState<EvidenceId>("E1");
  const list = about(question);
  const e = list.find((x) => x.id === open) ?? list[0]!;

  return (
    <div className="adopt-reader">
      <div className="adopt-questions" role="radiogroup" aria-label={t({ en: "Question", ja: "問い" })}>
        {QUESTIONS.map((q) => (
          <button key={q} type="button" role="radio" aria-checked={q === question} className={q === question ? "adopt-question on" : "adopt-question"} onClick={() => setQuestion(q)}>
            {t(QUESTION[q].ask)}
          </button>
        ))}
      </div>

      {question === "unread" && <Debate />}

      <div className="adopt-cards">
        {list.map((x) => {
          const p = x.points[question]!;
          return (
            <button key={x.id} type="button" aria-pressed={x.id === e.id} className={`adopt-card ${p.direction}${x.id === e.id ? " on" : ""}`} onClick={() => setOpen(x.id)}>
              <span className="adopt-card-direction">
                <span aria-hidden>{DIRECTION[p.direction].mark}</span> {t(DIRECTION[p.direction].name)}
              </span>
              <span className="adopt-card-who">{t(x.who)}</span>
              <span className="adopt-card-short">{t(p.short)}</span>
            </button>
          );
        })}
      </div>

      <div className="adopt-detail" aria-live="polite">
        <div className="adopt-detail-who">{t(e.who)}</div>
        <p className="adopt-kind">
          <span className="adopt-kind-name">{t(KIND[e.kind].name)}</span> {t(KIND[e.kind].means)}
        </p>
        <p>{t(e.finding)}</p>
        {e.chart && <Bars key={e.id} chart={e.chart} />}
        <p className="adopt-cannot">
          <strong>
            <T en="What it cannot show." ja="ここからはわからないこと。" />
          </strong>{" "}
          {t(e.cannot)}
        </p>
      </div>

      <p className="adopt-verdict">
        <strong>
          <T en="Taken together." ja="まとめると。" />
        </strong>{" "}
        {t(QUESTION[question].verdict)}
      </p>
    </div>
  );
}
