import type { Interview } from "../../types";

export const interview: Interview = [
  {
    question: {
      en: "A note-taking app keeps 20 TB in one PostgreSQL database, and the machine is running out of CPU and disk. Every query reads or writes the pages of one workspace. The data grows about 50% a year. How do you shard it?",
      ja: "あるノートアプリは、20 TBのデータを1台のPostgreSQLに入れていて、CPUもディスクも足りなくなってきました。どのクエリも、1つのワークスペースのページだけを読み書きします。データは1年に約50%ずつ増えます。どうシャーディングしますか？",
    },
    points: [
      {
        en: "Partition by workspace ID. Every query names one workspace, so each query and each transaction stays on one shard and never needs a join across machines. Notion chose this key when it sharded PostgreSQL in 2021.",
        ja: "ワークスペースIDでパーティショニングします。どのクエリも1つのワークスペースを指定するので、クエリもトランザクションも1つのシャードの中で終わり、マシンをまたぐ結合（ジョイン）が要りません。Notionも2021年にPostgreSQLをシャーディングしたとき、このキーを選びました。",
      },
      {
        en: "Create many more shards than machines on day one, and never change a workspace's shard. Notion made 480 shards on 32 machines, 15 on each. 480 divides evenly by 32, 40, 48 and 96, so the cluster can grow in small steps by moving whole shards.",
        ja: "最初から、マシンよりずっと多いシャードを作り、ワークスペースのシャードは変えません。Notionは480個のシャードを32台に、1台に15個ずつ置きました。480は32でも40でも48でも96でも割り切れるので、シャードを丸ごと移しながら少しずつ台数を増やせます。",
      },
      {
        en: "Check the sizes. 20 TB over 480 shards is about 42 GB per shard today, and about 140 GB after three years of 50% growth. At 100 MB/s, a 42 GB shard copies in about 7 minutes, so moving a shard is routine work.",
        ja: "大きさを確かめます。20 TBを480個に分けると、今は1シャードあたり約42 GBで、年50%の増加が3年続くと約140 GBです。毎秒100 MBで送れば、42 GBのシャードは約7分でコピーできるので、シャードの移動はいつもの作業になります。",
      },
      {
        en: "Plan for skew. One enterprise workspace with 1% of the data holds 200 GB, about 5 times an average shard, and its shard becomes a hot spot. A lookup table from workspace to shard, in place of a pure hash, lets you move such a tenant onto a shard or a machine of its own, but the table is one more thing to keep available and cached.",
        ja: "偏りに備えます。データの1%を持つ大企業のワークスペースが1つあれば、それだけで200 GBになり、平均的なシャードの約5倍です。そのシャードはホットスポットになります。ハッシュだけで決めずに、ワークスペースからシャードを引く対応表を持てば、そうした利用者を専用のシャードやマシンへ移せます。ただし、その表も止めずに動かし、キャッシュしておく必要があります。",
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
    points: [
      {
        en: "Hashing cannot help, because one key always lands on one partition. 50,000 writes a second is 50 times what that partition takes, and DynamoDB throttles writes to the key however idle the rest of the table is.",
        ja: "ハッシュでは解決しません。1つのキーは必ず1つのパーティションに入るからです。毎秒50,000回の書き込みは、そのパーティションが受けられる量の50倍で、DynamoDBは、テーブルのほかの部分がどれだけ空いていても、そのキーへの書き込みを抑えます。",
      },
      {
        en: "Split the hot key. Write each like to post_id#k with a random k from 0 to 99, which turns one key into 100 keys at about 500 writes a second each, half the limit. Kleppmann describes this in chapter 6, and notes that you need a list of the split keys so that readers know which keys to combine.",
        ja: "混むキーを分けます。いいねを書くたびに0から99のランダムな数kを選んで post_id#k に書けば、1つのキーが100個のキーになり、それぞれ毎秒約500回、上限の半分になります。クレップマンが第6章で紹介している方法で、読む側がどのキーをまとめればよいかわかるように、分けたキーの一覧が要ることも書いています。",
      },
      {
        en: "Do not read the 100 keys on every view, because that would be 50 million reads a second. Have a job add up the 100 counts once a second and write the total to one key, and serve that total from a cache in front of the store. The count shown is up to about a second old, which is fine for likes.",
        ja: "表示のたびに100個のキーを読んではいけません。毎秒5,000万回の読み取りになってしまうからです。1秒に1回、ジョブが100個のカウントを足し合わせて合計を1つのキーに書き、ストアの前に置いたキャッシュからその合計を返します。表示される数は最大で約1秒古くなりますが、いいねならそれで十分です。",
      },
      {
        en: "Another option is to add up on the write side. Each app server counts likes per post in memory and writes one increment a second, so 200 app servers send this post 200 writes a second instead of 50,000. A server that crashes loses up to a second of likes unless it first writes them to a durable log.",
        ja: "書く側でまとめる方法もあります。アプリサーバーがそれぞれ投稿ごとのいいね数をメモリで数え、1秒に1回だけ足し算を書き込みます。アプリサーバーが200台なら、この投稿への書き込みは毎秒50,000回ではなく200回です。ただし、先に永続的なログに書いておかないと、クラッシュしたサーバーは最大1秒分のいいねを失います。",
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
    points: [
      {
        en: "With a local index, a new listing changes only its own partition, but every search asks all 100 partitions and merges the answers. Each partition then handles all 2,000 searches a second, so adding partitions adds no search capacity. Adding replicas does.",
        ja: "ローカルインデックスなら、新しい出品は自分のパーティションだけを変えます。でも、検索のたびに100個すべてのパーティションに聞いて、答えをまとめます。すると、どのパーティションも毎秒2,000回の検索をすべて受けるので、パーティションを増やしても検索の処理能力は増えません。増やすならレプリカです。",
      },
      {
        en: "Asking 100 partitions also hurts the tail. If each partition is slow on 1% of queries, a search is fast with probability 0.99^100, about 37%, so about 63% of searches wait for at least one slow partition. Send a hedged request to another replica, or answer without a partition that misses its timeout.",
        ja: "100個に聞くことは、テールレイテンシも悪くします。どのパーティションも1%のクエリで遅いなら、検索が速い確率は0.99の100乗で約37%なので、約63%の検索が少なくとも1つの遅いパーティションを待ちます。別のレプリカへヘッジリクエストを送るか、タイムアウトまでに返らないパーティションを抜いて答えます。",
      },
      {
        en: "A global index is partitioned by term, such as color:red or make:honda. A search on one term reads one index partition. A search for red Hondas under $10,000 reads three and intersects their lists of listing IDs, and partitioning the price term by range keeps a price search on few partitions.",
        ja: "グローバルインデックスは、color:redやmake:hondaのような語（term）ごとに分けます。1つの語の検索なら、インデックスのパーティションを1つ読むだけです。「1万ドル未満の赤いHonda」なら3つを読み、出品IDの一覧の共通部分をとります。価格の語を範囲で分けておけば、価格の検索で読むパーティションは少なくてすみます。",
      },
      {
        en: "With a global index, each new listing writes to its own partition and to one index partition per term, about 4 in all. Making that atomic would need a distributed transaction, so most systems update the index asynchronously, and a new listing can be missing from search for a moment. DynamoDB says its global secondary indexes usually catch up within a fraction of a second.",
        ja: "グローバルインデックスでは、新しい出品1件が、自分のパーティションと、語ごとに1つずつのインデックスのパーティション、合わせて約4つに書き込みます。これを原子的にするには分散トランザクションが要るので、ほとんどのシステムはインデックスを非同期に更新し、新しい出品が少しのあいだ検索に出ないことがあります。DynamoDBは、ふだんならグローバルセカンダリインデックスは1秒もかからずに追いつくとしています。",
      },
      {
        en: "Choose from the workload. Here searches outnumber new listings 40 to 1, which favors a global index if a short delay before a listing appears is acceptable. Common terms such as color:white make large, busy index partitions, so watch for skew there.",
        ja: "負荷を見て選びます。ここでは検索が出品の40倍あるので、出品が検索に出るまで少し遅れてもよいなら、グローバルインデックスが向いています。color:whiteのようなよく使われる語は、大きくて忙しいインデックスのパーティションになるので、そこに偏りが出ないか見張ります。",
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
    points: [
      {
        en: "A timeout cannot tell a slow node from a dead one, so the cluster acted on a guess. Each move then added load to the nodes and the network, and each node that slowed down looked dead too. Kleppmann describes this cascading failure in chapter 6.",
        ja: "タイムアウトでは、遅いノードと死んだノードを区別できません。クラスタは推測にもとづいて動いたことになります。移動のたびにノードとネットワークの負荷が増え、遅くなったノードがまた死んだように見えました。クレップマンが第6章で書いている、連鎖的な故障です。",
      },
      {
        en: "Put numbers on the load. Copying 2 TB takes about 27 minutes even on a full 10 Gb/s link, and meanwhile the requests for those partitions fall on fewer replicas. Copy from the healthy replicas, not from the node that is already slow.",
        ja: "負荷を数字で見積もります。2 TBのコピーには、10 Gb/sの回線を使い切っても約27分かかり、そのあいだ、移すパーティションへのリクエストは少なくなったレプリカに集まります。コピーは、すでに遅くなっているノードからではなく、正常なレプリカから取ります。",
      },
      {
        en: "Find out why the first node was slow. If one hot partition caused it, moving that partition moves the hot spot to the next node, which fits a chain of three more failures. Then the fix is to split the hot key or the partition, not to move it.",
        ja: "最初のノードがなぜ遅くなったかを調べます。混んでいる1つのパーティションが原因なら、それを移すとホットスポットも次のノードへ移ります。さらに3台が続けて死んだと判断されたことと合います。その場合は、パーティションを移すのではなく、混むキーやパーティションを分けます。",
      },
      {
        en: "Wait before moving data. HDFS declares a DataNode dead only after about 10.5 minutes without heartbeats, and Elasticsearch waits 1 minute by default before it rebuilds the replicas of a node that left. The cost is one copy fewer of those partitions while you wait.",
        ja: "データを動かす前に待ちます。HDFSは、ハートビートが約10.5分届かなかったときに初めてDataNodeを死んだと判断します。Elasticsearchは、抜けたノードのレプリカを作り直すまで、初期設定で1分待ちます。代わりに、待っているあいだ、そのパーティションのコピーは1つ少なくなります。",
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
