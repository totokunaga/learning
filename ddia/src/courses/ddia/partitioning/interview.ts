import type { Diagram } from "../../../components/diagram/types";
import type { Interview } from "../../types";

const shards: Diagram = {
  kind: "flow",
  caption: {
    en: "The app finds each workspace's shard in a routing table, and each of the 32 machines holds 15 of the 480 shards. A huge workspace can move to a machine of its own, and company-wide analytics run on a data warehouse that copies from the shards.",
    ja: "アプリはルーティングテーブルを引いて、各ワークスペースのシャードを調べます。480個のシャードは、32台のマシンに15個ずつ置きます。とても大きいワークスペースは専用のマシンへ移せます。また、会社全体の分析は、シャードからデータをコピーしたデータウェアハウスで実行します。",
  },
  nodes: [
    { id: "app", at: [0, 1], kind: "client", label: { en: "App servers", ja: "アプリサーバー" } },
    { id: "route", at: [1, 1], kind: "service", label: { en: "Routing table", ja: "ルーティング テーブル" }, detail: { en: "workspace to shard", ja: "シャードの対応" } },
    { id: "m1", at: [2, 0], kind: "store", label: { en: "Machine 1", ja: "マシン1" }, detail: { en: "15 shards", ja: "シャード15個" } },
    { id: "m32", at: [2, 1], kind: "store", label: { en: "Machine 32", ja: "マシン32" }, detail: { en: "15 shards", ja: "シャード15個" } },
    { id: "own", at: [2, 2], kind: "store", label: { en: "Own machine", ja: "専用のマシン" }, detail: { en: "one 200 GB workspace", ja: "200 GBのワークスペース" } },
    { id: "dw", at: [3, 1], kind: "store", label: { en: "Data warehouse", ja: "データ ウェアハウス" }, detail: { en: "for analytics", ja: "分析用" } },
  ],
  edges: [
    { from: "app", to: "route" },
    { from: "route", to: "m1" },
    { from: "route", to: "m32" },
    { from: "route", to: "own" },
    { from: "m1", to: "dw", dashed: true },
    { from: "m32", to: "dw", dashed: true, label: { en: "copy", ja: "コピー" } },
    { from: "own", to: "dw", dashed: true },
  ],
};

const likes: Diagram = {
  kind: "flow",
  caption: {
    en: "Each like goes to one of 100 split keys, and once a second a job adds the 100 counts into one total. Views read that total from a cache, so they never touch the split keys.",
    ja: "いいねは100個に分割したキーのどれかに入り、ジョブが1秒に1回、100個のカウントを1つの合計にまとめます。表示する側はその合計をキャッシュから読むので、分割したキーにはふれません。",
  },
  nodes: [
    { id: "likers", at: [0, 0], kind: "client", label: { en: "Likers", ja: "いいねする人" }, detail: { en: "50,000 a second", ja: "毎秒50,000件" } },
    { id: "split", at: [1, 0], kind: "store", label: { en: "Split keys", ja: "分割したキー" }, detail: { en: "post_id#0 to #99", ja: "post_id#0から#99" } },
    { id: "who", at: [1, 1], kind: "store", label: { en: "Likes table", ja: "いいねの記録" }, detail: { en: "keyed by post and user", ja: "キーは投稿と利用者" } },
    { id: "job", at: [2, 0], kind: "service", label: { en: "Sum job", ja: "集計ジョブ" }, detail: { en: "once a second", ja: "1秒に1回" } },
    { id: "total", at: [3, 0], kind: "store", label: { en: "Total", ja: "合計" }, detail: { en: "one key", ja: "1つのキー" } },
    { id: "cache", at: [3, 2], kind: "cache", label: { en: "Cache", ja: "キャッシュ" }, detail: { en: "up to 1 s old", ja: "最大1秒ほど古い" } },
    { id: "viewers", at: [0, 2], kind: "client", label: { en: "Viewers", ja: "見る人" }, detail: { en: "500,000 a second", ja: "毎秒500,000回" } },
  ],
  edges: [
    { from: "likers", to: "split", label: { en: "random k", ja: "ランダムなk" } },
    { from: "likers", to: "who" },
    { from: "split", to: "job", label: { en: "100 counts", ja: "100個のカウント" } },
    { from: "job", to: "total", label: { en: "sum", ja: "合計" } },
    { from: "total", to: "cache" },
    { from: "viewers", to: "cache", label: { en: "read the count", ja: "いいね数を読む" } },
  ],
};

