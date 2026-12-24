import type { Diagram } from "../../../components/diagram/types";
import type { Interview } from "../../types";

const cdc: Diagram = {
  kind: "flow",
  caption: {
    en: "The app writes only to PostgreSQL. Change data capture sends each committed change to a Kafka topic keyed by product ID, and every derived system reads it in the same order.",
    ja: "アプリが書くのはPostgreSQLだけです。変更データキャプチャが、コミットされた変更を商品IDをキーにしたKafkaのトピックに送り、派生システムはどれも同じ順でそれを読みます。",
  },
  nodes: [
    { id: "app", at: [0, 1], kind: "client", label: { en: "Shop app", ja: "ショップの アプリ" } },
    { id: "pg", at: [1, 1], kind: "store", label: { en: "PostgreSQL", ja: "記録のシステム" }, detail: { en: "system of record", ja: "PostgreSQL" } },
    { id: "kafka", at: [2, 1], kind: "queue", label: { en: "Kafka topic", ja: "Kafkaの トピック" }, detail: { en: "keyed by product ID", ja: "商品IDがキー" } },
    { id: "es", at: [3, 0], kind: "store", label: { en: "Elasticsearch", ja: "検索 インデックス" }, detail: { en: "search index", ja: "Elasticsearch" } },
    { id: "redis", at: [3, 1], kind: "cache", label: { en: "Redis", ja: "キャッシュ" }, detail: { en: "cache", ja: "Redis" } },
    { id: "dw", at: [3, 2], kind: "store", label: { en: "Data warehouse", ja: "データ ウェアハウス" }, detail: { en: "analytics", ja: "分析用" } },
  ],
  edges: [
    { from: "app", to: "pg", label: { en: "all writes", ja: "書き込み" } },
    { from: "pg", to: "kafka", label: { en: "change data capture", ja: "変更 データ キャプチャ" } },
    { from: "kafka", to: "es" },
    { from: "kafka", to: "redis" },
    { from: "kafka", to: "dw" },
  ],
};

const transfer: Diagram = {
  kind: "sequence",
  caption: {
    en: "A retry after a lost response. The second insert of the same ID breaks the uniqueness constraint, so the database aborts it and the server returns the saved response.",
    ja: "応答が失われたあとのやり直しです。同じIDの2回目の挿入は一意性制約に違反するので、データベースはそれをアボートし、サーバーは保存しておいた応答を返します。",
  },
  actors: [
    { en: "Phone app", ja: "アプリ" },
    { en: "API server", ja: "APIサーバー" },
    { en: "Database", ja: "データベース" },
  ],
  steps: [
    { kind: "note", on: 0, label: { en: "save a new operation ID", ja: "操作IDを作って保存" } },
    { kind: "msg", from: 0, to: 1, label: { en: "send money with the ID", ja: "IDつきで送金" } },
    { kind: "msg", from: 1, to: 2, label: { en: "store ID and response, move money", ja: "IDと応答を保存し、送金" } },
    { kind: "note", on: 2, label: { en: "one transaction", ja: "1つのトランザクション" } },
    { kind: "msg", from: 1, to: 0, lost: true, label: { en: "response", ja: "応答" } },
    { kind: "note", on: 0, tone: "bad", label: { en: "timeout", ja: "タイムアウト" } },
    { kind: "msg", from: 0, to: 1, label: { en: "retry with the same ID", ja: "同じIDでやり直す" } },
    { kind: "msg", from: 1, to: 2, label: { en: "insert ID", ja: "IDを入れる" } },
    { kind: "note", on: 2, label: { en: "duplicate ID, abort", ja: "IDが重複、アボート" } },
    { kind: "msg", from: 1, to: 0, dashed: true, label: { en: "saved response", ja: "保存した応答" } },
    { kind: "note", on: 0, tone: "good", label: { en: "one transfer", ja: "送金は1回だけ" } },
  ],
};

