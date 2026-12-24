import type { Diagram } from "../../../components/diagram/types";
import type { Interview } from "../../types";

const shards: Diagram = {
  kind: "flow",
  caption: {
    en: "The app looks up each workspace's shard in a routing table, and 32 machines hold 15 of the 480 shards each. A huge workspace can move to a machine of its own, and company-wide analytics run on a data warehouse that copies from the shards.",
    ja: "アプリはルーティング表でワークスペースのシャードを引き、32台のマシンが480個のシャードを15個ずつ持ちます。とても大きいワークスペースは専用のマシンへ移し、会社全体の分析は、シャードからコピーしたデータウェアハウスで行います。",
  },
  nodes: [
    { id: "app", at: [0, 1], kind: "client", label: { en: "App servers", ja: "アプリサーバー" } },
    { id: "route", at: [1, 1], kind: "service", label: { en: "Routing table", ja: "ルーティング表" }, detail: { en: "workspace to shard", ja: "ワークスペース ごとのシャード" } },
    { id: "m1", at: [2, 0], kind: "store", label: { en: "Machine 1", ja: "マシン1" }, detail: { en: "15 shards", ja: "シャード15個" } },
    { id: "m32", at: [2, 1], kind: "store", label: { en: "Machine 32", ja: "マシン32" }, detail: { en: "15 shards", ja: "シャード15個" } },
    { id: "own", at: [2, 2], kind: "store", label: { en: "Own machine", ja: "専用のマシン" }, detail: { en: "one 200 GB workspace", ja: "200 GBのワークスペース" } },
    { id: "dw", at: [3, 1], kind: "store", label: { en: "Data warehouse", ja: "データ ウェアハウス" }, detail: { en: "analytics", ja: "分析用" } },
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
    en: "Each like goes to one of 100 split keys, and a job adds the 100 counts into one total every second. Views read that total from a cache and never touch the split keys.",
    ja: "いいねは100個に分けたキーのどれかに入り、ジョブが毎秒100個のカウントを1つの合計にまとめます。表示はその合計をキャッシュから読み、分けたキーにはふれません。",
  },
  nodes: [
    { id: "likers", at: [0, 0], kind: "client", label: { en: "Likers", ja: "いいねする人" }, detail: { en: "50,000 a second", ja: "毎秒50,000件" } },
    { id: "split", at: [1, 0], kind: "store", label: { en: "Split keys", ja: "分けたキー" }, detail: { en: "post_id#0 to #99", ja: "post_id#0から#99" } },
    { id: "who", at: [1, 1], kind: "store", label: { en: "Likes table", ja: "いいねの記録" }, detail: { en: "keyed by post and user", ja: "キーは投稿と利用者" } },
    { id: "job", at: [2, 0], kind: "service", label: { en: "Sum job", ja: "合計するジョブ" }, detail: { en: "once a second", ja: "1秒に1回" } },
    { id: "total", at: [3, 0], kind: "store", label: { en: "Total", ja: "合計" }, detail: { en: "one key", ja: "1つのキー" } },
    { id: "cache", at: [3, 2], kind: "cache", label: { en: "Cache", ja: "キャッシュ" }, detail: { en: "up to 1 s old", ja: "最大約1秒古い" } },
    { id: "viewers", at: [0, 2], kind: "client", label: { en: "Viewers", ja: "見る人" }, detail: { en: "500,000 a second", ja: "毎秒500,000回" } },
  ],
  edges: [
    { from: "likers", to: "split", label: { en: "random k", ja: "ランダムなk" } },
    { from: "likers", to: "who" },
    { from: "split", to: "job", label: { en: "100 counts", ja: "100個のカウント" } },
    { from: "job", to: "total", label: { en: "sum", ja: "合計" } },
    { from: "total", to: "cache" },
    { from: "viewers", to: "cache", label: { en: "read count", ja: "数を読む" } },
  ],
};