const indexes: Diagram = {
  kind: "flow",
  caption: {
    en: "With local indexes, every search asks all 100 listing partitions. A global index lets a search read only the term partitions it needs, but each new listing reaches that index asynchronously.",
    ja: "ローカルインデックスでは、検索のたびに、出品を分けた100個のパーティションすべてに問い合わせます。一方、グローバルインデックスなら、検索は必要な語のパーティションだけを読めます。ただし、新しい出品がインデックスに届くのは非同期です。",
  },
  nodes: [
    { id: "buyer", at: [0, 0], kind: "client", label: { en: "Buyer", ja: "買い手" }, detail: { en: "red Hondas under $10,000", ja: "1万ドル未満の赤いHonda" } },
    { id: "search", at: [1, 0], kind: "service", label: { en: "Search service", ja: "検索サービス" }, detail: { en: "intersects IDs", ja: "IDの共通部分をとる" } },
    { id: "index", at: [2, 1], kind: "store", label: { en: "Global index", ja: "グローバル インデックス" }, detail: { en: "partitioned by term", ja: "語ごとに分割" } },
    { id: "seller", at: [0, 2], kind: "client", label: { en: "Seller", ja: "売り手" }, detail: { en: "50 listings a second", ja: "毎秒50件の出品" } },
    { id: "listings", at: [1, 2], kind: "store", label: { en: "Listings", ja: "出品" }, detail: { en: "100 partitions by ID", ja: "IDで100個に分割" } },
  ],
  edges: [
    { from: "buyer", to: "search", label: { en: "search", ja: "検索" } },
    { from: "search", to: "index", label: { en: "global, 3 terms", ja: "グローバル、3語" } },
    { from: "search", to: "listings", label: { en: "local, all 100", ja: "ローカル、100個すべて" } },
    { from: "seller", to: "listings", label: { en: "new listing", ja: "新しい出品" } },
    { from: "listings", to: "index", dashed: true, label: { en: "async update", ja: "非同期に更新" } },
  ],
};

const cascade: Diagram = {
  kind: "sequence",
  caption: {
    en: "Each move adds load to the node that takes the partitions, so that node slows down and is marked dead in turn. Waiting before a move and capping the number of moves breaks this chain.",
    ja: "パーティションを移すたびに、受け取ったノードの負荷が増えます。そのため、そのノードも遅くなり、やがて死んだと判断されます。移す前に少し待ち、移動の量を制限すれば、この連鎖を止められます。",
  },
  actors: [
    { en: "Cluster manager", ja: "クラスタの管理役" },
    { en: "Node 1", ja: "ノード1" },
    { en: "Node 2", ja: "ノード2" },
    { en: "Node 3", ja: "ノード3" },
  ],
  steps: [
    { kind: "note", on: 1, tone: "bad", label: { en: "slows down", ja: "遅くなる" } },
    { kind: "note", on: 0, label: { en: "marks node 1 dead", ja: "ノード1を死んだと判断" } },
    { kind: "msg", from: 0, to: 2, label: { en: "take node 1's partitions", ja: "ノード1のパーティションを引き受けて" } },
    { kind: "note", on: 2, tone: "bad", label: { en: "more load, slows down", ja: "負荷が増えて遅くなる" } },
    { kind: "note", on: 0, label: { en: "marks node 2 dead", ja: "ノード2を死んだと判断" } },
    { kind: "msg", from: 0, to: 3, label: { en: "take node 2's partitions", ja: "ノード2のパーティションを引き受けて" } },
    { kind: "note", on: 3, tone: "bad", label: { en: "slows down too", ja: "ここも遅くなる" } },
    { kind: "note", on: 0, tone: "good", label: { en: "wait, then cap the moves", ja: "少し待ち、移動を制限する" } },
  ],
};