const rebuild: Diagram = {
  kind: "flow",
  caption: {
    en: "The fixed job replays the same log into a new table beside the old one. Reads switch only after the comparison shows that the tables differ where you intended and nowhere else.",
    ja: "直したジョブが同じログを再生し、古い表の横に新しい表を作ります。比べた結果、ちがいが意図したところだけだとわかってから、読み取りを切りかえます。",
  },
  nodes: [
    { id: "log", at: [0, 1], kind: "queue", label: { en: "Event log", ja: "イベントログ" }, detail: { en: "raw events, archived", ja: "生のイベントを保管" } },
    { id: "old", at: [1, 0], kind: "service", label: { en: "Buggy job", ja: "バグのあるジョブ" } },
    { id: "fixed", at: [1, 2], kind: "service", label: { en: "Fixed job", ja: "直したジョブ" }, detail: { en: "replays the log", ja: "ログを再生" } },
    { id: "oldt", at: [2, 0], kind: "store", label: { en: "Old table", ja: "古い表" }, detail: { en: "wrong for 3 days", ja: "3日分がまちがい" } },
    { id: "newt", at: [2, 2], kind: "store", label: { en: "New table", ja: "新しい表" } },
    { id: "cmp", at: [3, 1], kind: "service", label: { en: "Compare", ja: "比べる" }, detail: { en: "then switch reads", ja: "読み取りを切りかえる" } },
  ],
  edges: [
    { from: "log", to: "old" },
    { from: "log", to: "fixed", label: { en: "replay", ja: "再生" } },
    { from: "old", to: "oldt" },
    { from: "fixed", to: "newt" },
    { from: "oldt", to: "cmp" },
    { from: "newt", to: "cmp" },
  ],
};

const erase: Diagram = {
  kind: "flow",
  caption: {
    en: "One erasure request takes three paths. A tombstone clears the user's compacted record, deleting their key makes their encrypted fields unreadable, and a deletion event reaches every derived store.",
    ja: "1つの消去の要求は3つの経路を通ります。トゥームストーンがコンパクションするトピックの記録を消し、鍵を消せば暗号化した項目が読めなくなり、削除のイベントがすべての派生ストアに届きます。",
  },
  nodes: [
    { id: "user", at: [0, 1], kind: "client", label: { en: "EU user", ja: "EUの利用者" }, detail: { en: "asks for erasure", ja: "消去を求める" } },
    { id: "job", at: [1, 1], kind: "service", label: { en: "Erasure job", ja: "消去のジョブ" } },
    { id: "topic", at: [2, 0], kind: "queue", label: { en: "Personal data", ja: "個人データ" }, detail: { en: "compacted topic", ja: "コンパクション 対象のトピック" } },
    { id: "keys", at: [2, 1], kind: "store", label: { en: "Key store", ja: "鍵のストア" }, detail: { en: "delete the key", ja: "その人の鍵を消す" } },
    { id: "log", at: [2, 2], kind: "queue", label: { en: "Event log", ja: "イベントログ" }, detail: { en: "personal fields encrypted", ja: "個人の項目は暗号化" } },
    { id: "derived", at: [3, 1], kind: "store", label: { en: "Derived stores", ja: "派生ストア" }, detail: { en: "search and more", ja: "検索など" } },
  ],
  edges: [
    { from: "user", to: "job", label: { en: "request", ja: "要求" } },
    { from: "job", to: "topic", label: { en: "tombstone", ja: "トゥーム ストーン" } },
    { from: "job", to: "keys" },
    { from: "job", to: "log", label: { en: "deletion event", ja: "削除の イベント" } },
    { from: "topic", to: "derived" },
    { from: "log", to: "derived" },
  ],
};