const indexes: Diagram = {
  kind: "flow",
  caption: {
    en: "With local indexes, every search asks all 100 listing partitions. With a global index, a search reads only the term partitions it needs, and each new listing reaches the index asynchronously.",
    ja: "ローカルインデックスでは、検索のたびに出品の100個のパーティションすべてに聞きます。グローバルインデックスなら、検索は必要な語のパーティションだけを読み、新しい出品は非同期にインデックスへ届きます。",
  },
  nodes: [
    { id: "buyer", at: [0, 0], kind: "client", label: { en: "Buyer", ja: "買い手" }, detail: { en: "red Hondas under $10,000", ja: "1万ドル未満の赤いHonda" } },
    { id: "search", at: [1, 0], kind: "service", label: { en: "Search service", ja: "検索サービス" }, detail: { en: "intersects IDs", ja: "IDの一覧の共通部分" } },
    { id: "index", at: [2, 1], kind: "store", label: { en: "Global index", ja: "グローバル インデックス" }, detail: { en: "partitioned by term", ja: "語ごとに分ける" } },
    { id: "seller", at: [0, 2], kind: "client", label: { en: "Seller", ja: "売り手" }, detail: { en: "50 listings a second", ja: "毎秒50件" } },
    { id: "listings", at: [1, 2], kind: "store", label: { en: "Listings", ja: "出品" }, detail: { en: "100 partitions by ID", ja: "IDで100個に分ける" } },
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
    en: "Each move adds load to the node that takes the partitions, so that node slows down and is marked dead in turn. Waiting before a move and capping moves breaks the chain.",
    ja: "移動のたびに、パーティションを受け取ったノードの負荷が増え、そのノードも遅くなって死んだと判断されます。移す前に待ち、移動を制限すれば、この連鎖が止まります。",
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
    { kind: "msg", from: 0, to: 2, label: { en: "take node 1's partitions", ja: "ノード1のパーティションを移す" } },
    { kind: "note", on: 2, tone: "bad", label: { en: "more load, slows down", ja: "負荷が増えて遅くなる" } },
    { kind: "note", on: 0, label: { en: "marks node 2 dead", ja: "ノード2を死んだと判断" } },
    { kind: "msg", from: 0, to: 3, label: { en: "take node 2's partitions", ja: "ノード2のパーティションを移す" } },
    { kind: "note", on: 3, tone: "bad", label: { en: "slows down too", ja: "ここも遅くなる" } },
    { kind: "note", on: 0, tone: "good", label: { en: "wait, cap the moves", ja: "待ち、移動を制限する" } },
  ],
};

