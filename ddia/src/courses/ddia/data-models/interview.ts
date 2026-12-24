import type { Diagram } from "../../../components/diagram/types";
import type { Interview } from "../../types";

const profile: Diagram = {
  kind: "flow",
  caption: {
    en: "The profile page reads one document, which points by id to normalized company and school tables. The recruiter search instead goes through an index on the company id inside each job.",
    ja: "プロフィールのページは、ドキュメントを1つ読むだけです。そのドキュメントは、正規化した会社と学校のテーブルをidで参照します。一方、採用担当者の検索は、各職歴に含まれる会社idのインデックスを使います。",
  },
  nodes: [
    { id: "page", at: [0, 0], kind: "client", label: { en: "Profile page", ja: "プロフィールのページ" } },
    { id: "doc", at: [1, 0], kind: "store", label: { en: "Profile document", ja: "プロフィールのドキュメント" }, detail: { en: "jobs and schools inside", ja: "職歴と学歴を含む" } },
    { id: "orgs", at: [2, 0], kind: "store", label: { en: "Companies, schools", ja: "会社と学校" }, detail: { en: "normalized tables", ja: "正規化したテーブル" } },
    { id: "recruiter", at: [0, 1], kind: "client", label: { en: "Recruiter search", ja: "採用担当者の検索" } },
    { id: "index", at: [1, 1], kind: "store", label: { en: "Company id index", ja: "会社idのインデックス" }, detail: { en: "inside each job", ja: "各職歴の中" } },
  ],
  edges: [
    { from: "page", to: "doc", label: { en: "one read", ja: "1回で読む" } },
    { from: "doc", to: "orgs", label: { en: "by id", ja: "idで参照" } },
    { from: "recruiter", to: "index", label: { en: "search", ja: "検索" } },
    { from: "index", to: "doc" },
  ],
};