export const interview: Interview = [
  {
    question: {
      en: "A note-taking app keeps 20 TB in one PostgreSQL database, and the machine is running out of CPU and disk. Every query reads or writes the pages of a single workspace, and the data grows about 50% a year. How do you shard it?",
      ja: "あるノートアプリは、20 TBのデータを1台のPostgreSQLに置いていますが、そのマシンのCPUもディスクも足りなくなってきました。クエリはどれも、1つのワークスペースのページだけを読み書きします。データは年に約50%のペースで増えています。どうシャーディングしますか？",
    },
    diagram: shards,
    points: [
      {
        en: "Partition by workspace ID. Every query names one workspace, so each query and each transaction stays on one shard and never needs a join across machines. Notion chose the same key when it sharded its PostgreSQL in 2021.",
        ja: "ワークスペースIDでパーティショニングします。どのクエリも1つのワークスペースを指定するので、クエリもトランザクションも1つのシャードの中で完結し、マシンをまたぐ結合（ジョイン）が要りません。実際、Notionも2021年にPostgreSQLをシャーディングしたとき、このキーを選んでいます。",
      },
      {
        en: "Create many more shards than machines on day one, and never change a workspace's shard. Notion created 480 shards and put 15 on each of 32 machines. The number 480 divides evenly by 32, 40, 48 and 96, so the cluster can grow in small steps by moving whole shards. \\[\\begin{aligned} 480 &= 32 \\times 15 = 40 \\times 12 \\\\ &= 48 \\times 10 = 96 \\times 5 \\end{aligned}\\]",
        ja: "最初からマシンの台数よりずっと多くのシャードを作っておき、ワークスペースのシャードは一度決めたら変えません。Notionは480個のシャードを作り、32台のマシンに15個ずつ置きました。480は32でも40でも48でも96でも割り切れるので、シャードを丸ごと移しながら、少しずつ台数を増やしていけます。\\[\\begin{aligned} 480 &= 32 \\times 15 = 40 \\times 12 \\\\ &= 48 \\times 10 = 96 \\times 5 \\end{aligned}\\]",
      },
      {
        en: "Check the sizes. Split 480 ways, 20 TB is about 42 GB per shard today. \\[\\frac{20{,}000 \\text{ GB}}{480} \\approx 42 \\text{ GB}\\] After three years of 50% growth, a shard reaches about 140 GB. \\[42 \\text{ GB} \\times 1.5^{3} \\approx 140 \\text{ GB}\\] At 100 MB/s, a 42 GB shard copies in about 7 minutes, so moving a shard is routine work. \\[\\frac{42{,}000 \\text{ MB}}{100 \\text{ MB/s}} = 420 \\text{ s} = 7 \\text{ min}\\]",
        ja: "サイズを見積もります。20 TBを480個に分けると、今は1シャードあたり約42 GBです。\\[\\frac{20{,}000 \\text{ GB}}{480} \\approx 42 \\text{ GB}\\]年50%の増加が3年続けば、1シャードは約140 GBになります。\\[42 \\text{ GB} \\times 1.5^{3} \\approx 140 \\text{ GB}\\]毎秒100 MBで送れば42 GBのシャードは約7分でコピーできるので、シャードの移動は日常の作業として扱えます。\\[\\frac{42{,}000 \\text{ MB}}{100 \\text{ MB/秒}} = 420 \\text{ 秒} = 7 \\text{ 分}\\]",
      },
      {
        en: "Plan for skew. One enterprise workspace with 1% of the data holds \\(1\\% \\times 20 \\text{ TB} = 200 \\text{ GB}\\). That is about 5 times an average shard, so its shard becomes a hot spot. \\[\\frac{200 \\text{ GB}}{42 \\text{ GB}} \\approx 4.8\\] A lookup table from workspace to shard, in place of a pure hash, lets you move such a tenant onto a shard or a machine of its own. The table, though, is one more thing to keep available and cached.",
        ja: "偏りに備えます。データの1%を持つ大企業のワークスペースが1つあれば、それだけで \\(1\\% \\times 20 \\text{ TB} = 200 \\text{ GB}\\) になります。平均的なシャードの約5倍なので、そのシャードはホットスポットになります。\\[\\frac{200 \\text{ GB}}{42 \\text{ GB}} \\approx 4.8\\]ハッシュだけで決めずに、ワークスペースからシャードを引く対応表を持てば、そうした大口の利用者を専用のシャードやマシンへ移せます。ただし、その対応表も常に使える状態に保ち、キャッシュしておかなければなりません。",
      },
      {
        en: "Describe a move without downtime. First copy the shard to the new machine and let it catch up from the old machine's replication stream. Then pause writes to that one shard for a few seconds and point the routing table at the new machine, so only the workspaces on that shard notice.",
        ja: "サービスを止めずに移す手順を説明します。まず、シャードを新しいマシンへコピーし、古いマシンのレプリケーションストリームで追いつかせます。次に、そのシャードへの書き込みだけを数秒止め、ルーティングテーブルの行き先を新しいマシンに切り替えます。止まるのはそのシャードだけなので、気づくのもそのシャードのワークスペースだけです。",
      },
      {
        en: "Say what gets harder. A query across workspaces, such as company-wide analytics, now has to ask every shard, so send those queries to a data warehouse that copies from the shards.",
        ja: "難しくなることも挙げます。会社全体の分析のように複数のワークスペースにまたがるクエリは、すべてのシャードに問い合わせなければなりません。そのため、こうしたクエリは、シャードからデータをコピーしたデータウェアハウスで実行します。",
      },
    ],
  },
  {
    question: {
      en: "A celebrity's post gets up to 50,000 likes a second, and its like count is shown 500,000 times a second. Likes go to a key-value store partitioned by post ID, where one partition takes at most 1,000 writes and 3,000 reads a second, as in DynamoDB. How do you keep up?",
      ja: "有名人の投稿に、毎秒最大50,000件の「いいね」が付き、そのいいね数は毎秒500,000回表示されます。いいねは、投稿IDでパーティショニングしたキーバリューストアに保存します。DynamoDBと同じく、1つのパーティションが受けられるのは、毎秒1,000回の書き込みと3,000回の読み取りまでです。どうさばきますか？",
    },
    diagram: likes,
    points: [
      {
        en: "Hashing cannot help, because one key always lands on one partition, and 50,000 writes a second is 50 times what that partition takes. \\[\\frac{50{,}000 \\text{ writes/s}}{1{,}000 \\text{ writes/s}} = 50\\] So DynamoDB throttles writes to that key, however idle the rest of the table is.",
        ja: "ハッシュでは解決しません。1つのキーは必ず1つのパーティションに入るので、毎秒50,000回の書き込みは、そのパーティションが受けられる量の50倍になります。\\[\\frac{50{,}000 \\text{ 回/秒}}{1{,}000 \\text{ 回/秒}} = 50\\]そのため、テーブルのほかの部分がどれだけ空いていても、DynamoDBはそのキーへの書き込みを制限（スロットリング）します。",
      },
      {
        en: "Split the hot key. Write each like to post_id#k with a random k from 0 to 99, which turns one key into 100 keys at about 500 writes a second each, half the limit. \\[\\frac{50{,}000 \\text{ writes/s}}{100 \\text{ keys}} = 500 \\text{ writes/s}\\] Kleppmann describes this in chapter 6. He also notes that readers then need a list of the split keys to know which keys to combine.",
        ja: "アクセスが集中するキーを分割します。いいねのたびに0から99のランダムな数kを選んで post_id#k に書けば、1つのキーが100個に分かれ、1キーあたりの書き込みは毎秒約500回と上限の半分に収まります。\\[\\frac{50{,}000 \\text{ 回/秒}}{100 \\text{ 個}} = 500 \\text{ 回/秒}\\]クレップマンが第6章で紹介している方法です。ただし、読む側がどのキーを合算すればよいかわかるように、分割したキーの一覧が必要だ、とも書いています。",
      },
      {
        en: "Do not read the 100 keys on every view, because 500,000 views a second would then make 50 million reads a second. \\[500{,}000 \\text{/s} \\times 100 = 50{,}000{,}000 \\text{/s}\\] Instead, have a job add up the 100 counts once a second and write the total to one key, then serve that total from a cache in front of the store. The count shown is up to about a second old, but that is fine for likes.",
        ja: "表示のたびに100個のキーを読んではいけません。毎秒500,000回の表示が、毎秒5,000万回の読み取りになってしまうからです。\\[500{,}000 \\text{/秒} \\times 100 = 50{,}000{,}000 \\text{/秒}\\]代わりに、ジョブが1秒に1回、100個のカウントを合算して1つのキーに書き、ストアの前に置いたキャッシュからその合計を返します。表示される数は最大1秒ほど古くなりますが、いいね数ならそれで十分です。",
      },
      {
        en: "Another option is to add up on the write side. Each app server counts likes per post in memory and writes one increment a second, so with 200 app servers this post gets 200 writes a second instead of 50,000. \\[200 \\text{ servers} \\times 1 \\text{ write/s} = 200 \\text{ writes/s}\\] But a server that crashes loses up to a second of likes unless it first writes them to a durable log.",
        ja: "書く側でまとめる方法もあります。各アプリサーバーが投稿ごとのいいね数をメモリで数え、1秒に1回だけ、増えた分をまとめて書き込みます。これならアプリサーバーが200台あっても、この投稿への書き込みは毎秒50,000回ではなく200回ですみます。\\[200 \\text{ 台} \\times 1 \\text{ 回/秒} = 200 \\text{ 回/秒}\\]ただし、先に永続的なログへ書いておかないと、クラッシュしたサーバーは最大1秒分のいいねを失います。",
      },
      {
        en: "Keep the record of who liked what apart from the counter. Key it by post ID and user ID together, so the rows of one post spread over many partitions and a repeated like from the same user finds its row already there. If the counter ever drifts, you can rebuild it from these rows.",
        ja: "だれが何にいいねしたかの記録は、カウンターとは分けて持ちます。キーを投稿IDと利用者IDの組にすれば、1つの投稿の行が多くのパーティションに散らばります。また、同じ利用者が2回いいねしても、すでに行があるとわかります。カウンターがずれたときは、これらの行から数え直せます。",
      },
    ],
  },
  {
    question: {
      en: "A used-car site splits 50 million listings into 100 partitions by listing ID. Buyers run 2,000 searches a second by make, color and price, and sellers add 50 listings a second. Do you use a local or a global secondary index? What does each do to search latency?",
      ja: "ある中古車サイトでは、5,000万件の出品を、出品IDで100個のパーティションに分けています。買い手はメーカー、色、価格で毎秒2,000回検索し、売り手は毎秒50件のペースで出品します。セカンダリインデックスは、ローカルとグローバルのどちらにしますか？それぞれ、検索のレイテンシにどう影響しますか？",
    },
    diagram: indexes,
    points: [
      {
        en: "With a local index, a new listing changes only its own partition, but every search asks all 100 partitions and merges the answers. So each partition handles all 2,000 searches a second, and adding partitions adds no search capacity. Adding replicas does.",
        ja: "ローカルインデックスなら、新しい出品が書き換えるのは自分のパーティションだけです。しかし、検索のたびに100個すべてのパーティションに問い合わせ、結果をまとめなければなりません。そのため、どのパーティションも毎秒2,000回の検索をすべて受けることになり、パーティションを増やしても検索の処理能力は上がりません。上げるには、レプリカを増やします。",
      },
      {
        en: "Asking 100 partitions also hurts tail latency. If each partition is slow on 1% of queries, a search is fast only when all 100 partitions are fast, with probability \\(0.99^{100} \\approx 0.37\\). That is, about 63% of searches wait for at least one slow partition. \\[1 - 0.99^{100} \\approx 0.63\\] To limit this, send a hedged request to another replica, or answer without a partition that misses its timeout.",
        ja: "100個に問い合わせると、テールレイテンシも悪くなります。各パーティションが1%のクエリで遅くなるとすると、検索が速く終わるのは100個すべてが速いときだけで、その確率は \\(0.99^{100} \\approx 0.37\\) です。つまり、約63%の検索が、少なくとも1つの遅いパーティションを待つことになります。\\[1 - 0.99^{100} \\approx 0.63\\]対策として、別のレプリカにもヘッジリクエストを送るか、タイムアウトまでに返らないパーティションを除いて結果を返します。",
      },
      {
        en: "A global index is partitioned by term, such as color:red or make:honda, so a search on one term reads one index partition. A search for red Hondas under $10,000 reads three and intersects their lists of listing IDs. Partitioning the price term by range keeps a price search on a small number of partitions.",
        ja: "グローバルインデックスは、color:redやmake:hondaのような語（term）ごとに分割します。そのため、1つの語で検索するなら、読むのはインデックスのパーティション1つだけです。「1万ドル未満の赤いHonda」なら3つを読み、出品IDの一覧の共通部分をとります。価格の語を範囲で分けておけば、価格の検索で読むパーティションも少なくてすみます。",
      },
      {
        en: "With a global index, each new listing writes to its own partition and to one index partition for each of its make, color and price terms, so \\(1 + 3 = 4\\) partitions in all. Making those writes atomic would need a distributed transaction, so most systems update the index asynchronously. A new listing can then be missing from search for a moment, though DynamoDB says its global secondary indexes usually catch up within a fraction of a second.",
        ja: "グローバルインデックスでは、新しい出品1件ごとに、自分のパーティションに加えて、メーカー、色、価格の語ごとにインデックスのパーティションへ1つずつ書き込みます。合わせて \\(1 + 3 = 4\\) 個です。これらを原子的に書くには分散トランザクションが必要なので、ほとんどのシステムはインデックスを非同期に更新します。そのため、新しい出品がわずかなあいだ検索に出ないことがあります。ただし、DynamoDBによれば、グローバルセカンダリインデックスはふつう1秒もかからずに追いつきます。",
      },
      {
        en: "Choose from the workload. Here searches outnumber new listings 40 to 1. \\[\\frac{2{,}000 \\text{ searches/s}}{50 \\text{ listings/s}} = 40\\] So a global index fits better, as long as a short delay before a new listing appears is acceptable. Common terms such as color:white, though, make large, busy index partitions, so watch for skew there.",
        ja: "負荷の性質を見て選びます。ここでは検索が出品の40倍あります。\\[\\frac{2{,}000 \\text{ 回/秒}}{50 \\text{ 件/秒}} = 40\\]そのため、出品が検索に出るまで少し遅れてもよいなら、グローバルインデックスが向いています。ただし、color:whiteのようによく使われる語は、大きくてアクセスの多いインデックスのパーティションになるので、そこに偏りが出ないか監視します。",
      },
      {
        en: "Also ask whether almost every search names something you could partition by, such as a region. If it does, partitioning the listings by region keeps each search on one partition with a plain local index.",
        ja: "ほとんどの検索が、地域のようにパーティショニングに使える条件を指定していないかも確かめます。そうであれば、出品を地域でパーティショニングします。すると、ふつうのローカルインデックスのままでも、どの検索も1つのパーティションですみます。",
      },
    ],
  },
  {
    question: {
      en: "Your 20-node cluster rebalances by itself. One node got slow, so the cluster decided it was dead and began moving its partitions to other nodes. Ten minutes later, three more nodes were marked dead. What happened, and how do you keep it from happening again?",
      ja: "ノード20台のクラスタが、自動でリバランシングします。あるとき1台が遅くなり、クラスタはそのノードが死んだと判断して、パーティションをほかのノードへ移し始めました。すると10分後には、さらに3台が死んだと判断されました。何が起きたのでしょうか？再発を防ぐにはどうしますか？",
    },
    diagram: cascade,
    points: [
      {
        en: "A timeout cannot tell a slow node from a dead one, so the cluster acted on a guess. Each move then added load to the nodes and the network, and each node that slowed down looked dead too. Kleppmann describes this cascading failure in chapter 6.",
        ja: "タイムアウトでは、遅いノードと死んだノードを区別できません。つまり、クラスタは推測で動いたことになります。そして、移動のたびにノードとネットワークの負荷が増え、遅くなったノードもまた死んだように見えました。これは、クレップマンが第6章で説明している連鎖的な故障です。",
      },
      {
        en: "Put numbers on the load. Copying 2 TB, or 16,000 gigabits, takes about 27 minutes even on a full 10 Gb/s link. \\[\\begin{aligned} 2 \\text{ TB} \\times 8 &= 16{,}000 \\text{ Gb} \\\\ \\frac{16{,}000 \\text{ Gb}}{10 \\text{ Gb/s}} &= 1{,}600 \\text{ s} \\approx 27 \\text{ min} \\end{aligned}\\] Meanwhile the requests for those partitions fall on fewer replicas. Copy from the healthy replicas, not from the node that is already slow.",
        ja: "負荷を数字で見積もります。2 TBは16,000ギガビットなので、10 Gb/sの回線を使い切っても、コピーには約27分かかります。\\[\\begin{aligned} 2 \\text{ TB} \\times 8 &= 16{,}000 \\text{ Gb} \\\\ \\frac{16{,}000 \\text{ Gb}}{10 \\text{ Gb/秒}} &= 1{,}600 \\text{ 秒} \\approx 27 \\text{ 分} \\end{aligned}\\]そのあいだ、移しているパーティションへのリクエストは、数の減ったレプリカに集中します。コピー元には、すでに遅くなっているノードではなく、正常なレプリカを使います。",
      },
      {
        en: "Find out why the first node was slow. If one hot partition caused it, moving that partition moves the hot spot to the next node, which would explain the chain of three more failures. In that case the fix is to split the hot key or the partition, not to move it.",
        ja: "最初のノードが遅くなった原因を調べます。アクセスが集中する1つのパーティションが原因なら、それを移してもホットスポットが次のノードへ移るだけです。これなら、さらに3台が続けて死んだと判断されたことも説明できます。その場合は、パーティションを移すのではなく、アクセスが集中するキーやパーティションを分割します。",
      },
      {
        en: "Wait before moving data. By default HDFS declares a DataNode dead only after 10.5 minutes without heartbeats, which is twice its 5-minute recheck interval plus 10 heartbeat intervals of 3 seconds. \\[2 \\times 5 \\text{ min} + 10 \\times 3 \\text{ s} = 10.5 \\text{ min}\\] Elasticsearch, by default, waits 1 minute before it rebuilds the replicas of a node that left. The cost is one fewer copy of those partitions during the wait.",
        ja: "データを動かす前に待ちます。HDFSは初期設定で、ハートビートが10.5分届かなかったときに初めてDataNodeを死んだと判断します。これは、5分ごとの再確認2回分に、3秒間隔のハートビート10回分を足した長さです。\\[2 \\times 5 \\text{ 分} + 10 \\times 3 \\text{ 秒} = 10.5 \\text{ 分}\\]Elasticsearchも初期設定では、抜けたノードのレプリカを作り直す前に1分待ちます。ただし、待っているあいだは、そのパーティションのコピーが1つ少ないままです。",
      },
      {
        en: "Put limits on the automation. Cap the bandwidth for moves and the number of moves at once. Elasticsearch, for example, limits recovery traffic to 40 MB/s per node by default.",
        ja: "自動処理に制限をかけます。移動に使う帯域と、同時に動かすパーティションの数を制限します。たとえばElasticsearchは、初期設定で復旧のための転送をノードあたり毎秒40 MBに抑えます。",
      },
      {
        en: "If several nodes look dead at the same moment, suspect the detector or the network. Stop moving data and page a person. Couchbase, Riak and Voldemort go further and wait for an administrator to approve every new assignment.",
        ja: "複数のノードが同時に死んだように見えたら、まず障害検知のしくみかネットワークを疑います。そして、データの移動を止めて担当者を呼び出します。Couchbase、Riak、Voldemortはさらに慎重で、新しい割り当てのたびに管理者の承認を待ちます。",
      },
    ],
  },
];