export const interview: Interview = [
  {
    question: {
      en: "A note-taking app keeps 20 TB in one PostgreSQL database, and the machine is running out of CPU and disk. Every query reads or writes the pages of one workspace. The data grows about 50% a year. How do you shard it?",
      ja: "あるノートアプリは、20 TBのデータを1台のPostgreSQLに入れていて、CPUもディスクも足りなくなってきました。どのクエリも、1つのワークスペースのページだけを読み書きします。データは1年に約50%ずつ増えます。どうシャーディングしますか？",
    },
    diagram: shards,
    points: [
      {
        en: "Partition by workspace ID. Every query names one workspace, so each query and each transaction stays on one shard and never needs a join across machines. Notion chose this key when it sharded PostgreSQL in 2021.",
        ja: "ワークスペースIDでパーティショニングします。どのクエリも1つのワークスペースを指定するので、クエリもトランザクションも1つのシャードの中で終わり、マシンをまたぐ結合（ジョイン）が要りません。Notionも2021年にPostgreSQLをシャーディングしたとき、このキーを選びました。",
      },
      {
        en: "Create many more shards than machines on day one, and never change a workspace's shard. Notion made 480 shards on 32 machines, 15 on each. 480 divides evenly by 32, 40, 48 and 96, so the cluster can grow in small steps by moving whole shards. \\[\\begin{aligned} 480 &= 32 \\times 15 = 40 \\times 12 \\\\ &= 48 \\times 10 = 96 \\times 5 \\end{aligned}\\]",
        ja: "最初から、マシンよりずっと多いシャードを作り、ワークスペースのシャードは変えません。Notionは480個のシャードを32台に、1台に15個ずつ置きました。480は32でも40でも48でも96でも割り切れるので、シャードを丸ごと移しながら少しずつ台数を増やせます。\\[\\begin{aligned} 480 &= 32 \\times 15 = 40 \\times 12 \\\\ &= 48 \\times 10 = 96 \\times 5 \\end{aligned}\\]",
      },
      {
        en: "Check the sizes. 20 TB over 480 shards is about 42 GB per shard today. \\[\\frac{20{,}000 \\text{ GB}}{480} \\approx 42 \\text{ GB}\\] Three years of 50% growth bring a shard to about 140 GB. \\[42 \\text{ GB} \\times 1.5^{3} \\approx 140 \\text{ GB}\\] At 100 MB/s, a 42 GB shard copies in about 7 minutes, so moving a shard is routine work. \\[\\frac{42{,}000 \\text{ MB}}{100 \\text{ MB/s}} = 420 \\text{ s} = 7 \\text{ min}\\]",
        ja: "大きさを確かめます。20 TBを480個に分けると、今は1シャードあたり約42 GBです。\\[\\frac{20{,}000 \\text{ GB}}{480} \\approx 42 \\text{ GB}\\]年50%の増加が3年続くと、1シャードは約140 GBになります。\\[42 \\text{ GB} \\times 1.5^{3} \\approx 140 \\text{ GB}\\]毎秒100 MBで送れば、42 GBのシャードは約7分でコピーできるので、シャードの移動はいつもの作業になります。\\[\\frac{42{,}000 \\text{ MB}}{100 \\text{ MB/秒}} = 420 \\text{ 秒} = 7 \\text{ 分}\\]",
      },
      {
        en: "Plan for skew. One enterprise workspace with 1% of the data holds \\(1\\% \\times 20 \\text{ TB} = 200 \\text{ GB}\\). That is about 5 times an average shard, and its shard becomes a hot spot. \\[\\frac{200 \\text{ GB}}{42 \\text{ GB}} \\approx 4.8\\] A lookup table from workspace to shard, in place of a pure hash, lets you move such a tenant onto a shard or a machine of its own, but the table is one more thing to keep available and cached.",
        ja: "偏りに備えます。データの1%を持つ大企業のワークスペースが1つあれば、それだけで \\(1\\% \\times 20 \\text{ TB} = 200 \\text{ GB}\\) になり、平均的なシャードの約5倍です。そのシャードはホットスポットになります。\\[\\frac{200 \\text{ GB}}{42 \\text{ GB}} \\approx 4.8\\]ハッシュだけで決めずに、ワークスペースからシャードを引く対応表を持てば、そうした利用者を専用のシャードやマシンへ移せます。ただし、その表も止めずに動かし、キャッシュしておく必要があります。",
      },
      {
        en: "Describe a move without downtime. Copy the shard to the new machine and let it catch up from the old machine's replication stream. Then pause writes to that one shard for a few seconds and point the routing table at the new machine, so only the workspaces on that shard notice.",
        ja: "止めずに移す手順を説明します。シャードを新しいマシンへコピーし、古いマシンのレプリケーションの流れで追いつかせます。そのシャードへの書き込みだけを数秒止めてから、ルーティングの表を新しいマシンに向けます。止まったことに気づくのは、そのシャードのワークスペースだけです。",
      },
      {
        en: "Say what gets harder. A query across workspaces, such as company-wide analytics, now has to ask every shard. Send those queries to a data warehouse that copies from the shards.",
        ja: "何が難しくなるかも言います。会社全体の分析のように、複数のワークスペースにまたがるクエリは、すべてのシャードに聞くことになります。そうしたクエリは、シャードからデータを集めたデータウェアハウスで実行します。",
      },
    ],
  },
  {
    question: {
      en: "A celebrity's post gets up to 50,000 likes a second, and its like count is shown 500,000 times a second. Likes go to a key-value store partitioned by post ID, where one partition takes at most 1,000 writes and 3,000 reads a second, as in DynamoDB. How do you keep up?",
      ja: "有名人の投稿に、毎秒最大50,000件の「いいね」が付き、そのいいね数は毎秒500,000回表示されます。いいねは、投稿IDでパーティショニングしたキーバリューストアに入れます。DynamoDBと同じく、1つのパーティションが受けられるのは毎秒1,000回の書き込みと3,000回の読み取りまでです。どうさばきますか？",
    },
    diagram: likes,
    points: [
      {
        en: "Hashing cannot help, because one key always lands on one partition. 50,000 writes a second is 50 times what that partition takes. \\[\\frac{50{,}000 \\text{ writes/s}}{1{,}000 \\text{ writes/s}} = 50\\] DynamoDB throttles writes to the key however idle the rest of the table is.",
        ja: "ハッシュでは解決しません。1つのキーは必ず1つのパーティションに入るからです。毎秒50,000回の書き込みは、そのパーティションが受けられる量の50倍です。\\[\\frac{50{,}000 \\text{ 回/秒}}{1{,}000 \\text{ 回/秒}} = 50\\]DynamoDBは、テーブルのほかの部分がどれだけ空いていても、そのキーへの書き込みを抑えます。",
      },
      {
        en: "Split the hot key. Write each like to post_id#k with a random k from 0 to 99. That turns one key into 100 keys at about 500 writes a second each, half the limit. \\[\\frac{50{,}000 \\text{ writes/s}}{100 \\text{ keys}} = 500 \\text{ writes/s}\\] Kleppmann describes this in chapter 6, and notes that you need a list of the split keys so that readers know which keys to combine.",
        ja: "混むキーを分けます。いいねを書くたびに0から99のランダムな数kを選んで post_id#k に書けば、1つのキーが100個のキーになり、それぞれ毎秒約500回、上限の半分になります。\\[\\frac{50{,}000 \\text{ 回/秒}}{100 \\text{ 個}} = 500 \\text{ 回/秒}\\]クレップマンが第6章で紹介している方法で、読む側がどのキーをまとめればよいかわかるように、分けたキーの一覧が要ることも書いています。",
      },
      {
        en: "Do not read the 100 keys on every view, because 500,000 views a second would make 50 million reads a second. \\[500{,}000 \\text{/s} \\times 100 = 50{,}000{,}000 \\text{/s}\\] Have a job add up the 100 counts once a second and write the total to one key, and serve that total from a cache in front of the store. The count shown is up to about a second old, which is fine for likes.",
        ja: "表示のたびに100個のキーを読んではいけません。毎秒500,000回の表示が、毎秒5,000万回の読み取りになってしまうからです。\\[500{,}000 \\text{/秒} \\times 100 = 50{,}000{,}000 \\text{/秒}\\]1秒に1回、ジョブが100個のカウントを足し合わせて合計を1つのキーに書き、ストアの前に置いたキャッシュからその合計を返します。表示される数は最大で約1秒古くなりますが、いいねならそれで十分です。",
      },
      {
        en: "Another option is to add up on the write side. Each app server counts likes per post in memory and writes one increment a second. With 200 app servers, this post gets 200 writes a second instead of 50,000. \\[200 \\text{ servers} \\times 1 \\text{ write/s} = 200 \\text{ writes/s}\\] A server that crashes loses up to a second of likes unless it first writes them to a durable log.",
        ja: "書く側でまとめる方法もあります。アプリサーバーがそれぞれ投稿ごとのいいね数をメモリで数え、1秒に1回だけ足し算を書き込みます。アプリサーバーが200台なら、この投稿への書き込みは毎秒50,000回ではなく200回です。\\[200 \\text{ 台} \\times 1 \\text{ 回/秒} = 200 \\text{ 回/秒}\\]ただし、先に永続的なログに書いておかないと、クラッシュしたサーバーは最大1秒分のいいねを失います。",
      },
      {
        en: "Keep the record of who liked what apart from the counter. Key it by post ID and user ID together, so the rows of one post spread over many partitions and a repeated like from the same user finds its row already there. If the counter ever drifts, you can rebuild it from these rows.",
        ja: "だれが何にいいねしたかの記録は、カウンターとは分けて持ちます。キーを投稿IDと利用者IDの組にすれば、1つの投稿の行が多くのパーティションに散らばり、同じ利用者が2回いいねしても、すでに行があることがわかります。カウンターがずれても、この行から数え直せます。",
      },
    ],
  },
  {
    question: {
      en: "A used-car site has 50 million listings in 100 partitions, partitioned by listing ID. Buyers run 2,000 searches a second by make, color and price, and sellers add 50 listings a second. Do you use a local or a global secondary index? What does each do to search latency?",
      ja: "ある中古車サイトでは、5,000万件の出品を、出品IDで100個のパーティションに分けています。買い手はメーカー、色、価格で毎秒2,000回検索し、売り手は毎秒50件出品します。セカンダリインデックスはローカルとグローバルのどちらにしますか？それぞれ、検索のレイテンシにどう影響しますか？",
    },
    diagram: indexes,
    points: [
      {
        en: "With a local index, a new listing changes only its own partition, but every search asks all 100 partitions and merges the answers. Each partition then handles all 2,000 searches a second, so adding partitions adds no search capacity. Adding replicas does.",
        ja: "ローカルインデックスなら、新しい出品は自分のパーティションだけを変えます。でも、検索のたびに100個すべてのパーティションに聞いて、答えをまとめます。すると、どのパーティションも毎秒2,000回の検索をすべて受けるので、パーティションを増やしても検索の処理能力は増えません。増やすならレプリカです。",
      },
      {
        en: "Asking 100 partitions also hurts the tail. If each partition is slow on 1% of queries, a search is fast only when all 100 partitions are fast, with probability \\(0.99^{100} \\approx 0.37\\). So about 63% of searches wait for at least one slow partition. \\[1 - 0.99^{100} \\approx 0.63\\] Send a hedged request to another replica, or answer without a partition that misses its timeout.",
        ja: "100個に聞くことは、テールレイテンシも悪くします。どのパーティションも1%のクエリで遅いなら、検索が速いのは100個すべてが速いときだけで、その確率は \\(0.99^{100} \\approx 0.37\\) です。だから約63%の検索が、少なくとも1つの遅いパーティションを待ちます。\\[1 - 0.99^{100} \\approx 0.63\\]別のレプリカへヘッジリクエストを送るか、タイムアウトまでに返らないパーティションを抜いて答えます。",
      },
      {
        en: "A global index is partitioned by term, such as color:red or make:honda. A search on one term reads one index partition. A search for red Hondas under $10,000 reads three and intersects their lists of listing IDs, and partitioning the price term by range keeps a price search on few partitions.",
        ja: "グローバルインデックスは、color:redやmake:hondaのような語（term）ごとに分けます。1つの語の検索なら、インデックスのパーティションを1つ読むだけです。「1万ドル未満の赤いHonda」なら3つを読み、出品IDの一覧の共通部分をとります。価格の語を範囲で分けておけば、価格の検索で読むパーティションは少なくてすみます。",
      },
      {
        en: "With a global index, each new listing writes to its own partition and to one index partition for each of its 3 terms, make, color and price, so \\(1 + 3 = 4\\) partitions in all. Making that atomic would need a distributed transaction, so most systems update the index asynchronously, and a new listing can be missing from search for a moment. DynamoDB says its global secondary indexes usually catch up within a fraction of a second.",
        ja: "グローバルインデックスでは、新しい出品1件が、自分のパーティションと、メーカー、色、価格の3つの語に1つずつのインデックスのパーティション、合わせて \\(1 + 3 = 4\\) 個に書き込みます。これを原子的にするには分散トランザクションが要るので、ほとんどのシステムはインデックスを非同期に更新し、新しい出品が少しのあいだ検索に出ないことがあります。DynamoDBは、ふだんならグローバルセカンダリインデックスは1秒もかからずに追いつくとしています。",
      },
      {
        en: "Choose from the workload. Here searches outnumber new listings 40 to 1. \\[\\frac{2{,}000 \\text{ searches/s}}{50 \\text{ listings/s}} = 40\\] That favors a global index if a short delay before a listing appears is acceptable. Common terms such as color:white make large, busy index partitions, so watch for skew there.",
        ja: "負荷を見て選びます。ここでは検索が出品の40倍あります。\\[\\frac{2{,}000 \\text{ 回/秒}}{50 \\text{ 件/秒}} = 40\\]だから、出品が検索に出るまで少し遅れてもよいなら、グローバルインデックスが向いています。color:whiteのようなよく使われる語は、大きくて忙しいインデックスのパーティションになるので、そこに偏りが出ないか見張ります。",
      },
      {
        en: "Ask whether almost every search names something you could partition by, such as a region. Partitioning the listings by region keeps each search on one partition with a plain local index.",
        ja: "ほとんどの検索が、地域のようにパーティショニングに使える条件を指定していないかも確かめます。出品を地域でパーティショニングすれば、ふつうのローカルインデックスのままで、検索は1つのパーティションで終わります。",
      },
    ],
  },
  {
    question: {
      en: "Your 20-node cluster rebalances by itself. One node got slow, so the cluster decided it was dead and began moving its partitions to other nodes. Ten minutes later, three more nodes were marked dead. What happened, and how do you keep it from happening again?",
      ja: "20台のノードのクラスタが、自動でリバランシングします。1台が遅くなると、クラスタはそれが死んだと判断し、そのパーティションをほかのノードへ移し始めました。10分後には、さらに3台が死んだと判断されました。何が起きたのでしょう？二度と起きないようにするにはどうしますか？",
    },
    diagram: cascade,
    points: [
      {
        en: "A timeout cannot tell a slow node from a dead one, so the cluster acted on a guess. Each move then added load to the nodes and the network, and each node that slowed down looked dead too. Kleppmann describes this cascading failure in chapter 6.",
        ja: "タイムアウトでは、遅いノードと死んだノードを区別できません。クラスタは推測にもとづいて動いたことになります。移動のたびにノードとネットワークの負荷が増え、遅くなったノードがまた死んだように見えました。クレップマンが第6章で書いている、連鎖的な故障です。",
      },
      {
        en: "Put numbers on the load. Copying 2 TB, which is 16,000 gigabits, takes about 27 minutes even on a full 10 Gb/s link. \\[\\begin{aligned} 2 \\text{ TB} \\times 8 &= 16{,}000 \\text{ Gb} \\\\ \\frac{16{,}000 \\text{ Gb}}{10 \\text{ Gb/s}} &= 1{,}600 \\text{ s} \\approx 27 \\text{ min} \\end{aligned}\\] Meanwhile the requests for those partitions fall on fewer replicas. Copy from the healthy replicas, not from the node that is already slow.",
        ja: "負荷を数字で見積もります。2 TBは16,000ギガビットなので、そのコピーには、10 Gb/sの回線を使い切っても約27分かかります。\\[\\begin{aligned} 2 \\text{ TB} \\times 8 &= 16{,}000 \\text{ Gb} \\\\ \\frac{16{,}000 \\text{ Gb}}{10 \\text{ Gb/秒}} &= 1{,}600 \\text{ 秒} \\approx 27 \\text{ 分} \\end{aligned}\\]そのあいだ、移すパーティションへのリクエストは少なくなったレプリカに集まります。コピーは、すでに遅くなっているノードからではなく、正常なレプリカから取ります。",
      },
      {
        en: "Find out why the first node was slow. If one hot partition caused it, moving that partition moves the hot spot to the next node, which fits a chain of three more failures. Then the fix is to split the hot key or the partition, not to move it.",
        ja: "最初のノードがなぜ遅くなったかを調べます。混んでいる1つのパーティションが原因なら、それを移すとホットスポットも次のノードへ移ります。さらに3台が続けて死んだと判断されたことと合います。その場合は、パーティションを移すのではなく、混むキーやパーティションを分けます。",
      },
      {
        en: "Wait before moving data. By default HDFS declares a DataNode dead only after 10.5 minutes without heartbeats, twice its 5-minute recheck interval plus 10 heartbeat intervals of 3 seconds. \\[2 \\times 5 \\text{ min} + 10 \\times 3 \\text{ s} = 10.5 \\text{ min}\\] Elasticsearch waits 1 minute by default before it rebuilds the replicas of a node that left. The cost is one copy fewer of those partitions while you wait.",
        ja: "データを動かす前に待ちます。HDFSは初期設定で、ハートビートが10.5分届かなかったときに初めてDataNodeを死んだと判断します。5分の再確認の間隔の2倍に、3秒のハートビートの間隔の10倍を足した長さです。\\[2 \\times 5 \\text{ 分} + 10 \\times 3 \\text{ 秒} = 10.5 \\text{ 分}\\]Elasticsearchは、抜けたノードのレプリカを作り直すまで、初期設定で1分待ちます。代わりに、待っているあいだ、そのパーティションのコピーは1つ少なくなります。",
      },
      {
        en: "Put limits on the automation. Cap the bandwidth for moves and the number of moves at once. Elasticsearch, for example, limits recovery traffic to 40 MB/s per node by default.",
        ja: "自動化に上限を設けます。移動に使う帯域と、同時に動かすパーティションの数を制限します。たとえばElasticsearchは、初期設定で復旧のための転送をノードあたり毎秒40 MBに抑えます。",
      },
      {
        en: "If several nodes look dead at the same moment, suspect the detector or the network, stop moving data and page a person. Couchbase, Riak and Voldemort go further and wait for an administrator to approve every new assignment.",
        ja: "何台ものノードが同時に死んだように見えたら、検知のしくみかネットワークを疑い、データの移動を止めて人を呼びます。Couchbase、Riak、Voldemortはさらに慎重で、新しい割り当てのたびに管理者の承認を待ちます。",
      },
    ],
  },
];