const split: Diagram = {
  kind: "flow",
  caption: {
    en: "The first step differs by database, but then both go through the same rolling upgrade to code that reads both shapes. Finally, old rows are backfilled in batches or filled in from the full name when they are read.",
    ja: "最初の手順はデータベースごとにちがいます。しかし、そのあとはどちらも同じで、両方の形を読めるコードへローリングアップグレードします。最後に、古い行を数千行ずつ埋めるか、読むときにフルネームから埋めます。",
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
    ja: "1人の利用者をグラフで表した図です。生まれた場所は州、住んでいる場所は市なので、クエリはアメリカ合衆国までWITHINの辺を1本、ヨーロッパまでは2本たどります。",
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
    en: "Each résumé keeps only the company id, and the name is stored once in the companies collection. So a rename is one write, and pages read the name through a small cache.",
    ja: "履歴書は会社のidだけを持ち、社名は会社のコレクションの1か所だけに保存します。そのため改名は1回の書き込みで済み、ページは小さなキャッシュを通して社名を読みます。",
  },
  nodes: [
    { id: "page", at: [0, 0], kind: "client", label: { en: "Résumé page", ja: "履歴書のページ" } },
    { id: "resumes", at: [1, 0], kind: "store", label: { en: "Résumés", ja: "履歴書" }, detail: { en: "company id only", ja: "会社のidだけ" } },
    { id: "cache", at: [1, 1], kind: "cache", label: { en: "Company cache", ja: "会社のキャッシュ" }, detail: { en: "small, read often", ja: "小さく、よく読まれる" } },
    { id: "companies", at: [2, 1], kind: "store", label: { en: "Companies", ja: "会社のコレクション" }, detail: { en: "each name once", ja: "社名は1か所だけ" } },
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
      ja: "プロフィールが1億件あるビジネス向けSNSで、データモデルを設計してください。プロフィールには職歴と学歴が合わせて約10件あり、プロフィールのページは毎秒約50,000回読まれます。また、採用担当者は、ある会社で働いたことのある人を全員検索します。どのデータモデルを選びますか？その理由も説明してください。",
    },
    diagram: profile,
    points: [
      {
        en: "The profile is a tree of one-to-many data, and the page shows all of it at once. As one document, it takes one read. But spread over four tables, as in the book's LinkedIn example, 50,000 pages a second become about 200,000 lookups a second. \\[\\begin{aligned} &50{,}000 \\text{ pages/s} \\times 4 \\text{ tables} \\\\ &= 200{,}000 \\text{ lookups/s} \\end{aligned}\\]",
        ja: "プロフィールは1対多のデータからなる木構造で、ページはその全体を一度に表示します。1つのドキュメントにまとめれば、読み取りは1回で済みます。しかし、本のLinkedInの例のように4つのテーブルに分けると、毎秒50,000回のページ表示が毎秒約200,000回の参照になります。\\[\\begin{aligned} &50{,}000 \\text{ ページ/秒} \\times 4 \\text{ 表} \\\\ &= 200{,}000 \\text{ 回/秒} \\end{aligned}\\]",
      },
      {
        en: "The recruiter search, on the other hand, crosses profiles. Companies and people are many-to-many, so the search needs an index on the company id inside each job. With tables, it becomes an indexed join from jobs to people.",
        ja: "一方、採用担当者の検索は多くのプロフィールにまたがります。会社と人は多対多の関係なので、この検索には、各職歴に含まれる会社idのインデックスが必要です。テーブルで持つ場合は、職歴から人へ、インデックスを使って結合（ジョイン）します。",
      },
      {
        en: "Keep companies, schools and regions as separate records that profiles point to by id. Document databases join poorly, though, so a page that shows each company's name and logo needs extra lookups in application code. Count them before you choose.",
        ja: "会社、学校、地域は独立したレコードにし、プロフィールからidで参照します。ただし、ドキュメントデータベースは結合が苦手なので、会社名やロゴを表示するページでは、アプリケーションのコードで追加の参照が必要になります。選ぶ前に、その回数を数えておきます。",
      },
      {
        en: "A hybrid is common. Store the profile as a JSON document, such as a jsonb column in PostgreSQL, and keep companies and schools in normalized tables. Chapter 2 notes that relational and document databases have grown more alike.",
        ja: "よくあるのは、両方を組み合わせる方法です。たとえば、プロフィールはPostgreSQLのjsonb型の列にJSONドキュメントとして入れ、会社と学校は正規化したテーブルに置きます。第2章も、リレーショナルデータベースとドキュメントデータベースが互いに似てきていると述べています。",
      },
      {
        en: "Name the failure modes. A database rewrites a whole document to change one field, so a list that grows without limit, such as skill endorsements, belongs outside it. MongoDB also rejects any document over 16 MiB.",
        ja: "起こりうる問題も挙げます。データベースは、フィールドを1つ変えるだけでもドキュメント全体を書き直します。そのため、スキルへの推薦のように際限なく増えるリストは、ドキュメントの外に置きます。また、MongoDBは16 MiBを超えるドキュメントを受けつけません。",
      },
    ],
  },
  {
    question: {
      en: "Your app stores 200 million user records with a single name field. The product team now wants separate first and last names. Walk through the change in PostgreSQL and in MongoDB, with no downtime.",
      ja: "アプリが、利用者のレコード2億件を、1つの名前フィールドで保存しています。そこへプロダクトチームから、名と姓を分けたいという要望が来ました。PostgreSQLとMongoDBのそれぞれについて、サービスを止めずに変更する手順を説明してください。",
    },
    diagram: split,
    points: [
      {
        en: "MongoDB checks the schema when data is read. So new code starts writing first and last names, and when it reads an old record without them, it fills them in from the full name. Chapter 2 shows this pattern.",
        ja: "MongoDBがスキーマを確かめるのは、データを読むときです。そのため、新しいコードはそのまま名と姓を書きはじめ、名と姓のない古いレコードを読んだときはフルネームから埋めます。このやり方は第2章で紹介されています。",
      },
      {
        en: "PostgreSQL checks the schema on write, so ALTER TABLE adds two nullable columns. That changes only the table's definition and finishes in milliseconds, even on 200 million rows. It still takes a brief exclusive lock, though. Set lock_timeout, or the ALTER can queue behind a long query and block every query after it.",
        ja: "PostgreSQLは書き込み時にスキーマを確かめるので、まずALTER TABLEで、NULLを許す列を2つ追加します。変わるのはテーブルの定義だけなので、2億行あっても数ミリ秒で終わります。ただし、短時間とはいえ排他ロックを取るため、lock_timeoutを設定しておきます。設定しないと、ALTER TABLEが長いクエリの後ろで待たされ、後から来たクエリをすべて止めてしまうことがあります。",
      },
      {
        en: "The slow part is the backfill. One UPDATE over 200 million rows rewrites every row and holds its locks for a long time. So update in batches of a few thousand rows, or leave old rows empty and fill them in at read time, as with documents.",
        ja: "時間がかかるのは、既存の行を埋める作業です。2億行を1回のUPDATEで変えると、すべての行が書き直され、ロックも長いあいだ保持されます。そこで、数千行ずつ更新するか、古い行は空のままにしておき、ドキュメントと同じように読むときに埋めます。",
      },
      {
        en: "During the rolling upgrade, old servers still write only the full name. So new code must accept records in both shapes until every server runs it and the backfill is done. Only then can it stop handling records without first and last names.",
        ja: "ローリングアップグレードのあいだも、古いサーバーはフルネームだけを書きつづけます。したがって、すべてのサーバーが新しいコードに切り替わり、既存の行を埋める作業も終わるまで、新しいコードは両方の形のレコードを受けつけなければなりません。名と姓のないレコードを扱う処理を消せるのは、そのあとです。",
      },
      {
        en: "Splitting at the first space is wrong for many names, such as names with no space or with the family name first. So keep the original full name, and let users correct the split.",
        ja: "最初の空白で分けるやり方は、空白のない名前や姓が先に来る名前など、多くの名前で誤ります。そこで、元のフルネームは残しておき、利用者が分け方を直せるようにします。",
      },
    ],
  },
  {
    question: {
      en: "Users record the place they were born and the place they live, such as a city. Places nest to any depth, such as Boise inside Idaho inside the United States inside North America. The product team wants a list of users born in the United States who now live in Europe, out of 50 million users. How do you model and query this?",
      ja: "利用者は、生まれた場所と住んでいる場所を、市などの単位で登録します。場所は何段でも入れ子になります。たとえばボイシはアイダホ州の中、アイダホ州はアメリカ合衆国の中、アメリカ合衆国は北アメリカの中にあります。5,000万人の利用者の中から、アメリカ合衆国で生まれて今はヨーロッパに住む人の一覧がほしい、とプロダクトチームに頼まれました。どうモデル化し、どんなクエリを書きますか？",
    },
    diagram: places,
    points: [
      {
        en: "The hard part is the depth. A stored place can be a city, a state or a country, so the query must follow WITHIN edges upward until it reaches the United States or Europe. In Cypher, a variable-length path does this in about 4 lines, as in chapter 2.",
        ja: "難しいのは階層の深さです。登録された場所は市の場合も州や国の場合もあるので、クエリはアメリカ合衆国かヨーロッパに着くまで、WITHINの辺を上へたどる必要があります。Cypherなら、第2章の例のように可変長のパスを使って、約4行で書けます。",
      },
      {
        en: "In SQL, the same query needs WITH RECURSIVE, and chapter 2's version runs to 29 lines. PostgreSQL runs it, but every run walks the hierarchy of places again.",
        ja: "SQLでは同じクエリにWITH RECURSIVEが必要になり、第2章の例は29行にもなります。PostgreSQLでも動きますが、実行のたびに場所の階層をたどり直します。",
      },
      {
        en: "Places change rarely and the query runs often, so precompute. Store every pair of a place and one of its ancestors in a closure table, or store the country and continent on each user. The query then becomes two indexed lookups and an intersection.",
        ja: "場所はめったに変わらず、クエリは何度も実行されるので、前もって計算しておきます。場所と、それを含む上位の場所の組をすべて閉包テーブルに保存するか、利用者ごとに国と大陸を保存します。するとクエリは、インデックスを使った2回の参照と、その結果の共通部分を取るだけになります。",
      },
      {
        en: "A declarative query lets the optimizer choose where to start. It can begin from the people living in Europe or from those born in the United States, whichever set is smaller. Imperative code, by contrast, fixes that order in advance.",
        ja: "宣言的なクエリなら、どこから探しはじめるかをオプティマイザが選べます。ヨーロッパに住む人からでも、アメリカ合衆国で生まれた人からでも、少ないほうから始められます。一方、命令的なコードでは、その順番があらかじめ固定されます。",
      },
      {
        en: "A graph database pays off when most queries follow many kinds of links, such as friends of friends. Even then, the data model and the store are separate choices. For example, Facebook's TAO serves its social graph at about a billion reads a second from a cache over MySQL (Bronson et al., USENIX ATC 2013).",
        ja: "グラフデータベースが本領を発揮するのは、友だちの友だちのように、さまざまな種類のつながりをたどるクエリが中心のときです。ただしその場合でも、データモデルと保存先は別々に選べます。たとえばFacebookのTAOは、MySQLの上に置いたキャッシュから、ソーシャルグラフへの毎秒約10億回の読み取りに応えています（Bronsonら、USENIX ATC 2013）。",
      },
    ],
  },
  {
    question: {
      en: "A company that appears in 3 million résumés on your site renames itself. Each résumé document holds its own copy of the company name. Your rename job crashes after updating 1 million documents. What do users see, and how would you design this differently?",
      ja: "サイト上の300万件の履歴書に登場する会社が、社名を変えました。履歴書のドキュメントは、それぞれ社名のコピーを持っています。ところが、社名を書き換えるジョブが、100万件を更新したところでクラッシュしました。利用者には何が見えますか？また、設計をどう変えますか？",
    },
    diagram: rename,
    points: [
      {
        en: "1 million résumés show the new name and the other 2 million show the old one, so a search for the new name misses two thirds of them. \\[\\frac{\\text{3 million} - \\text{1 million}}{\\text{3 million}} = \\frac{2}{3}\\] Each document update happens completely or not at all, but the job as a whole has no such guarantee.",
        ja: "100万件の履歴書には新しい社名が、残りの200万件には古い社名が表示されます。そのため、新しい社名で検索すると3分の2が見つかりません。\\[\\frac{\\text{300万件} - \\text{100万件}}{\\text{300万件}} = \\frac{2}{3}\\] ドキュメント1件の更新は、すべて反映されるか、まったく反映されないかのどちらかです。しかし、ジョブ全体にはそのような保証がありません。",
      },
      {
        en: "Make the job idempotent, so a rerun is safe. Select documents with the company's id whose name is still the old one, and update them in batches. A rerun after a crash then finishes the rest and changes nothing twice.",
        ja: "ジョブを冪等（べきとう）にして、何度実行し直しても安全にします。その会社のidを持ち、社名がまだ古いままのドキュメントだけを選んで、まとめて更新します。こうすれば、クラッシュ後に実行し直しても残りを片づけるだけで、同じドキュメントを2回変えることはありません。",
      },
      {
        en: "Better still, normalize. Keep only the company id in each résumé and store the name once, in a companies collection, as the book's LinkedIn profile stores the region as us:91. A rename is then one write. Reads pay for an extra lookup, but the list of companies is small and read often, so it caches well.",
        ja: "さらによいのは正規化です。本のLinkedInのプロフィールが地域をus:91として保存しているように、履歴書には会社のidだけを持たせ、社名は会社のコレクションの1か所だけに保存します。すると改名は1回の書き込みで済みます。読み取りのたびに参照が1回増えますが、会社の一覧は小さく頻繁に読まれるので、キャッシュがよく効きます。",
      },
      {
        en: "Copies are still right when the value is a fact about the moment it was written. For example, an order keeps the product name and price the customer saw at checkout, even after the catalog changes.",
        ja: "ただし、値が書き込んだ時点の事実を表すなら、コピーが正解です。たとえば注文は、カタログが変わったあとも、客が購入時に見た商品名と価格を持ちつづけます。",
      },
      {
        en: "If a page must stay a single document read, treat the id as the truth and the copied name as a cache. A background job then refreshes the copies from the companies collection, and a periodic check counts copies that disagree with it.",
        ja: "ページをドキュメント1回の読み取りで表示しつづけたいなら、idを正とし、コピーした社名はキャッシュとして扱います。そして、バックグラウンドのジョブが会社のコレクションからコピーを更新し、定期的な検査で、食いちがうコピーの数を数えます。",
      },
    ],
  },
];
