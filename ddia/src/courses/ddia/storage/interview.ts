import type { Diagram } from "../../../components/diagram/types";
import type { Interview } from "../../types";

const metrics: Diagram = {
  kind: "flow",
  caption: {
    en: "Writes collect in the memtable and flush to SSTables keyed by device id and time, so a dashboard read is one range scan. Each day is its own column family and is dropped whole after 30 days.",
    ja: "書き込みはmemtableにたまり、機器idと時刻をキーにしたSSTableに書き出されるので、ダッシュボードの読み取りは1回の範囲スキャンで済みます。1日分ずつ別のカラムファミリーにし、30日たったらまるごと捨てます。",
  },
  nodes: [
    { id: "devices", at: [0, 0], kind: "client", label: { en: "Devices", ja: "機器" }, detail: { en: "50,000 writes a second", ja: "毎秒50,000件" } },
    { id: "mem", at: [1, 0], kind: "cache", label: { en: "Memtable", ja: "memtable" }, detail: { en: "sorted in memory", ja: "メモリの中で並べる" } },
    { id: "ss", at: [2, 0], kind: "store", label: { en: "SSTables", ja: "SSTable" }, detail: { en: "keyed by device id, time", ja: "キーは機器idと時刻" } },
    { id: "dash", at: [3, 0], kind: "client", label: { en: "Dashboard", ja: "ダッシュボード" }, detail: { en: "last hour of a device", ja: "1台の直近1時間" } },
    { id: "comp", at: [2, 1], kind: "service", label: { en: "Compaction", ja: "コンパクション" }, detail: { en: "bandwidth capped", ja: "帯域に上限あり" } },
    { id: "expire", at: [3, 1], kind: "service", label: { en: "Expiry", ja: "古いデータの削除" }, detail: { en: "drops a whole day at 30 days", ja: "30日たった1日分を捨てる" } },
  ],
  edges: [
    { from: "devices", to: "mem", label: { en: "write", ja: "書き込み" } },
    { from: "mem", to: "ss", label: { en: "flush", ja: "書き出し" } },
    { from: "dash", to: "ss", label: { en: "range scan", ja: "範囲スキャン" } },
    { from: "comp", to: "ss", both: true },
    { from: "expire", to: "ss", dashed: true },
  ],
};

const queue: Diagram = {
  kind: "flow",
  caption: {
    en: "A worker's read starts at the front of the partition and scans a week of tombstones before it reaches the oldest live job. By default, compaction keeps each tombstone for 10 days.",
    ja: "ワーカーの読み取りはパーティションの先頭から始まり、1週間分のトゥームストーンを読んでから、いちばん古い生きたジョブに着きます。コンパクションは初期設定で、トゥームストーンを10日間残します。",
  },
  nodes: [
    { id: "worker", at: [0, 0], kind: "client", label: { en: "Worker", ja: "ワーカー" }, detail: { en: "reads the oldest job", ja: "いちばん古いジョブを読む" } },
    { id: "dead", at: [1, 0], kind: "store", label: { en: "Tombstones", ja: "トゥームストーン" }, detail: { en: "a week of deletes", ja: "1週間分の削除" } },
    { id: "live", at: [2, 0], kind: "store", label: { en: "Live jobs", ja: "生きたジョブ" }, detail: { en: "1,000 at most", ja: "多くて1,000件" } },
    { id: "comp", at: [1, 1], kind: "service", label: { en: "Compaction", ja: "コンパクション" }, detail: { en: "keeps them 10 days", ja: "10日間は残す" } },
  ],
  edges: [
    { from: "worker", to: "dead", label: { en: "scans first", ja: "先に読む" } },
    { from: "dead", to: "live", label: { en: "then", ja: "そのあと" } },
    { from: "comp", to: "dead", dashed: true },
  ],
};