export const interview: Interview = [
  {
    question: {
      en: "An online shop keeps its products in PostgreSQL, a search index in Elasticsearch, a Redis cache, and a data warehouse for analytics. Today the application writes each price change to all four. Search sometimes shows a price that stays wrong for days. Find the cause and redesign the flow of data.",
      ja: "あるネットショップは、商品をPostgreSQLに、検索インデックスをElasticsearchに置き、Redisのキャッシュと分析用のデータウェアハウスも持っています。いまはアプリケーションが、価格の変更を4つすべてに書いています。検索に出る価格が、何日もまちがったままになることがあります。原因を見つけ、データの流れを設計し直してください。",
    },
    diagram: cdc,
    points: [
      {
        en: "These are dual writes. If the app crashes after the database write, the other three never get the change. If two edits to one product race, the index can apply them in the opposite order from the database. Neither error is reported, and waiting does not fix it, so it is an integrity problem, not a timeliness one.",
        ja: "これは二重書き込み（デュアルライト）です。データベースに書いたあとでアプリが落ちると、残りの3つには変更が届きません。1つの商品への2つの編集が競合すると、検索インデックスがデータベースとは逆の順で当てることがあります。どちらもエラーにならず、待っても直らないので、適時性ではなく整合性の問題です。",
      },
      {
        en: "Make PostgreSQL the system of record and the only place the app writes. Change data capture, such as Debezium reading PostgreSQL's write-ahead log, sends every committed change to a Kafka topic keyed by product ID. Each derived system reads that topic in order, so each product's changes reach every system in the same order.",
        ja: "PostgreSQLを記録のシステムにし、アプリが書く場所をそこだけにします。変更データキャプチャ、たとえばPostgreSQLのWAL（先行書き込みログ）を読むDebeziumで、コミットされた変更をすべて、商品IDをキーにしたKafkaのトピックに送ります。派生システムはそれぞれ、そのトピックを順に読むので、1つの商品の変更は、どのシステムにも同じ順で届きます。",
      },
      {
        en: "Consumers can read a change more than once, so make each one idempotent. Store with each record the position of the last change applied, such as PostgreSQL's log sequence number, and skip any change at or before it.",
        ja: "コンシューマは同じ変更を2回以上読むことがあるので、どれも冪等にします。レコードごとに最後に当てた変更の位置、たとえばPostgreSQLのログシーケンス番号（LSN）を保存し、それ以前の変更は飛ばします。",
      },
      {
        en: "The derived systems now lag behind the database. Measure each one's lag in seconds and set a target, such as 5 seconds at p99. Where users must see their own edit, such as the seller's own product page, read from PostgreSQL.",
        ja: "派生システムはデータベースより遅れるようになります。それぞれのラグを秒で測り、たとえばp99で5秒以内のような目標を決めます。出品者が自分の商品ページを見るときのように、自分の編集が見えなければならない画面は、PostgreSQLから読みます。",
      },
      {
        en: "Adding or fixing a store becomes a replay. Debezium first takes a snapshot of the table, then streams changes from the log. Build the new index beside the old one, compare the two, and move reads over gradually, as chapter 12 describes for reprocessing.",
        ja: "ストアを足したり直したりするのは、再生の作業になります。Debeziumはまず表のスナップショットを取り、そのあとログから変更を流します。新しいインデックスを古いものの横に作り、2つを比べ、読み取りを少しずつ移します。第12章が再処理について書いているやり方です。",
      },
    ],
  },
  {
    question: {
      en: "Design the API behind the \"send money\" button in a mobile banking app. About 1% of requests time out on weak mobile networks, and users tap again. A transfer must never run twice, and the payer's and payee's accounts can live on different database partitions.",
      ja: "モバイルバンキングのアプリにある「送金」ボタンの裏のAPIを設計してください。電波の弱いモバイル回線では、リクエストの約1%がタイムアウトし、利用者はもう一度タップします。送金は決して2回実行されてはいけません。また、送る人と受け取る人の口座は、別々のデータベースのパーティションにあることがあります。",
    },
    diagram: transfer,
    points: [
      {
        en: "After a timeout the phone cannot tell a lost request from a lost reply. TCP drops duplicate packets only inside one connection, and the retry opens a new connection and starts a new transaction. So the check has to span the whole path. That is the end-to-end argument of Saltzer, Reed and Clark (1984).",
        ja: "タイムアウトのあと、スマートフォンには、リクエストが失われたのか返事が失われたのか区別できません。TCPが重複したパケットを除くのは1つの接続の中だけで、やり直しは新しい接続を開き、新しいトランザクションを始めます。だから確認は経路全体にまたがらなければなりません。これがソルツァー、リード、クラークの1984年のエンドツーエンド原理です。",
      },
      {
        en: "The app makes an operation ID, a random UUID, when the user confirms the transfer, and saves it on the phone before the first attempt. Every retry sends the same ID, whether it comes from a timeout, from the user tapping again, or from the app after a restart.",
        ja: "アプリは、利用者が送金を確定したときに操作ID（ランダムなUUID）を作り、最初に送る前にスマートフォンに保存します。タイムアウトによるやり直しでも、利用者がもう一度タップしたときでも、アプリを再起動したあとでも、同じIDを送ります。",
      },
      {
        en: "The server inserts the ID into a requests table with a uniqueness constraint, in the same transaction that moves the money, and stores the response with it. A duplicate breaks the constraint, so the database aborts that transaction and the server returns the saved response. Stripe's API also returns the saved first response to a retry, and it rejects a reused key whose parameters differ from the first request.",
        ja: "サーバーは、お金を動かすのと同じトランザクションで、IDを一意性制約のある要求の表に入れ、応答も一緒に保存します。重複したIDは制約に違反するので、データベースはそのトランザクションをアボートし、サーバーは保存しておいた応答を返します。StripeのAPIも、やり直しには保存しておいた最初の応答を返します。また、最初のリクエストとパラメータがちがうのに同じキーを使ったリクエストはエラーにします。",
      },
      {
        en: "Two attempts with one ID can arrive at once. In PostgreSQL the second insert waits for the first transaction to finish and fails if it committed, so only one transfer runs. Keep IDs longer than any client keeps retrying. Stripe keeps each key for at least 24 hours and answers a concurrent duplicate with the error idempotency_key_in_use.",
        ja: "同じIDの2つの試みが同時に届くこともあります。PostgreSQLでは、2つ目の挿入は1つ目のトランザクションが終わるのを待ち、1つ目がコミットしていれば失敗するので、送金は1回しか動きません。IDは、クライアントがやり直し続ける期間より長く残します。Stripeは各キーを少なくとも24時間残し、同時に届いた重複には idempotency_key_in_use というエラーを返します。",
      },
      {
        en: "For accounts on different partitions, avoid a distributed transaction. Chapter 12 appends the request, with its ID, to a log partitioned by request ID. A stream processor turns it into a debit message to the payer's partition and a credit message to the payee's, and both carry the request ID. The processor for each account drops any request ID it has already applied.",
        ja: "口座が別々のパーティションにあるときは、分散トランザクションを避けます。第12章の方法では、IDのついた要求を、要求IDでパーティションに分けたログに追記します。ストリーム処理のプログラムが、それを送る人のパーティションへの引き落としのメッセージと、受け取る人のパーティションへの入金のメッセージに変えます。どちらも要求IDを持ちます。口座ごとの処理は、すでに当てた要求IDを捨てます。",
      },
    ],
  },
  {
    question: {
      en: "A bug in a new release of the job that feeds your analytics store wrote wrong revenue totals for 3 days. A finance analyst noticed, and no alert fired. How do you repair the data, and how would you catch the next bug like this within hours?",
      ja: "分析用のストアにデータを入れるジョブの新しいリリースにバグがあり、まちがった売上の合計を3日間書き続けました。気づいたのは経理の分析担当者で、アラートは1つも出ませんでした。データをどう直しますか？次に同じようなバグが起きたら、何時間かのうちに見つけるにはどうしますか？",
    },
    diagram: rebuild,
    points: [
      {
        en: "Lag alerts stayed quiet because the store was up to date, only wrong. That is an integrity failure, and it stays until someone repairs it. Timeliness metrics cannot catch it, so integrity needs checks of its own.",
        ja: "ストアは最新で、ただまちがっていただけなので、ラグのアラートは鳴りませんでした。これは整合性の故障で、だれかが直すまで続きます。適時性の指標ではとらえられないので、整合性には専用の確認が要ります。",
      },
      {
        en: "Repair by replaying. Fix the code, rebuild the store from the log into a new table, compare it with the old table, and then switch reads. The rebuild time is the log size divided by the replay rate, so a billion entries at a million a second take about 17 minutes. \\[\\begin{aligned} \\frac{10^{9} \\text{ entries}}{10^{6} \\text{ entries/s}} &= 1{,}000 \\text{ s} \\\\[8pt] \\frac{1{,}000 \\text{ s}}{60 \\text{ s/min}} &\\approx 17 \\text{ min} \\end{aligned}\\]",
        ja: "再生して直します。コードを直し、ログからストアを新しい表に作り直し、古い表と比べてから読み取りを切りかえます。作り直しにかかる時間は、ログの大きさを再生の速さで割った値です。10億件を毎秒100万件で再生すれば、約17分です。\\[\\begin{aligned} \\frac{10^{9} \\text{ 件}}{10^{6} \\text{ 件/秒}} &= 1{,}000 \\text{ 秒} \\\\[8pt] \\frac{1{,}000 \\text{ 秒}}{60 \\text{ 秒/分}} &\\approx 17 \\text{ 分} \\end{aligned}\\]",
      },
      {
        en: "This only works if the log still holds the input. Keep the raw events longer than a bug may go unnoticed, for example by archiving old log segments to object storage. With Kafka's default retention of 7 days, a bug found on day 3 leaves only 4 days to replay. \\[7 \\text{ days} - 3 \\text{ days} = 4 \\text{ days}\\]",
        ja: "これができるのは、ログに入力がまだ残っている場合だけです。生のイベントは、バグが気づかれずにいるかもしれない期間より長く残します。たとえば古いログのセグメントをオブジェクトストレージに移して保管します。Kafkaの既定の保持期間7日では、3日目に見つかったバグを再生する余裕は4日しかありません。\\[7 \\text{ 日} - 3 \\text{ 日} = 4 \\text{ 日}\\]",
      },
      {
        en: "Audit all the time. Every hour, take a sample of log entries, run the derivation again, and compare the result with what the store holds. Also reconcile against an independent source, such as the payment provider's settlement report for each day's revenue.",
        ja: "監査を続けます。1時間ごとにログの一部を取り出し、派生の計算をもう一度動かして、ストアの中身と比べます。独立した別の情報源とも突き合わせます。たとえば、1日の売上を、決済代行会社の精算レポートと比べます。",
      },
      {
        en: "Run a new release beside the old one first. Feed both from the same log, compare their outputs, and switch only when the differences are the ones you intended. Kleppmann calls this attitude \"trust, but verify\" (chapter 12).",
        ja: "新しいリリースは、まず古いものの横で動かします。同じログから両方に入力し、出力を比べ、ちがいが意図したものだけになってから切りかえます。クレップマンはこの姿勢を「信頼せよ、されど確認せよ」とよんでいます（第12章）。",
      },
    ],
  },
  {
    question: {
      en: "Your platform keeps every user action in an append-only event log forever, and builds a search index, recommendations and a data warehouse from it. A user in the EU asks you to erase their personal data under the GDPR. How do you design for this?",
      ja: "あなたのプラットフォームは、利用者の操作をすべて追記専用のイベントログに永久に残し、そこから検索インデックス、おすすめ、データウェアハウスを作っています。EUの利用者が、GDPRにもとづいて自分の個人データの消去を求めてきました。これに応えられるように、どう設計しますか？",
    },
    diagram: erase,
    points: [
      {
        en: "Article 17 of the GDPR gives a right to erasure, and Article 12 requires a reply within one month, which can be extended by two more months for complex requests. Fines can reach €20 million or 4% of worldwide yearly revenue, whichever is higher. A log kept forever with no way to remove one person's data conflicts with this.",
        ja: "GDPRの第17条は消去の権利を定め、第12条は1か月以内に対応することを求めています。複雑な場合などは、さらに2か月延ばせます。罰金は最大で2,000万ユーロか、世界全体の年間売上の4%のうち高いほうです。1人分のデータを消す手段のない永久のログは、これとぶつかります。",
      },
      {
        en: "Know where each person's data goes. Keep a map from every derived store to the topics it reads, so the erasure reaches the search index, the recommendations, the warehouse, the caches and the backups.",
        ja: "1人のデータがどこへ流れるかを把握します。どの派生ストアがどのトピックを読んでいるかの対応表を持ち、検索インデックス、おすすめ、データウェアハウス、キャッシュ、バックアップのすべてに消去が届くようにします。",
      },
      {
        en: "Keep personal data in a compacted topic keyed by user ID. Writing a tombstone, a record with a null value, makes Kafka remove that key's earlier values when it compacts. Compaction skips the segment being written, so set max.compaction.lag.ms to bound how long old values can stay. Events about many users under other keys are not removed this way.",
        ja: "個人データは、コンパクションするトピックに利用者IDをキーにして置きます。値がnullのレコード、つまりトゥームストーンを書くと、Kafkaはコンパクションのときにそのキーの古い値を消します。いま書いている最中のセグメントはコンパクションされないので、max.compaction.lag.ms を設定して、古い値が残る時間に上限をつけます。ほかのキーで書かれた、多くの利用者についてのイベントは、この方法では消えません。",
      },
      {
        en: "For events that cannot be keyed by user, encrypt the personal fields with a key for each user, and keep those keys in a separate store. Deleting a user's key makes every copy of their fields unreadable, in the log and in old backups, without rewriting either. This technique is called crypto-shredding.",
        ja: "利用者をキーにできないイベントでは、個人に関する項目を利用者ごとの鍵で暗号化し、鍵は別のストアに置きます。ある利用者の鍵を消せば、ログにあるものも古いバックアップにあるものも、その人の項目はどのコピーも読めなくなり、書き直す必要はありません。この方法はクリプトシュレッディングとよばれます。",
      },
      {
        en: "Send the erasure through the same pipeline as other changes. Publish a deletion event that every consumer handles, then audit that the person's ID no longer appears in any store. Kleppmann's advice in chapter 12 still comes first: collect less, and delete data once it is no longer needed.",
        ja: "消去も、ほかの変更と同じパイプラインで流します。すべてのコンシューマが処理する削除のイベントを出し、その人のIDがどのストアにももう出てこないことを監査します。それでも、第12章のクレップマンの助言が先です。集めるデータを減らし、要らなくなったデータは消します。",
      },
    ],
  },
];
