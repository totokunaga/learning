import { useState } from "react";
import { ThreeView } from "../../../components/ThreeView";
import { Steady } from "../../../components/ui";
import { T, useT, type Bi } from "../../../i18n";
import { MODELS, QUERIES, personName, run, type ModelId, type QueryId } from "./models";
import { QUERY_TEXT, queryLines } from "./queries";
import { buildShapes, type ShapesView } from "./shapesScene";
import { useNarrow } from "../../../components/useNarrow";

const MODEL: Record<ModelId, Bi> = {
  relational: { en: "Relational", ja: "リレーショナル" },
  document: { en: "Document", ja: "ドキュメント" },
  graph: { en: "Graph", ja: "グラフ" },
};

const LANGUAGE: Record<ModelId, Bi> = {
  relational: { en: "SQL, the query language of relational databases", ja: "SQL（リレーショナルデータベースのクエリ言語）" },
  document: { en: "MongoDB's JavaScript interface", ja: "MongoDBのJavaScriptのインターフェース" },
  graph: { en: "Cypher, the query language of the Neo4j graph database", ja: "Cypher（グラフデータベースNeo4jのクエリ言語）" },
};

const QUERY: Record<QueryId, Bi> = {
  resume: { en: "Show Lucy's résumé", ja: "ルーシーの履歴書を表示" },
  acme: { en: "Who worked at Acme?", ja: "アクメ社で働いたのはだれ？" },
  emigrants: { en: "Who was born in the US and lives in Europe?", ja: "アメリカ生まれで、ヨーロッパに住んでいるのはだれ？" },
};

const SHAPE: Record<ModelId, Bi> = {
  relational: {
    en: "Five tables. Each row holds one fact, and rows point to other rows by id.",
    ja: "5つの表です。1つの行に1つの事実が入り、行はidでほかの行を指します。",
  },
  document: {
    en: "One card per person holds their whole résumé. Place cards hold the place hierarchy.",
    ja: "1人に1枚のカードに、その人の履歴書がまるごと入っています。場所のカードには、場所の階層が入っています。",
  },
  graph: {
    en: "A vertex for each person, organization and place, joined by edges such as WORKED_AT, BORN_IN and WITHIN.",
    ja: "人、組織、場所がそれぞれ頂点になり、WORKED_AT、BORN_IN、WITHINなどの辺でつながっています。",
  },
};

export function Shapes() {
  const t = useT();
  const [model, setModel] = useState<ModelId>("relational");
  const [query, setQuery] = useState<QueryId>("resume");
  const [shot, setShot] = useState<ShapesView["run"]>(null);
  const narrow = useNarrow();
  const result = run(model, query);

  const ask = (m: ModelId, q: QueryId) => {
    const r = run(m, q);
    setShot({ id: (shot?.id ?? 0) + 1, steps: r.steps, people: r.people });
  };

  const view: ShapesView = { model, run: shot };
  const join = t({ en: ", ", ja: "、" });

  return (
    <>
      <div className="dm-pills" role="radiogroup" aria-label={t({ en: "Data model", ja: "データモデル" })}>
        {MODELS.map((m) => (
          <button
            key={m}
            type="button"
            role="radio"
            aria-checked={model === m}
            className={model === m ? "dm-pill on" : "dm-pill"}
            onClick={() => {
              setModel(m);
              setShot(null);
            }}
          >
            {t(MODEL[m])}
          </button>
        ))}
      </div>
      <ThreeView
        build={buildShapes}
        state={view}
        view={{ position: [0, 8, 8.2], target: [0, 0.6, 0] }}
        height={narrow ? 520 : 400}
        label={{
          en: "The same people, organizations and places stored as tables, as documents, or as a graph. The records a query reads light up in order.",
          ja: "同じ人、組織、場所を、表として、ドキュメントとして、グラフとして保存したようす。クエリが読んだレコードが順に光ります。",
        }}
      />
      <p className="dm-caption">
        <Steady all={MODELS.map((m) => t(SHAPE[m]))}>{t(SHAPE[model])}</Steady>
      </p>
      <div className="controls">
        {QUERIES.map((q) => (
          <button
            key={q}
            type="button"
            className={query === q ? "btn primary" : "btn"}
            onClick={() => {
              setQuery(q);
              ask(model, q);
            }}
          >
            {t(QUERY[q])}
          </button>
        ))}
      </div>
      <div className="dm-readout" aria-live="polite">
        <span>
          <T en="Answer" ja="答え" /> <b>{result.people.map((p) => t(personName(p))).join(join)}</b>
        </span>
        <span>
          <T en="Records read" ja="読んだレコード" /> <b className="mono">{result.reads}</b>
        </span>
        <span>
          <T en="Lines of query" ja="クエリの行数" /> <b className="mono">{queryLines(model, query)}</b>
        </span>
      </div>
      <div className="dm-code-head">{t(LANGUAGE[model])}</div>
      <pre className="dm-code">
        <code>{QUERY_TEXT[model][query].trim()}</code>
      </pre>
      <table className="dm-compare">
        <caption>{t(QUERY[query])}</caption>
        <thead>
          <tr>
            <th />
            <th>
              <T en="Records read" ja={<>読んだ<wbr />レコード</>} />
            </th>
            <th>
              <T en="Lines of query" ja={<>クエリの<wbr />行数</>} />
            </th>
            <th>
              <T en="Cost grows with" ja={<>コストが<wbr />増える原因</>} />
            </th>
          </tr>
        </thead>
        <tbody>
          {MODELS.map((m) => {
            const r = run(m, query);
            return (
              <tr key={m} className={m === model ? "on" : undefined}>
                <th>{t(MODEL[m])}</th>
                <td className="mono">{r.reads}</td>
                <td className="mono">{queryLines(m, query)}</td>
                <td>{r.scansAll ? <T en="every person stored" ja={<>保存している<wbr />人の数</>} /> : <T en="the size of the answer" ja={<>答えの<wbr />大きさ</>} />}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="dm-note">
        <T
          en="Simplified: this document store has an index on document ids only, so a question about the inside of documents reads all of them. MongoDB can also index fields inside documents. A graph read counts vertices, because each vertex keeps a list of its edges."
          ja="この図は単純にしています。このドキュメントストアには、ドキュメントのidのインデックスしかないので、ドキュメントの中身についての問いでは全部を読みます。MongoDBは、ドキュメントの中のフィールドにもインデックスを作れます。グラフでは頂点を読んだ数を数えています。それぞれの頂点が、自分の辺の一覧を持っているからです。"
        />
      </p>
    </>
  );
}
