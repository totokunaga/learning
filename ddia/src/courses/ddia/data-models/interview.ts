import type { Diagram } from "../../../components/diagram/types";
import type { Interview } from "../../types";

const profile: Diagram = {
  kind: "flow",
  caption: {
    en: "The profile page reads one document, which points to normalized company and school tables by id. The recruiter search goes through an index on the company id inside each job.",
    ja: "プロフィールのページは1つのドキュメントを読み、そのドキュメントは正規化した会社と学校の表をidで指します。採用担当者の検索は、各職歴の中にある会社のidのインデックスを使います。",
  },
  nodes: [
    { id: "page", at: [0, 0], kind: "client", label: { en: "Profile page", ja: "プロフィールのページ" } },
    { id: "doc", at: [1, 0], kind: "store", label: { en: "Profile document", ja: "プロフィールのドキュメント" }, detail: { en: "jobs and schools inside", ja: "職歴と学歴を中に持つ" } },
    { id: "orgs", at: [2, 0], kind: "store", label: { en: "Companies, schools", ja: "会社と学校" }, detail: { en: "normalized tables", ja: "正規化した表" } },
    { id: "recruiter", at: [0, 1], kind: "client", label: { en: "Recruiter search", ja: "採用担当者の検索" } },
    { id: "index", at: [1, 1], kind: "store", label: { en: "Company id index", ja: "会社idのインデックス" }, detail: { en: "inside each job", ja: "各職歴の中" } },
  ],
  edges: [
    { from: "page", to: "doc", label: { en: "one read", ja: "1回で読む" } },
    { from: "doc", to: "orgs", label: { en: "by id", ja: "idで指す" } },
    { from: "recruiter", to: "index", label: { en: "search", ja: "検索" } },
    { from: "index", to: "doc" },
  ],
};

const split: Diagram = {
  kind: "flow",
  caption: {
    en: "Each database gets a different first step, then the same rolling upgrade to code that reads both shapes. Old rows are then backfilled in batches, or filled in from the full name when they are read.",
    ja: "最初の手順はデータベースごとに違い、そのあとは同じように、両方の形を読むコードへローリングアップグレードします。古い行は、数千行ずつ埋めるか、読むときにフルネームから埋めます。",
  },
  nodes: [
    { id: "pg", at: [0, 0], kind: "store", label: { en: "PostgreSQL", ja: "PostgreSQL" }, detail: { en: "ALTER TABLE, 2 nullable columns", ja: "ALTER TABLEで列を2つ足す" } },
    { id: "mongo", at: [0, 1], kind: "store", label: { en: "MongoDB", ja: "MongoDB" }, detail: { en: "schema checked on read", ja: "スキーマは読むときに確かめる" } },
    { id: "code", at: [1, 0], kind: "service", label: { en: "Rolling upgrade", ja: "ローリング アップグレード" }, detail: { en: "code that reads both shapes", ja: "両方の形を読むコード" } },
    { id: "backfill", at: [2, 0], kind: "service", label: { en: "Backfill", ja: "既存の行を埋める" }, detail: { en: "a few thousand rows at a time", ja: "数千行ずつ" } },
    { id: "fill", at: [2, 1], kind: "service", label: { en: "Fill on read", ja: "読むときに埋める" }, detail: { en: "from the full name", ja: "フルネームから" } },
  ],
  edges: [
    { from: "pg", to: "code" },
    { from: "mongo", to: "code" },
    { from: "code", to: "backfill" },
    { from: "code", to: "fill" },
  ],
};