const btree: Diagram = {
  kind: "flow",
  caption: {
    en: "The four levels of the index at 1 billion rows. The whole index, about 20 GB, fits in memory, so a lookup reads the disk once, for the table page.",
    ja: "10億行のときのインデックスの4段です。インデックス全体の約20 GBがメモリに収まるので、検索でディスクを読むのは、表のページを読む1回だけです。",
  },
  nodes: [
    { id: "root", at: [0, 0], kind: "cache", label: { en: "Root", ja: "根" }, detail: { en: "1 page", ja: "1ページ" } },
    { id: "l2", at: [1, 0], kind: "cache", label: { en: "Level 2", ja: "2段目" }, detail: { en: "16 pages", ja: "16ページ" } },
    { id: "l3", at: [2, 0], kind: "cache", label: { en: "Level 3", ja: "3段目" }, detail: { en: "6,250 pages", ja: "6,250ページ" } },
    { id: "leaves", at: [3, 0], kind: "cache", label: { en: "Leaves", ja: "葉" }, detail: { en: "2.5 million pages, 20 GB", ja: "250万ページ、20 GB" } },
    { id: "table", at: [3, 1], kind: "store", label: { en: "Table", ja: "表" }, detail: { en: "500 GB on the SSD", ja: "SSDに500 GB" } },
  ],
  edges: [
    { from: "root", to: "l2" },
    { from: "l2", to: "l3" },
    { from: "l3", to: "leaves" },
    { from: "leaves", to: "table" },
  ],
};

const warehouse: Diagram = {
  kind: "flow",
  caption: {
    en: "Checkout keeps the orders database to itself. A stream of its change log keeps a column-oriented data warehouse minutes behind, and the report reads only its 5 columns there.",
    ja: "注文データベースは購入手続きだけが使います。変更のログを流しつづけて、列指向のデータウェアハウスを数分遅れで追いつかせ、レポートはそこで5列だけを読みます。",
  },
  nodes: [
    { id: "checkout", at: [0, 0], kind: "client", label: { en: "Checkout", ja: "購入手続き" } },
    { id: "orders", at: [1, 0], kind: "store", label: { en: "Orders database", ja: "注文データベース" }, detail: { en: "OLTP, rows", ja: "OLTP、行ごと" } },
    { id: "stream", at: [2, 0], kind: "queue", label: { en: "Change log stream", ja: "変更のログ" }, detail: { en: "minutes behind", ja: "数分遅れ" } },
    { id: "dw", at: [3, 0], kind: "store", label: { en: "Data warehouse", ja: "データウェアハウス" }, detail: { en: "column-oriented", ja: "列指向ストレージ" } },
    { id: "report", at: [3, 1], kind: "client", label: { en: "Revenue report", ja: "売上レポート" }, detail: { en: "reads 5 columns", ja: "5列だけ読む" } },
  ],
  edges: [
    { from: "checkout", to: "orders", label: { en: "by key", ja: "キーで読み書き" } },
    { from: "orders", to: "stream" },
    { from: "stream", to: "dw", label: { en: "bulk load", ja: "まとめて読み込む" } },
    { from: "report", to: "dw" },
  ],
};

