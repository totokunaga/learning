import { MotionConfig } from "motion/react";
import { RealPhotos } from "../../components/RealPhotos";
import { Callout, KeyTerms, Metrics, Stage, Term } from "../../components/ui";
import { GLOSSARY } from "../../glossary";
import { T } from "../../i18n";
import { Rename } from "./data-models/Rename";
import { Shapes } from "./data-models/Shapes";
import "./DataModels.css";

export default function DataModelsLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        <T
          en={
            <>
              A job site stores résumés. Each one has a name, several jobs, a few schools, and the places where the
              person was born and lives. In a program, a résumé is an object with lists inside it. A database cannot
              store a program's objects directly, so it needs a general shape for data, such as tables, documents, or
              a graph. That shape is the <strong>data model</strong>. It decides which questions are easy to ask and
              which ones are slow or awkward.
            </>
          }
          ja={
            <>
              求人サイトは履歴書を保存します。履歴書には、名前、いくつかの職歴と学歴、生まれた場所と住んでいる場所があります。プログラムの中では、履歴書は中にリストを持ったオブジェクトです。データベースはプログラムのオブジェクトをそのまま保存できないので、表、ドキュメント、グラフといった、データの一般的な形が必要になります。この形を
              <strong>データモデル</strong>
              といいます。データモデルによって、どの問いが簡単に聞けて、どの問いが遅くなったり面倒になったりするかが決まります。
            </>
          }
        />
      </p>
      <KeyTerms
        terms={[
          {
            term: { en: "Data model", ja: "データモデル" },
            def: {
              en: "The general shape a database gives data, such as tables, documents, or a graph, and the operations it offers on that shape.",
              ja: "データベースがデータに与える一般的な形（表、ドキュメント、グラフなど）と、その形に対してできる操作。",
            },
          },
          {
            term: { en: "Relational model", ja: "リレーショナルモデル" },
            def: {
              en: "Data lives in tables of rows. A row refers to a row in another table by its id. SQL databases use this model.",
              ja: "データを、行の集まりである表に入れるモデル。行は、ほかの表の行をidで指します。SQLのデータベースはこのモデルを使います。",
            },
          },
          {
            term: { en: "Document model", ja: "ドキュメントモデル" },
            def: {
              en: "Each record is one self-contained document, often JSON, with lists and nested objects inside it.",
              ja: "1つのレコードを、それだけで完結した1つのドキュメント（多くはJSON）として保存するモデル。中にリストや入れ子のオブジェクトを持てます。",
            },
          },
          {
            term: { en: "Graph model", ja: "グラフモデル" },
            def: {
              en: "Data is vertices, such as people and places, joined by edges, such as BORN_IN. Any vertex can link to any other.",
              ja: "人や場所などを頂点にし、それをBORN_INのような辺でつなぐモデル。どの頂点も、ほかのどの頂点ともつながれます。",
            },
          },
          {
            term: { en: "Join", ja: "結合（ジョイン）" },
            def: {
              en: "Combining records that point to each other, such as a job row and the company row its id names, into one answer.",
              ja: "たがいを指しているレコードを組み合わせて、1つの答えにすること。たとえば、職歴の行と、そのidが指す会社の行を合わせます。",
            },
          },
          {
            term: { en: "Normalization", ja: "正規化" },
            def: {
              en: "Storing each human-readable fact once and referring to it by id everywhere else, so a change needs one write.",
              ja: "人が読む情報を1か所にだけ保存し、ほかの場所からはidで指すこと。変更するときの書き込みが1回ですみます。",
            },
          },
          {
            term: { en: "Schema", ja: "スキーマ" },
            def: {
              en: "The description of what fields a record has and what type each one is. Schema-on-write checks it when data is stored, schema-on-read leaves it to the code that reads.",
              ja: "レコードがどんなフィールドを持ち、それぞれがどんな型かの決まり。書き込み時スキーマは保存するときに確かめ、読み取り時スキーマは読むコードにまかせます。",
            },
          },
          {
            term: { en: "Declarative query language", ja: "宣言的なクエリ言語" },
            def: {
              en: "A language where you describe the result you want, not the steps to get it. The database picks the steps. SQL and Cypher are examples.",
              ja: "手順ではなく、ほしい結果を書く言語。手順はデータベースが選びます。SQLやCypherがその例です。",
            },
          },
        ]}
      />

      <h2>
        <T en="One world, three shapes" ja="1つの世界、3つの形" />
      </h2>
      <p>
        <T
          en={
            <>
              The <strong>relational model</strong>, proposed by Edgar Codd in 1970, splits the résumé into tables: one
              row for the person, one row per job, one row per school, each pointing back by id. The{" "}
              <strong>document model</strong> keeps the résumé whole, like the object in the program. A résumé is a
              tree, since one person has many jobs and each job belongs to one person, so a document fits it well. The{" "}
              <strong>graph model</strong> turns every person, company and place into a vertex and every relationship
              into an edge.
            </>
          }
          ja={
            <>
              1970年にエドガー・コッドが提案した<strong>リレーショナルモデル</strong>
              は、履歴書を表に分けます。人に1行、職歴1つに1行、学校1つに1行で、それぞれがidで人を指します。
              <strong>ドキュメントモデル</strong>
              は、プログラムの中のオブジェクトと同じように、履歴書をまるごと保存します。1人に職歴がたくさんあり、職歴はそれぞれ1人のものなので、履歴書は木の形をしています。だからドキュメントによく合います。
              <strong>グラフモデル</strong>は、人、会社、場所をすべて頂点にし、関係をすべて辺にします。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Each shape answers some questions cheaply. Showing one résumé reads one document, but several tables.
              Asking who worked at one company crosses many résumés, which tables and graphs handle with an{" "}
              <Term def={GLOSSARY.foundations_index}>index</Term>. Asking
              who was born in the United States is harder than it looks, because Lucy's birthplace is Idaho, and the
              database has to know that Idaho is inside the United States.
            </>
          }
          ja={
            <>
              どの形にも、安く答えられる問いがあります。履歴書を1つ表示するなら、ドキュメントは1つ読むだけですが、表ならいくつも読みます。ある会社で働いた人をたずねると、たくさんの履歴書にまたがります。表やグラフなら、<Term def={GLOSSARY.foundations_index}>インデックス</Term>を使って答えられます。アメリカ生まれの人をたずねるのは、見た目より難しい問いです。ルーシーの生まれた場所はアイダホ州なので、データベースは、アイダホ州がアメリカの中にあることを知っていなければなりません。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Same data, three models", ja: "同じデータ、3つのモデル" }}
        hint={{
          en: "Pick a model, then ask each question. Watch which records light up, and compare the counts and the query in the table.",
          ja: "モデルを選んでから、それぞれの問いを聞いてみましょう。どのレコードが光るかを見て、表の数とクエリを比べましょう。",
        }}
      >
        <Shapes />
      </Stage>
      <p>
        <T
          en={
            <>
              The SQL and Cypher queries above say what result to return, not how to find it. They are{" "}
              <strong>declarative</strong>. The database's query optimizer decides which index to use and in which
              order to visit the records. The document version of the place question is ordinary code with a loop. It
              is imperative, so the database cannot reorder or speed up its steps.
            </>
          }
          ja={
            <>
              上のSQLとCypherのクエリは、どうやって探すかではなく、どんな結果を返すかを書いています。これが
              <strong>宣言的</strong>
              な書き方です。どのインデックスを使い、どの順でレコードを見るかは、データベースのクエリオプティマイザが決めます。場所の問いのドキュメント版は、ループを使ったふつうのコードです。これは命令的な書き方なので、データベースは手順を並べかえたり速くしたりできません。
            </>
          }
        />
      </p>
      <Callout kind="analogy">
        <p>
          <T
            en={
              <>
                CSS is declarative too. The rule <code>li.selected &gt; p</code> says which elements should turn blue,
                and the browser finds them, even after the page changes. Doing the same in JavaScript means a loop over
                every <code>li</code> element, and the color stays when the class goes away.
              </>
            }
            ja={
              <>
                CSSも宣言的な言語です。<code>li.selected &gt; p</code>
                というルールは、どの要素を青くするかだけを書いていて、要素を探すのはブラウザです。ページが変わっても、ブラウザが探し直します。JavaScriptで同じことをすると、すべての
                <code>li</code>
                要素をループで調べることになり、クラスが外れても色は残ってしまいます。
              </>
            }
          />
        </p>
      </Callout>

      <h2>
        <T en="How to measure it" ja="測り方" />
      </h2>
      <p>
        <T
          en={
            <>
              The book's LinkedIn résumé stores the region as <code>us:91</code>, an id, instead of the text "Greater
              Seattle Area." The id never needs to change, so the text lives in one place. Storing each fact once is{" "}
              <strong>normalization</strong>. It costs a join on every read, and the document model handles joins
              poorly. Copying the text into every résumé avoids the join, but then a rename has to find and rewrite
              every copy.
            </>
          }
          ja={
            <>
              本に出てくるLinkedInの履歴書は、地域を「Greater Seattle Area」という文字ではなく、
              <code>us:91</code>
              というidで保存しています。idは変える必要がないので、文字は1か所にだけあればすみます。1つの事実を1か所にだけ保存することを
              <strong>正規化</strong>
              といいます。そのかわり、読むたびに結合が必要で、ドキュメントモデルは結合が苦手です。履歴書ごとに文字をコピーすれば結合はいりませんが、名前が変わったときに、コピーをすべて探して書き直さなければなりません。
            </>
          }
        />
      </p>
      <Metrics
        rows={[
          {
            name: { en: "Records read per query", ja: "クエリ1回で読むレコード数" },
            how: {
              en: "Count the rows, documents or vertices a query touches. PostgreSQL's EXPLAIN ANALYZE shows rows per step, MongoDB's explain() shows totalDocsExamined, and Neo4j's PROFILE shows db hits.",
              ja: "クエリがふれた行、ドキュメント、頂点の数を数えます。PostgreSQLのEXPLAIN ANALYZEは段階ごとの行数を、MongoDBのexplain()はtotalDocsExaminedを、Neo4jのPROFILEはdb hitsを表示します。",
            },
            example: {
              en: "The book's LinkedIn profile spreads over a users table plus tables for positions, education and contact info, so loading it takes several lookups. As one JSON document, it takes one (DDIA pp. 30-32).",
              ja: "本に出てくるLinkedInのプロフィールは、usersの表と、職歴、学歴、連絡先の表に分かれているので、読み込むには何回も探す必要があります。1つのJSONドキュメントなら1回です（DDIA 30〜32ページ）。",
            },
          },
          {
            name: { en: "Copies of one fact", ja: "1つの事実のコピー数" },
            how: {
              en: "Count the records that store the same human-readable value, such as a company name. A normalized schema keeps it at 1. Each extra copy is one more write when the value changes.",
              ja: "会社の名前のような、人が読む同じ値を保存しているレコードを数えます。正規化したスキーマなら1つです。コピーが1つ増えるごとに、値が変わったときの書き込みが1回増えます。",
            },
            example: {
              en: "The book's LinkedIn profile stores the region as the id us:91 and the industry as the id 131, not as text, so one row holds each name (DDIA pp. 31-33).",
              ja: "本に出てくるLinkedInのプロフィールは、地域をidのus:91、業界をidの131で保存していて、文字では保存していません。名前は1つの行にだけあります（DDIA 31〜33ページ）。",
            },
          },
          {
            name: { en: "Length of a query", ja: "クエリの長さ" },
            how: {
              en: "Count the lines needed to ask the same question in each model's query language.",
              ja: "同じ問いを、それぞれのモデルのクエリ言語で書いたときの行数を数えます。",
            },
            example: {
              en: "Finding people born in the US who live in Europe takes 4 lines of Cypher and 29 lines of SQL with WITH RECURSIVE (DDIA p. 55).",
              ja: "アメリカ生まれでヨーロッパに住む人を探すクエリは、Cypherなら4行、WITH RECURSIVEを使ったSQLなら29行です（DDIA 55ページ）。",
            },
          },
          {
            name: { en: "Document size", ja: "ドキュメントの大きさ" },
            how: {
              en: "Bytes per document, from Object.bsonsize(doc) in MongoDB's shell. The database reads and rewrites a whole document even to change one field, so the book advises keeping documents small (DDIA p. 41).",
              ja: "ドキュメント1つあたりのバイト数です。MongoDBのシェルではObject.bsonsize(doc)で測れます。フィールドを1つ変えるだけでも、データベースはドキュメントをまるごと読み、書き直すので、本はドキュメントを小さく保つようにすすめています（DDIA 41ページ）。",
            },
            example: {
              en: "MongoDB refuses documents over 16 MiB, and allows at most 100 levels of nesting (MongoDB manual, Limits and Thresholds).",
              ja: "MongoDBは16 MiBを超えるドキュメントを受けつけず、入れ子は100段までです（MongoDBマニュアルの制限の一覧）。",
            },
          },
        ]}
      />
      <Stage
        title={{ en: "Rename a company", ja: "会社の名前を変える" }}
        hint={{
          en: "Rename Acme with copies, then with ids. Raise the number of résumés, and turn on the crash to see what a half-done rename leaves behind.",
          ja: "コピー方式とid方式で、それぞれアクメ社の名前を変えてみましょう。履歴書の数を増やしたり、途中で落ちるようにしたりして、名前の変更が途中で止まると何が残るかを見てみましょう。",
        }}
      >
        <Rename />
      </Stage>
      <Callout kind="idea">
        <p>
          <T
            en={
              <>
                Document databases are often called schemaless, but the code that reads a document still expects
                certain fields. The schema is checked when the data is read, not when it is written. To split a full
                name into first and last names, a relational database runs <code>ALTER TABLE</code> and rewrites the
                rows. A document database starts writing the new fields and leaves code that handles old documents
                without them.
              </>
            }
            ja={
              <>
                ドキュメントデータベースはよく「スキーマレス」と呼ばれますが、ドキュメントを読むコードは、決まったフィールドがあることを前提にしています。スキーマを確かめるのが、書くときではなく読むときなのです。フルネームを名と姓に分けるとき、リレーショナルデータベースでは
                <code>ALTER TABLE</code>
                を実行して行を書き直します。ドキュメントデータベースでは、新しいフィールドを書きはじめ、それがない古いドキュメントを扱うコードを残しておきます。
              </>
            }
          />
        </p>
      </Callout>

      <h2>
        <T en="In real life" ja="本物を見てみよう" />
      </h2>
      <p>
        <T
          en={
            <>
              <strong>IBM's IMS, 1968.</strong> The most popular business database of the 1970s began as a system for
              keeping track of stock in the Apollo space program, and IBM first sold it in 1968. IMS stored every
              record as a tree of records nested inside records, much like a JSON document. It handled one-to-many
              data well, but made many-to-many relationships hard and had no joins. Developers had to copy data or
              follow references by hand, the same choice document databases face today. IMS is still in use.
            </>
          }
          ja={
            <>
              <strong>IBMのIMS、1968年。</strong>
              1970年代にいちばん広く使われた業務用データベースIMSは、アポロ計画の在庫を管理するシステムとして始まり、1968年に初めて販売されました。IMSは、すべてのレコードを「レコードの中にレコードが入った木」として保存しました。JSONのドキュメントによく似ています。1対多のデータは得意でしたが、多対多の関係は難しく、結合もありませんでした。開発者はデータをコピーするか、参照を自分でたどるしかありませんでした。今のドキュメントデータベースがかかえる選択と同じです。IMSは今も使われています。
            </>
          }
        />
      </p>
      <RealPhotos ids={["apollo-11-launch", "ibm-system-360"]} />
      <p>
        <T
          en={
            <>
              <strong>Codd's relational model, 1970.</strong> Edgar Codd's paper "A Relational Model of Data for Large
              Shared Data Banks" put all data in plain tables and let the database, not the programmer, choose the path
              to the data. Many people doubted it could run fast. By the mid-1980s, relational databases and SQL were
              the usual choice for structured data, and they stayed on top for 25 to 30 years.
            </>
          }
          ja={
            <>
              <strong>コッドのリレーショナルモデル、1970年。</strong>
              エドガー・コッドの論文「A Relational Model of Data for Large Shared Data
              Banks」は、すべてのデータを単純な表に入れ、データへのたどり方をプログラマーではなくデータベースが選ぶようにしました。当時は、速く動くはずがないと疑う人がたくさんいました。それでも1980年代の半ばには、決まった構造のデータにはリレーショナルデータベースとSQLを使うのがふつうになり、その後25〜30年のあいだ、トップの座にありました。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              <strong>Facebook's social graph, 2013.</strong> Facebook keeps one graph whose vertices are people,
              places, events, check-ins and comments, and whose edges say who is friends with whom, who checked in
              where, and who commented on what. Its 2013 paper on TAO, the system that stores this graph, reports a
              billion reads and millions of writes per second over many petabytes, on thousands of machines.
            </>
          }
          ja={
            <>
              <strong>Facebookのソーシャルグラフ、2013年。</strong>
              Facebookは、人、場所、イベント、チェックイン、コメントを頂点にし、だれとだれが友だちか、だれがどこにチェックインしたか、だれが何にコメントしたかを辺にした、1つのグラフを持っています。このグラフを保存するシステムTAOについての2013年の論文によると、TAOは何千台ものマシンで動き、何ペタバイトものデータに対して、1秒に10億回の読み取りと数百万回の書き込みを処理しています。
            </>
          }
        />
      </p>
      <RealPhotos ids={["facebook-prineville"]} />
    </MotionConfig>
  );
}