const places: Diagram = {
  kind: "flow",
  caption: {
    en: "One user as a graph. The birthplace is a state and the home is a city, so the query follows one WITHIN edge to reach the United States and two to reach Europe.",
    ja: "1人の利用者をグラフで表したものです。生まれた場所は州、住んでいる場所は市なので、クエリはアメリカ合衆国までWITHINの辺を1本、ヨーロッパまで2本たどります。",
  },
  nodes: [
    { id: "user", at: [0, 1], kind: "client", label: { en: "User", ja: "利用者" } },
    { id: "idaho", at: [2, 0], kind: "store", label: { en: "Idaho", ja: "アイダホ州" }, detail: { en: "state", ja: "州" } },
    { id: "us", at: [3, 0], kind: "store", label: { en: "United States", ja: "アメリカ合衆国" }, detail: { en: "country", ja: "国" } },
    { id: "london", at: [1, 2], kind: "store", label: { en: "London", ja: "ロンドン" }, detail: { en: "city", ja: "市" } },
    { id: "uk", at: [2, 2], kind: "store", label: { en: "United Kingdom", ja: "イギリス" }, detail: { en: "country", ja: "国" } },
    { id: "europe", at: [3, 2], kind: "store", label: { en: "Europe", ja: "ヨーロッパ" }, detail: { en: "continent", ja: "大陸" } },
  ],
  edges: [
    { from: "user", to: "idaho", label: { en: "born in", ja: "生まれた場所" } },
    { from: "user", to: "london", label: { en: "lives in", ja: "住んでいる場所" } },
    { from: "idaho", to: "us", label: { en: "WITHIN", ja: "WITHIN" } },
    { from: "london", to: "uk", label: { en: "WITHIN", ja: "WITHIN" } },
    { from: "uk", to: "europe", label: { en: "WITHIN", ja: "WITHIN" } },
  ],
};

const rename: Diagram = {
  kind: "flow",
  caption: {
    en: "Each résumé keeps only the company id, and the name is stored once in the companies collection. A rename is one write, and pages read the name through a small cache.",
    ja: "履歴書は会社のidだけを持ち、社名は会社のコレクションに1回だけ保存します。改名は1回の書き込みで済み、ページは小さなキャッシュを通して社名を読みます。",
  },
  nodes: [
    { id: "page", at: [0, 0], kind: "client", label: { en: "Résumé page", ja: "履歴書のページ" } },
    { id: "resumes", at: [1, 0], kind: "store", label: { en: "Résumés", ja: "履歴書" }, detail: { en: "company id only", ja: "会社のidだけ" } },
    { id: "cache", at: [1, 1], kind: "cache", label: { en: "Company cache", ja: "会社のキャッシュ" }, detail: { en: "small, read often", ja: "小さく、よく読まれる" } },
    { id: "companies", at: [2, 1], kind: "store", label: { en: "Companies", ja: "会社のコレクション" }, detail: { en: "each name once", ja: "社名は1回だけ" } },
    { id: "admin", at: [3, 1], kind: "client", label: { en: "Rename", ja: "社名の変更" } },
  ],
  edges: [
    { from: "page", to: "resumes", label: { en: "read", ja: "読む" } },
    { from: "page", to: "cache", label: { en: "name by id", ja: "idで社名を引く" } },
    { from: "cache", to: "companies" },
    { from: "admin", to: "companies", label: { en: "one write", ja: "1回の書き込み" } },
  ],
};