export const interview: Interview = [
  {
    question: {
      en: "Design storage for a metrics service. Each storage node takes 50,000 writes a second of 100-byte readings from devices. Dashboards read the last hour of one device, and readings expire after 30 days. Would you pick an LSM-tree or a B-tree engine, and what would you watch?",
      ja: "メトリクスを集めるサービスのストレージを設計してください。ストレージのノード1台に、機器からの100バイトの測定値が毎秒50,000件書き込まれます。ダッシュボードは1台の機器の直近1時間分を読み、測定値は30日で消します。LSMツリーとB-treeのどちらのエンジンを選び、何を見張りますか？",
    },
    diagram: metrics,
    points: [
      {
        en: "This workload is mostly writes, so an LSM-tree fits. It collects writes in the memtable and flushes them as sorted SSTables in one sequential pass. A B-tree would update some page in the tree for every reading, which means many small random writes.",
        ja: "書き込みが中心の負荷なので、LSMツリーが合います。書き込みをmemtableに集め、並べ替えたSSTableとして1回で順に書き出します。B-treeだと、測定値1件ごとに木のどこかのページを更新するので、小さなランダム書き込みがたくさん起きます。",
      },
      {
        en: "Do the arithmetic. 50,000 writes of 100 bytes is 5 MB a second, about 432 GB a day and 13 TB over 30 days before compression. A day has 86,400 seconds. \\[\\begin{aligned} 50{,}000 \\text{/s} \\times 100 \\text{ B} &= 5 \\text{ MB/s} \\\\ 5 \\text{ MB/s} \\times 86{,}400 \\text{ s} &= 432 \\text{ GB} \\\\ 432 \\text{ GB} \\times 30 \\text{ days} &\\approx 13 \\text{ TB} \\end{aligned}\\] RocksDB's wiki says leveled compaction usually has write amplification above 10, so plan for the disk to write more than 50 MB a second. \\[5 \\text{ MB/s} \\times 10 = 50 \\text{ MB/s}\\]",
        ja: "計算してみます。100バイトの書き込みが毎秒50,000件なら毎秒5 MB、1日で約432 GB、30日で圧縮前に約13 TBです。1日は86,400秒です。\\[\\begin{aligned} 50{,}000 \\text{/秒} \\times 100 \\text{ B} &= 5 \\text{ MB/秒} \\\\ 5 \\text{ MB/秒} \\times 86{,}400 \\text{ 秒} &= 432 \\text{ GB} \\\\ 432 \\text{ GB} \\times 30 \\text{ 日} &\\approx 13 \\text{ TB} \\end{aligned}\\] RocksDBのwikiによれば、レベル型コンパクションの書き込み増幅はふつう10を超えるので、ディスクは毎秒50 MB以上書くと見積もります。\\[5 \\text{ MB/秒} \\times 10 = 50 \\text{ MB/秒}\\]",
      },
      {
        en: "Choose the key so a dashboard read is one range scan. Put the device id first and the timestamp second. The last hour of one device then sits side by side in each SSTable, and the read merges a few short runs.",
        ja: "ダッシュボードの読み取りが1回の範囲スキャンになるようにキーを決めます。機器のidを先に、タイムスタンプを後に置きます。すると1台の機器の直近1時間分は、どのSSTableの中でも隣りあって並び、読み取りは短い区間をいくつかマージするだけで済みます。",
      },
      {
        en: "Expire data by dropping whole files, not by deleting rows. Each delete writes a tombstone, which costs a write now and slows reads until compaction removes it. Keep each day in its own table, or its own column family in RocksDB, and drop it whole after 30 days.",
        ja: "古いデータは、行を削除するのではなく、ファイルごと捨てて消します。削除のたびにトゥームストーンを書くので、その場で書き込みが1回増え、コンパクションが消すまで読み取りも遅くなります。1日分ずつ別の表に、RocksDBなら別のカラムファミリーに入れ、30日たったらまるごと捨てます。",
      },
      {
        en: "Watch compaction debt. If compaction falls behind, level 0 piles up and every read checks more files. By default, RocksDB slows writes at 20 level-0 files and stops them at 36. Alert on pending compaction bytes before that happens.",
        ja: "コンパクションの未処理分を見張ります。コンパクションが遅れるとレベル0にファイルがたまり、どの読み取りも多くのファイルを調べることになります。RocksDBは初期設定で、レベル0のファイルが20個になると書き込みを遅くし、36個で止めます。そうなる前に、未処理のコンパクションのバイト数で警報を出します。",
      },
      {
        en: "Compaction shares the disk with queries, and that shows up in the dashboard's p99. Limit the disk bandwidth compaction may use, and say what latency you accept during a large merge.",
        ja: "コンパクションはクエリとディスクを分けあうので、その影響はダッシュボードのp99に出ます。コンパクションが使えるディスクの帯域に上限をつけ、大きなマージの最中にどこまでのレイテンシを許すかを決めておきます。",
      },
    ],
  },
  {
    question: {
      en: "A team built a job queue on Cassandra. Producers insert jobs under one partition key in time order, and workers read the oldest job and delete it when done. The queue never holds more than 1,000 live jobs, yet after a week, fetching the next job takes 200 ms instead of 1 ms, and some reads fail. What is going on?",
      ja: "あるチームが、Cassandraの上にジョブのキューを作りました。プロデューサは1つのパーティションキーの下に時刻順でジョブを入れ、ワーカーはいちばん古いジョブを読んで、終わったら削除します。キューの中の生きたジョブは1,000件を超えないのに、1週間たつと、次のジョブを取るのに1 msではなく200 msかかり、失敗する読み取りも出てきました。何が起きていますか？",
    },
    diagram: queue,
    points: [
      {
        en: "Each delete writes a tombstone instead of removing data, because SSTables never change. The oldest live job sits behind every job deleted before it, so each read scans thousands of tombstones before it finds a live row.",
        ja: "SSTableは変更されないので、削除はデータを消すかわりにトゥームストーンを書きます。いちばん古い生きたジョブの手前には、それまでに削除したすべてのジョブがあります。だから読み取りのたびに、生きた行に着くまで何千ものトゥームストーンを読みます。",
      },
      {
        en: "Compaction does not help yet. Cassandra keeps a tombstone for gc_grace_seconds, 10 days by default, so that a replica that missed the delete cannot bring the row back during repair. A week of deletes is all still on disk.",
        ja: "コンパクションはまだ助けになりません。Cassandraはトゥームストーンをgc_grace_secondsのあいだ、初期設定では10日間残します。削除を受け取りそこねたレプリカが、修復のときに行をよみがえらせないようにするためです。1週間分の削除は、まだすべてディスクにあります。",
      },
      {
        en: "The failed reads match Cassandra's limits. It logs a warning when one read scans 1,000 tombstones and aborts the read at 100,000, the defaults of tombstone_warn_threshold and tombstone_failure_threshold.",
        ja: "読み取りの失敗は、Cassandraの上限と一致します。Cassandraは、1回の読み取りで1,000個のトゥームストーンを読むと警告を記録し、100,000個で読み取りを打ち切ります。これがtombstone_warn_thresholdとtombstone_failure_thresholdの初期値です。",
      },
      {
        en: "Confirm it before changing anything. Query tracing in cqlsh reports how many tombstones a read scanned, and nodetool tablestats reports tombstones per read for each table.",
        ja: "何かを変える前に確かめます。cqlshでクエリをトレースすると、読み取りがいくつのトゥームストーンを読んだかが出ます。nodetool tablestatsも、表ごとに、1回の読み取りで読んだトゥームストーンの数を表示します。",
      },
      {
        en: "Fix the design, not the threshold. A log-based message broker such as Kafka fits a queue, because consumers move an offset instead of deleting. If the jobs must stay in Cassandra, put them in time buckets so workers never read old buckets, and remove each old bucket with a single partition delete.",
        ja: "上限の値ではなく、設計を直します。Kafkaのようなログベースのメッセージブローカーならキューに合います。コンシューマは削除するかわりにオフセットを進めるからです。Cassandraに残すなら、ジョブを時間の区切りごとに分けてワーカーが古い区切りを読まないようにし、古い区切りはパーティションごと1回の削除で消します。",
      },
      {
        en: "This is a property of LSM-trees, not a Cassandra bug. Any engine that deletes with tombstones slows down when reads scan from the front of a range that keeps being deleted.",
        ja: "これはLSMツリーの性質で、Cassandraのバグではありません。トゥームストーンで削除するエンジンはどれも、削除が続く範囲を先頭から読むと遅くなります。",
      },
    ],
  },
  {
    question: {
      en: "A table has 1 billion rows of about 500 bytes each, with a B-tree index on a 64-bit user id. Pages are 8 KB, and an index page holds about 400 entries. The server has 64 GB of memory and an SSD. How many disk reads does a lookup by id take, and what changes when the table grows ten times?",
      ja: "1行約500バイトで10億行ある表に、64ビットの利用者idのB-treeインデックスがあります。ページは8 KBで、インデックスの1ページには約400個の項目が入ります。サーバーのメモリは64 GBで、SSDを使っています。idで1行を探すとき、ディスクの読み取りは何回ですか？表が10倍になると何が変わりますか？",
    },
    diagram: btree,
    points: [
      {
        en: "Count the levels. 1 billion keys at 400 per page need 2.5 million leaf pages, 6,250 pages above them, 16 above those, and the root. Each level needs one page for every 400 keys or pages below it, rounded up to a whole page. \\[\\begin{aligned} \\lceil 10^9 / 400 \\rceil &= 2{,}500{,}000 \\\\ \\lceil 2{,}500{,}000 / 400 \\rceil &= 6{,}250 \\\\ \\lceil 6{,}250 / 400 \\rceil &= 16 \\\\ \\lceil 16 / 400 \\rceil &= 1 \\end{aligned}\\] That is four levels, so a lookup reads four index pages and then one page of the table.",
        ja: "段の数を数えます。10億個のキーを1ページ400個で入れると、葉のページが250万、その上に6,250ページ、さらにその上に16ページ、そして根です。どの段も、その下にあるキーかページ400個ごとに1ページが要り、端数は切り上げます。\\[\\begin{aligned} \\lceil 10^9 / 400 \\rceil &= 2{,}500{,}000 \\\\ \\lceil 2{,}500{,}000 / 400 \\rceil &= 6{,}250 \\\\ \\lceil 6{,}250 / 400 \\rceil &= 16 \\\\ \\lceil 16 / 400 \\rceil &= 1 \\end{aligned}\\] 4段なので、検索ではインデックスのページを4つ読み、そのあと表のページを1つ読みます。",
      },
      {
        en: "Check what stays in memory. The upper levels take about 50 MB and the leaves about 20 GB, so the whole index fits in 64 GB. \\[\\begin{aligned} (6{,}250 + 16 + 1) \\times 8 \\text{ KB} &\\approx 50 \\text{ MB} \\\\ 2{,}500{,}000 \\times 8 \\text{ KB} &= 20 \\text{ GB} \\end{aligned}\\] The table is 500 GB and does not fit. \\[10^9 \\times 500 \\text{ B} = 500 \\text{ GB}\\] So a typical lookup costs one disk read, for the row.",
        ja: "メモリに何が残るかを確かめます。上の段は約50 MB、葉は約20 GBなので、インデックス全体が64 GBに収まります。\\[\\begin{aligned} (6{,}250 + 16 + 1) \\times 8 \\text{ KB} &\\approx 50 \\text{ MB} \\\\ 2{,}500{,}000 \\times 8 \\text{ KB} &= 20 \\text{ GB} \\end{aligned}\\] 表は500 GBなので収まりません。\\[10^9 \\times 500 \\text{ B} = 500 \\text{ GB}\\] だから、ふつうの検索でディスクを読むのは、行を読む1回です。",
      },
      {
        en: "At ten times the rows, the tree is still four levels deep, because four levels hold up to about 25.6 billion keys. \\[400^4 \\approx 2.56 \\times 10^{10} > 10^{10}\\] But the leaves grow to 200 GB and no longer fit in memory, so a lookup of a cold key costs two disk reads, one for the leaf and one for the row. \\[10 \\times 20 \\text{ GB} = 200 \\text{ GB} > 64 \\text{ GB}\\]",
        ja: "行が10倍になっても、木は4段のままです。4段には約256億個までのキーが入るからです。\\[400^4 \\approx 2.56 \\times 10^{10} > 10^{10}\\] ただし葉は200 GBになってメモリに収まらなくなるので、キャッシュにないキーの検索では、葉と行で、ディスクの読み取りが2回になります。\\[10 \\times 20 \\text{ GB} = 200 \\text{ GB} > 64 \\text{ GB}\\]",
      },
      {
        en: "Turn reads into a rate. At 20,000 lookups a second with two random reads each, the disk serves 40,000 reads a second, which one NVMe SSD handles. \\[20{,}000 \\text{/s} \\times 2 = 40{,}000 \\text{ reads/s}\\] A hard disk manages on the order of 100 random reads a second, so it would take about 400 of them. \\[\\frac{40{,}000 \\text{ reads/s}}{100 \\text{ reads/s per disk}} = 400 \\text{ disks}\\]",
        ja: "読み取りを1秒あたりの回数にします。毎秒20,000回の検索でそれぞれ2回ランダムに読むなら、ディスクは毎秒40,000回読みます。NVMeのSSDなら1台でこなせます。\\[20{,}000 \\text{/秒} \\times 2 = 40{,}000 \\text{ 回/秒}\\] ハードディスクのランダム読み取りは毎秒100回ほどなので、約400台が必要になります。\\[\\frac{40{,}000 \\text{ 回/秒}}{100 \\text{ 回/秒/台}} = 400 \\text{ 台}\\]",
      },
      {
        en: "Look at the order of the keys. Increasing ids append to the rightmost leaf. Random ids, such as version 4 UUIDs, insert into random leaves and split pages that stay partly empty. In MySQL's InnoDB, which stores rows in primary key order, random keys scatter the rows too.",
        ja: "キーの順番を見ます。増えつづけるidなら、いちばん右の葉に足していくだけです。バージョン4のUUIDのようなランダムなidは、ランダムな葉に入り、ページを分割して、一部が空いたページを残します。行を主キーの順に保存するMySQLのInnoDBでは、ランダムなキーは行そのものもばらばらにします。",
      },
      {
        en: "Measure instead of guessing. In PostgreSQL, EXPLAIN (ANALYZE, BUFFERS) shows how many pages a query found in cache and how many it read from storage. A covering index, built with INCLUDE, can answer some queries without reading the table at all.",
        ja: "推測ではなく測ります。PostgreSQLのEXPLAIN (ANALYZE, BUFFERS)は、クエリがキャッシュで見つけたページ数と、ストレージから読んだページ数を表示します。INCLUDEで作るカバリングインデックスなら、表を読まずに答えられるクエリもあります。",
      },
    ],
  },
  {
    question: {
      en: "Analysts run a daily revenue report directly on the production orders database. The orders table has 500 million rows and 120 columns, and the report reads 5 of them. While it runs, checkout's p99 latency triples. Why, and what would you build?",
      ja: "分析担当者が、毎日の売上レポートを本番の注文データベースで直接実行しています。注文の表は5億行、120列あり、レポートはそのうち5列を読みます。レポートが動いているあいだ、購入手続きのp99レイテンシが3倍になります。なぜですか？何を作りますか？",
    },
    diagram: warehouse,
    points: [
      {
        en: "The report is an OLAP query on an OLTP database. Checkout reads and writes a few rows by key. The report scans every row, pushes checkout's pages out of the cache, and competes for the same disk, so checkout's slow requests get slower.",
        ja: "このレポートは、OLTPのデータベースで動くOLAPのクエリです。購入手続きは、キーで数行を読み書きします。レポートはすべての行を読み、購入手続きのページをキャッシュから追い出し、同じディスクを取りあいます。だから購入手続きの遅いリクエストが、さらに遅くなります。",
      },
      {
        en: "A row store reads whole rows even when a query needs 5 columns. At about 8 bytes a column, the table is about 480 GB, and the report reads all of it. \\[\\text{500 million} \\times 120 \\times 8 \\text{ B} = 480 \\text{ GB}\\] Column-oriented storage would read only the 5 columns, about 20 GB, before compression. \\[\\text{500 million} \\times 5 \\times 8 \\text{ B} = 20 \\text{ GB}\\]",
        ja: "行ごとに保存するデータベースは、クエリが5列しか使わなくても行をまるごと読みます。1列あたり約8バイトなら表は約480 GBで、レポートはその全部を読みます。\\[\\text{5億} \\times 120 \\times 8 \\text{ B} = 480 \\text{ GB}\\] 列指向ストレージなら、圧縮前でも5列分の約20 GBを読むだけです。\\[\\text{5億} \\times 5 \\times 8 \\text{ B} = 20 \\text{ GB}\\]",
      },
      {
        en: "Columns compress well, because one column holds many repeated values, such as a status or a country code. Chapter 3 describes bitmap and run-length encoding, which shrink a column with few distinct values to a small fraction of its size.",
        ja: "列はよく圧縮できます。状態や国コードのように、1つの列には同じ値がくり返し入るからです。第3章は、ビットマップ符号化とランレングス符号化を説明しています。値の種類が少ない列なら、元の大きさのごく一部まで小さくできます。",
      },
      {
        en: "Copy the data into a data warehouse with column-oriented storage, and run reports there. A nightly extract, transform and load job, ETL, is simplest but leaves the data up to a day old. Streaming the database's change log keeps the warehouse minutes behind.",
        ja: "データをデータウェアハウスにコピーし、列指向ストレージの上でレポートを動かします。毎晩のETL（取り出し、変換、読み込み）のジョブがいちばん簡単ですが、データは最大1日古くなります。データベースの変更のログを流しつづければ、データウェアハウスの遅れは数分になります。",
      },
      {
        en: "A read replica is a quick first step, because the report stops competing with checkout. It does not fix the cost of the scan. In PostgreSQL, a long query on a replica can also conflict with replication. PostgreSQL then cancels the query, or, with hot_standby_feedback on, holds back cleanup on the leader.",
        ja: "読み取り用のレプリカを使うのは手早い第一歩です。レポートが購入手続きとディスクを取りあわなくなるからです。ただし、スキャンの重さは変わりません。PostgreSQLでは、レプリカでの長いクエリがレプリケーションとぶつかることもあります。そのときはクエリが取り消されるか、hot_standby_feedbackを使っていれば、リーダーでの古い行の片づけが遅れます。",
      },
      {
        en: "Writing one row at a time into column files is expensive. Warehouses buffer new rows in memory and merge them into the column files in bulk, as an LSM-tree does, so load data in batches.",
        ja: "列のファイルに1行ずつ書くのは高くつきます。データウェアハウスは、LSMツリーと同じように新しい行をメモリにため、まとめて列のファイルにマージします。だから、データはまとめて読み込みます。",
      },
    ],
  },
];