export const interview: Interview = [
  {
    question: {
      en: "Design the data model for a professional networking site with 100 million profiles. Each profile lists about 10 jobs and schools, and profile pages are read about 50,000 times a second. Recruiters also search for everyone who ever worked at a given company. Which data model do you pick, and why?",
      ja: "プロフィールが1億件あるビジネス向けSNSで、データモデルを設計してください。プロフィールには職歴と学歴が合わせて約10件あり、プロフィールのページは毎秒約50,000回読まれます。採用担当者は、ある会社で働いたことのある人を全員探すこともします。どのデータモデルを選び、それはなぜですか？",
    },
    diagram: profile,
    points: [
      {
        en: "The profile page is a tree of one-to-many data, and the page shows all of it at once. As one document, it takes one read. Spread over four tables, as in the book's LinkedIn example, 50,000 pages a second become about 200,000 lookups a second. \\[\\begin{aligned} &50{,}000 \\text{ pages/s} \\times 4 \\text{ tables} \\\\ &= 200{,}000 \\text{ lookups/s} \\end{aligned}\\]",
        ja: "プロフィールのページは1対多のデータでできた木で、ページはそれを一度に全部表示します。1つのドキュメントなら、読み取りは1回です。本に出てくるLinkedInの例のように4つの表に分けると、毎秒50,000回のページ表示が、毎秒約200,000回の参照になります。\\[\\begin{aligned} &50{,}000 \\text{ ページ/秒} \\times 4 \\text{ 表} \\\\ &= 200{,}000 \\text{ 回/秒} \\end{aligned}\\]",
      },
      {
        en: "The recruiter search crosses profiles. Companies and people are many-to-many, so the search needs an index on the company id inside each job. In tables, it is an indexed join from jobs to people.",
        ja: "採用担当者の検索は、たくさんのプロフィールにまたがります。会社と人は多対多の関係なので、この検索には、各職歴の中にある会社のidのインデックスが必要です。表なら、職歴から人へ、インデックスを使った結合（ジョイン）をします。",
      },
      {
        en: "Keep companies, schools and regions as separate records that profiles point to by id. Document databases join poorly, so a page that shows each company's name and logo makes extra lookups in application code. Count them before you choose.",
        ja: "会社、学校、地域は別のレコードにして、プロフィールからはidで指します。ドキュメントデータベースは結合が苦手なので、会社の名前やロゴを表示するページでは、アプリのコードが追加の参照をします。選ぶ前に、その回数を数えます。",
      },
      {
        en: "A hybrid is common. Store the profile as a JSON document, such as a jsonb column in PostgreSQL, and keep companies and schools in normalized tables. Chapter 2 notes that relational and document databases have grown more alike.",
        ja: "両方を組み合わせるのがよくある答えです。プロフィールはJSONのドキュメントとして、たとえばPostgreSQLのjsonb型の列に入れ、会社と学校は正規化した表に置きます。リレーショナルデータベースとドキュメントデータベースが似てきていることは、第2章にも書かれています。",
      },
      {
        en: "Name the failure modes. A database rewrites a whole document to change one field, so a list that grows without limit, such as skill endorsements, belongs outside it. MongoDB rejects any document over 16 MiB.",
        ja: "起こりうる問題も挙げます。データベースは、フィールドを1つ変えるだけでもドキュメントをまるごと書き直します。だから、スキルへの推薦のように際限なく増えるリストは、ドキュメントの外に置きます。MongoDBは16 MiBを超えるドキュメントを受けつけません。",
      },
    ],
  },
  {
    question: {
      en: "Your app stores 200 million user records with a single name field. Product now wants separate first and last names. Walk through the change in PostgreSQL and in MongoDB, with no downtime.",
      ja: "あなたのアプリは、利用者のレコード2億件を、名前のフィールド1つで保存しています。プロダクトの担当者は、名と姓を分けたいと言っています。PostgreSQLとMongoDBのそれぞれで、サービスを止めずにどう変更するかを順に説明してください。",
    },
    diagram: split,
    points: [
      {
        en: "MongoDB checks the schema when data is read. New code starts writing first and last names, and code that reads an old record without them fills them in from the full name. Chapter 2 shows this pattern.",
        ja: "MongoDBでは、スキーマを確かめるのはデータを読むときです。新しいコードは名と姓を書きはじめ、それらがない古いレコードを読んだコードは、フルネームから埋めます。第2章にこのやり方が出てきます。",
      },
      {
        en: "PostgreSQL checks the schema on write, so ALTER TABLE adds two nullable columns. That changes only the table's definition and finishes in milliseconds, even on 200 million rows. It still takes a brief exclusive lock, so set lock_timeout, or it can queue behind a long query and block every query after it.",
        ja: "PostgreSQLは書き込み時にスキーマを確かめるので、ALTER TABLEで、NULLを許す列を2つ足します。変わるのは表の定義だけなので、2億行あっても数ミリ秒で終わります。それでも短い排他ロックをとるので、lock_timeoutを設定します。設定しないと、長いクエリの後ろで待たされ、そのあとに来たクエリをすべて止めてしまうことがあります。",
      },
      {
        en: "The slow part is the backfill. One UPDATE over 200 million rows rewrites every row and holds its locks for a long time. Update in batches of a few thousand rows, or leave old rows empty and fill them in at read time, as with documents.",
        ja: "時間がかかるのは、既存の行を埋める作業です。2億行を1回のUPDATEで変えると、すべての行を書き直し、長いあいだロックを持ちつづけます。数千行ずつまとめて更新するか、古い行は空のままにして、ドキュメントと同じように読むときに埋めます。",
      },
      {
        en: "During the rolling upgrade, old servers still write only the full name. New code must accept records in both shapes until every server runs it and the backfill is done. Only then can code stop handling records without first and last names.",
        ja: "ローリングアップグレードのあいだ、古いサーバーはフルネームだけを書きつづけます。すべてのサーバーが新しいコードになり、埋める作業が終わるまで、新しいコードは両方の形のレコードを受けつけなければなりません。名と姓のないレコードを扱うコードを消せるのは、そのあとです。",
      },
      {
        en: "Splitting at the first space is wrong for many names, such as names with no space or with the family name first. Keep the original full name, and let users correct the split.",
        ja: "最初の空白で分けるやり方は、多くの名前で誤りになります。空白のない名前や、姓が先に来る名前などです。元のフルネームは残しておき、分け方は利用者が直せるようにします。",
      },
    ],
  },
  {
    question: {
      en: "Users record the place they were born and the place they live, such as a city. Places nest to any depth, such as Boise inside Idaho inside the United States inside North America. Product wants a list of users born in the United States who now live in Europe, across 50 million users. How do you model and query this?",
      ja: "利用者は、生まれた場所と住んでいる場所を、市などの単位で登録します。場所は何段でも入れ子になります。たとえばボイシはアイダホ州の中、アイダホ州はアメリカ合衆国の中、アメリカ合衆国は北アメリカの中にあります。5,000万人の利用者から、アメリカ生まれで今はヨーロッパに住む人の一覧を出したいと頼まれました。どうモデル化し、どう問い合わせますか？",
    },
    diagram: places,
    points: [
      {
        en: "The hard part is the depth. A stored place can be a city, a state or a country, so the query must follow WITHIN edges upward until it reaches the United States or Europe. In Cypher, a variable-length path does this in about 4 lines, as in chapter 2.",
        ja: "難しいのは段の数です。登録された場所は市のことも州のことも国のこともあるので、クエリはアメリカ合衆国かヨーロッパに着くまで、WITHINの辺を上へたどらなければなりません。第2章のとおり、Cypherなら長さの決まっていない経路のパターンを使って、約4行で書けます。",
      },
      {
        en: "In SQL, the same query needs WITH RECURSIVE, and chapter 2's version runs to 29 lines. PostgreSQL runs it, but every run walks the hierarchy of places again.",
        ja: "SQLでは、同じクエリにWITH RECURSIVEが必要で、第2章の例は29行になります。PostgreSQLで動きますが、実行するたびに場所の階層をたどり直します。",
      },
      {
        en: "Places change rarely and the query runs often, so precompute. Store every pair of a place and one of its ancestors in a closure table, or store the country and continent on each user. The query becomes two indexed lookups and an intersection.",
        ja: "場所はめったに変わらず、クエリは何度も実行されるので、前もって計算しておきます。場所と、それを含む上位の場所の組をすべて閉包テーブルに保存するか、利用者ごとに国と大陸を保存します。するとクエリは、インデックスを使った2回の参照と、その共通部分をとる処理になります。",
      },
      {
        en: "A declarative query lets the optimizer choose where to start. It can begin from the people living in Europe or from those born in the United States, whichever set is smaller. Imperative code fixes that order in advance.",
        ja: "宣言的なクエリなら、どこから探しはじめるかをオプティマイザが選べます。ヨーロッパに住む人からでも、アメリカで生まれた人からでも、少ないほうから始められます。命令的なコードでは、その順番が前もって決まってしまいます。",
      },
      {
        en: "A graph database pays off when most queries follow many kinds of links, such as friends of friends. Even then, the data model and the store are separate choices. Facebook's TAO serves its social graph at about a billion reads a second from a cache over MySQL (Bronson et al., USENIX ATC 2013).",
        ja: "グラフデータベースが役に立つのは、友だちの友だちのように、多くの種類のつながりをたどるクエリが中心のときです。それでも、データモデルと保存先は別々に選べます。FacebookのTAOは、MySQLの上のキャッシュから、ソーシャルグラフへの毎秒約10億回の読み取りに答えています（Bronsonら、USENIX ATC 2013）。",
      },
    ],
  },
  {
    question: {
      en: "A company that appears in 3 million résumés on your site renames itself. Each résumé document holds its own copy of the company name. Your rename job crashes after updating 1 million documents. What do users see, and how would you design this differently?",
      ja: "あなたのサイトでは、ある会社が300万件の履歴書に登場します。その会社が社名を変えました。履歴書のドキュメントは、それぞれ社名のコピーを持っています。社名を変えるジョブが、100万件を更新したところでクラッシュしました。利用者には何が見えますか？設計をどう変えますか？",
    },
    diagram: rename,
    points: [
      {
        en: "1 million résumés show the new name and the other 2 million show the old one, so a search for the new name misses two thirds of them. \\[\\frac{\\text{3 million} - \\text{1 million}}{\\text{3 million}} = \\frac{2}{3}\\] Each document update happens completely or not at all, but the job as a whole has no such guarantee.",
        ja: "100万件の履歴書は新しい社名を、残りの200万件は古い社名を表示します。だから新しい社名で検索すると、3分の2が見つかりません。\\[\\frac{\\text{300万件} - \\text{100万件}}{\\text{300万件}} = \\frac{2}{3}\\] ドキュメント1件の更新は、全部行われるか、まったく行われないかのどちらかですが、ジョブ全体にはその保証がありません。",
      },
      {
        en: "Make the job idempotent, so a rerun is safe. Select documents with the company's id whose name is still the old one, and update them in batches. A rerun after a crash then finishes the rest and changes nothing twice.",
        ja: "ジョブを冪等（べきとう）にして、何度実行しても安全にします。会社のidを持ち、まだ古い社名のままのドキュメントを選び、まとめて更新します。こうすれば、クラッシュのあとに実行し直しても残りを片づけるだけで、同じものを2回変えることはありません。",
      },
      {
        en: "Better, normalize. Keep only the company id in each résumé and the name once, in a companies collection, as the book's LinkedIn profile stores the region as us:91. A rename is then one write. Reads pay for a lookup, but the list of companies is small and read often, so it caches well.",
        ja: "もっとよいのは正規化です。本に出てくるLinkedInのプロフィールが地域をus:91として保存するように、履歴書には会社のidだけを持たせ、社名は会社のコレクションに1回だけ保存します。すると改名は1回の書き込みで済みます。読むたびに参照が1回増えますが、会社の一覧は小さく、よく読まれるので、キャッシュがよく効きます。",
      },
      {
        en: "Copies are right when the value is a fact about the moment it was written. An order keeps the product name and price the customer saw at checkout, even after the catalog changes.",
        ja: "値が、書いた時点の事実を表すなら、コピーが正解です。注文は、カタログが変わったあとも、客が購入したときに見た商品名と価格を持ちつづけます。",
      },
      {
        en: "If a page must stay a single document read, treat the id as the truth and the copied name as a cache. A background job refreshes the copies from the companies collection, and a periodic check counts copies that disagree with it.",
        ja: "ページを1回のドキュメントの読み取りで表示したいなら、idを正しい値とし、コピーした社名はキャッシュとして扱います。裏で動くジョブが会社のコレクションからコピーを更新し、定期的な検査で、食いちがうコピーの数を数えます。",
      },
    ],
  },
];
