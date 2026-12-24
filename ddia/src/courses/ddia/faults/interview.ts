import type { Diagram } from "../../../components/diagram/types";
import type { Interview } from "../../types";

const pause: Diagram = {
  kind: "sequence",
  caption: {
    en: "To a timeout under 2 seconds, a 2-second garbage collection pause looks like a crash, so the failure detector moves the node's work. The paused node then wakes up still running, so the rest of the system needs fencing tokens.",
    ja: "2秒より短いタイムアウトには、2秒のガベージコレクションの停止がクラッシュに見えるので、障害検知器はノードの仕事をほかへ移します。止まっていたノードはそのあと動き出すので、システムのほかの部分にはフェンシングトークンが必要です。",
  },
  actors: [
    { en: "Java node", ja: "Javaのノード" },
    { en: "Failure detector", ja: "障害検知器" },
    { en: "Other node", ja: "別のノード" },
  ],
  steps: [
    { kind: "msg", from: 0, to: 1, label: { en: "heartbeat", ja: "ハートビート" } },
    { kind: "note", on: 0, tone: "bad", label: { en: "garbage collection, 2 s", ja: "ガベージ コレクションで2秒止まる" } },
    { kind: "note", on: 1, label: { en: "no heartbeat before the timeout", ja: "タイムアウト までに届かない" } },
    { kind: "msg", from: 1, to: 2, label: { en: "node is dead, take its work", ja: "死んだので仕事を引き継いで" } },
    { kind: "msg", from: 0, to: 1, label: { en: "heartbeat again", ja: "ハートビートが再開" } },
    { kind: "note", on: 1, tone: "bad", label: { en: "two nodes do the same work", ja: "2台が同じ仕事をする" } },
  ],
};

const fencing: Diagram = {
  kind: "sequence",
  caption: {
    en: "Worker 1 pauses past its 10-second lease, and worker 2 takes the lock with a bigger token. When worker 1 wakes and writes, the storage rejects its old token.",
    ja: "ワーカー1が10秒のリースより長く止まり、そのあいだにワーカー2が、より大きいトークンでロックを取ります。目を覚ましたワーカー1が書こうとしても、ストレージは古いトークンを拒みます。",
  },
  actors: [
    { en: "Worker 1", ja: "ワーカー1" },
    { en: "Lock service", ja: "ロックの サービス" },
    { en: "Worker 2", ja: "ワーカー2" },
    { en: "Storage", ja: "ストレージ" },
  ],
  steps: [
    { kind: "msg", from: 0, to: 1, label: { en: "take the lock", ja: "ロックを取る" } },
    { kind: "msg", from: 1, to: 0, dashed: true, label: { en: "lease, token 33", ja: "リース、トークン33" } },
    { kind: "note", on: 0, tone: "bad", label: { en: "pauses over 10 s", ja: "10秒より長く止まる" } },
    { kind: "note", on: 1, label: { en: "lease expires", ja: "リースが切れる" } },
    { kind: "msg", from: 2, to: 1, label: { en: "take the lock", ja: "ロックを取る" } },
    { kind: "msg", from: 1, to: 2, dashed: true, label: { en: "lease, token 34", ja: "リース、トークン34" } },
    { kind: "msg", from: 2, to: 3, label: { en: "write, token 34", ja: "トークン34で書く" } },
    { kind: "msg", from: 0, to: 3, label: { en: "write, token 33", ja: "トークン33で書く" } },
    { kind: "note", on: 3, tone: "good", label: { en: "rejects token 33", ja: "トークン33を拒む" } },
  ],
};

const lww: Diagram = {
  kind: "sequence",
  caption: {
    en: "The remove happens after the add, but server 2's clock is behind, so the remove gets the smaller timestamp. Last write wins keeps the add and drops the remove without an error.",
    ja: "削除は追加のあとに起きますが、サーバー2の時計が遅れているので、削除の方が小さいタイムスタンプになります。後勝ちは追加を残し、削除をエラーもなく捨てます。",
  },
  actors: [
    { en: "Server 1", ja: "サーバー1" },
    { en: "Server 2", ja: "サーバー2" },
    { en: "Cassandra cluster", ja: "Cassandraのクラスタ" },
  ],
  steps: [
    { kind: "note", on: 1, label: { en: "clock a few ms behind", ja: "時計が数ms遅れている" } },
    { kind: "msg", from: 0, to: 2, label: { en: "add item, timestamp 42.004", ja: "商品を追加、タイムスタンプ42.004" } },
    { kind: "msg", from: 1, to: 2, label: { en: "remove it, timestamp 42.003", ja: "その商品を削除、タイムスタンプ42.003" } },
    { kind: "note", on: 2, tone: "bad", label: { en: "keeps the add, drops the remove", ja: "追加を残し、削除を捨てる" } },
  ],
};

const gray: Diagram = {
  kind: "flow",
  caption: {
    en: "On the broken server, /health never touches the full disk, so it answers OK while 30% of real requests fail. The load balancer finds the server by counting errors on real requests.",
    ja: "壊れたサーバーの/healthはいっぱいのディスクにふれないので、本物のリクエストの30%が失敗していても正常と答えます。ロードバランサーは、本物のリクエストのエラーをサーバーごとに数えて、このサーバーを見つけます。",
  },
  nodes: [
    { id: "clients", at: [0, 0], kind: "client", label: { en: "Clients", ja: "クライアント" } },
    { id: "lb", at: [1, 0], kind: "service", label: { en: "Load balancer", ja: "ロード バランサー" }, detail: { en: "counts errors per server", ja: "サーバーごとに エラーを数える" } },
    { id: "health", at: [3, 0], kind: "service", label: { en: "/health handler", ja: "/healthの処理" }, detail: { en: "skips the disk", ja: "ディスクを使わない" } },
    { id: "handler", at: [2, 1], kind: "service", label: { en: "Request handler", ja: "リクエストの処理" }, detail: { en: "fails 30%", ja: "30%が失敗" } },
    { id: "disk", at: [3, 1], kind: "store", label: { en: "Disk", ja: "ディスク" }, detail: { en: "full", ja: "いっぱい" } },
  ],
  edges: [
    { from: "clients", to: "lb", label: { en: "requests", ja: "リクエスト" } },
    { from: "lb", to: "health", both: true, label: { en: "OK every 5 s", ja: "5秒ごとに正常" } },
    { from: "lb", to: "handler", label: { en: "real requests", ja: "本物のリクエスト" } },
    { from: "handler", to: "disk", label: { en: "write", ja: "書き込み" } },
  ],
};

export const interview: Interview = [
  {
    question: {
      en: "A cluster of 500 nodes uses heartbeats to decide when a node is dead and moves its work elsewhere. Round trips between nodes have a median of 0.5 ms and a p99.9 of 40 ms, and some Java processes pause for up to 2 seconds during garbage collection. How do you choose the timeout?",
      ja: "500台のノードのクラスタが、ハートビートでノードが死んだかを判断し、その仕事をほかへ移します。ノード間の往復時間は中央値が0.5 ms、p99.9が40 msで、一部のJavaのプロセスはガベージコレクションで最大2秒止まります。タイムアウトをどう決めますか？",
    },
    diagram: pause,
    points: [
      {
        en: "State the trade-off. A short timeout declares slow nodes dead and moves their work, which adds load and can set off more false alarms. A long timeout makes users wait longer before a crashed node is replaced, and no value is always right, because network delay has no upper bound.",
        ja: "トレードオフを言います。短いタイムアウトは、遅いだけのノードを死んだと判断して仕事を移すので、負荷が増え、さらにまちがった判断を呼ぶことがあります。長いタイムアウトでは、落ちたノードの代わりが決まるまで、利用者が長く待ちます。ネットワークの遅延には上限がないので、いつでも正しい値はありません。",
      },
      {
        en: "Set the timeout from the measured distribution, not from the median. With 2-second pauses in the fleet, any timeout under 2 seconds declares a healthy node dead whenever its garbage collector runs.",
        ja: "タイムアウトは中央値ではなく、測った分布から決めます。2秒止まるプロセスがあるなら、2秒より短いタイムアウトでは、ガベージコレクタが動くたびに正常なノードを死んだと判断してしまいます。",
      },
      {
        en: "Price what a false alarm sets off. A leader election is cheap, so etcd defaults to a 1,000 ms election timeout, and its tuning guide says that timeout should be at least 10 times the round-trip time. Copying terabytes is expensive, so by default HDFS waits 10.5 minutes before it declares a DataNode dead. That is twice its 5-minute recheck interval plus 10 heartbeat intervals of 3 seconds. \\[2 \\times 5 \\text{ min} + 10 \\times 3 \\text{ s} = 10.5 \\text{ min}\\]",
        ja: "まちがった判断が何を引き起こすかで値を変えます。リーダー選出は安くすむので、etcdは選出のタイムアウトを初期設定で1,000 msにしていて、チューニングガイドは往復時間の10倍以上にするよう書いています。何TBものデータのコピーは高くつくので、HDFSは初期設定で、DataNodeを死んだと判断するまで10.5分待ちます。5分の再確認の間隔の2倍に、3秒のハートビートの間隔の10倍を足した長さです。\\[2 \\times 5 \\text{ 分} + 10 \\times 3 \\text{ 秒} = 10.5 \\text{ 分}\\]",
      },
      {
        en: "Let the timeout adapt. The Phi Accrual failure detector, which Akka and Cassandra use, tracks how widely recent heartbeat arrivals spread and reports a level of suspicion instead of a yes or a no. TCP sets its retransmission timeout the same way, from measured round trips.",
        ja: "タイムアウトを状況に合わせて変えます。AkkaやCassandraが使うPhi Accrual障害検知器は、最近のハートビートの届き方のばらつきを記録し、生きているか死んでいるかの二択ではなく、疑いの度合いを返します。TCPも、測った往復時間から再送のタイムアウトを同じように決めています。",
      },
      {
        en: "Shrink the pauses instead of waiting them out. A low-pause collector such as ZGC keeps pauses under about a millisecond in recent JDKs, and a smaller heap per process helps. Kleppmann also describes treating a collection as a short planned outage, where other nodes take the requests while one node collects.",
        ja: "待つより、一時停止を短くします。最近のJDKなら、ZGCのような停止の短いガベージコレクタで、止まる時間は1 ms程度以下になり、プロセスごとのヒープを小さくするのも効きます。クレップマンは、ガベージコレクションを予定された短い停止として扱い、1台が片づけているあいだはほかのノードがリクエストを受ける方法も紹介しています。",
      },
      {
        en: "Whatever value you pick will sometimes be wrong. The rest of the system must stay safe when a node that was declared dead is still running, which is the job of fencing tokens.",
        ja: "どんな値を選んでも、ときどきはまちがえます。だから、死んだと判断したノードが実はまだ動いていても、システム全体が安全なようにしておきます。そのためにフェンシングトークンがあります。",
      },
    ],
  },
  {
    question: {
      en: "Workers take a lock in Redis that expires after 10 seconds, so that only one worker at a time rewrites a customer's export file in object storage. A few times a month, a file ends up with parts from two workers. How can that happen with a lock, and how do you fix it?",
      ja: "ワーカーは、10秒で切れるロックをRedisで取ってから、オブジェクトストレージにある顧客のエクスポートファイルを書き直します。一度に1つのワーカーだけが書くためです。それでも月に数回、2つのワーカーが書いた部分がまざったファイルができます。ロックがあるのに、なぜそうなるのでしょう？どう直しますか？",
    },
    diagram: fencing,
    points: [
      {
        en: "The lock is a lease, and a process pause can outlast it. Worker 1 stops for more than 10 seconds in a garbage collection or a virtual machine migration, its lease runs out and worker 2 takes the lock, then worker 1 resumes and keeps writing. Kleppmann describes the same bug in HBase in chapter 8.",
        ja: "このロックはリースで、プロセスの一時停止はリースより長く続くことがあります。ワーカー1がガベージコレクションや仮想マシンの移動で10秒より長く止まるとリースが切れ、ワーカー2がロックを取ります。そこでワーカー1が動き出し、書き込みを続けます。クレップマンが第8章で、HBaseで起きた同じバグを紹介しています。",
      },
      {
        en: "Checking the lease before each write does not fix it. The pause can come between the check and the write, and a check against the time-of-day clock goes wrong when the clock jumps.",
        ja: "書き込みのたびにリースを確かめても直りません。一時停止は確認と書き込みのあいだにも起こりますし、時刻時計で確かめると、時計が飛んだときにまちがえます。",
      },
      {
        en: "Use a fencing token. The lock service hands out a number that grows with every grant, and the storage rejects any write whose token is smaller than the biggest it has seen. With ZooKeeper, the zxid or the znode version can be the token.",
        ja: "フェンシングトークンを使います。ロックのサービスは、ロックを渡すたびに大きくなる番号を渡し、ストレージは、それまでに見た最大より小さいトークンの書き込みを拒みます。ZooKeeperなら、zxidやznodeのバージョンをトークンに使えます。",
      },
      {
        en: "The storage has to check the token, and plain object storage does not. Write each version of the file to a new object key, and keep a small record of the current key in a database. Switch the record to the new key with a conditional update that succeeds only if the token is still the highest.",
        ja: "トークンを確かめるのはストレージの役目ですが、ふつうのオブジェクトストレージはそれをしません。そこで、ファイルの版ごとに新しいオブジェクトのキーへ書き、今のキーを示す小さな記録をデータベースに置きます。記録を新しいキーに切り替えるときは、トークンがまだ最大のときだけ成功する条件付きの更新を使います。",
      },
      {
        en: "Question the lock service too. A single Redis node with an asynchronous replica can lose a lock in a failover and hand it out twice. Kleppmann's 2016 post on distributed locking argues that Redlock gives no fencing tokens and depends on timing, so it does not suit locks that protect correctness.",
        ja: "ロックのサービスも疑います。非同期のレプリカを持つ1台のRedisは、フェイルオーバーでロックを失い、同じロックを2回渡すことがあります。クレップマンは2016年のブログ記事で、Redlockはフェンシングトークンを出さず、時間についての仮定に頼るので、正しさを守るためのロックには向かないと論じています。",
      },
      {
        en: "Ask what the lock is for. If it only saves duplicate work, two workers now and then is acceptable. Here it protects the file's contents, so it needs fencing, ideally from a service built on consensus such as ZooKeeper or etcd.",
        ja: "ロックが何のためにあるかを確かめます。むだな重複作業を減らすだけなら、ときどき2つのワーカーが動いてもかまいません。ここではファイルの中身を守っているので、フェンシングが必要です。トークンを出すのは、ZooKeeperやetcdのような合意にもとづくサービスが向いています。",
      },
    ],
  },
  {
    question: {
      en: "A shopping cart is stored in Cassandra, which keeps the write with the biggest timestamp. The timestamps come from the clocks of 300 app servers synced by NTP. Users report that items they removed come back and items they added disappear. Diagnose it and propose a design.",
      ja: "ショッピングカートをCassandraに保存しています。Cassandraはタイムスタンプがいちばん大きい書き込みを残し、タイムスタンプは、NTPで合わせた300台のアプリサーバーの時計から取っています。利用者から、消した商品が戻ってくる、入れた商品が消える、という報告が来ます。原因を突き止め、設計を提案してください。",
    },
    diagram: lww,
    points: [
      {
        en: "This is last write wins on clocks that disagree. If the server that takes a later write has a clock behind by more than the gap between the two writes, the later write gets the smaller timestamp and is dropped with no error. In Kleppmann's example, clocks less than 3 ms apart lose a write.",
        ja: "時計の合わない後勝ちです。あとの書き込みを受けたサーバーの時計が、2つの書き込みの間隔より大きく遅れていると、あとの書き込みの方が小さいタイムスタンプになり、エラーもなく捨てられます。クレップマンの例では、差が3 ms未満の時計でも書き込みが消えます。",
      },
      {
        en: "NTP does not bring the clocks close enough. Over the internet it gets within about 35 ms at best, with spikes near 1 second, and a server whose NTP stops working drifts by up to 17 seconds a day at 200 ppm. \\[200 \\times 10^{-6} \\times 86{,}400 \\text{ s} \\approx 17 \\text{ s}\\] A user who removes an item a second after adding it is well inside that error.",
        ja: "NTPでは、時計を十分にそろえられません。インターネット越しでは、よくて約35 msまでしか合わず、1秒近くずれることもあります。NTPが止まったサーバーは、200 ppmなら1日に最大17秒ずれます。\\[200 \\times 10^{-6} \\times 86{,}400 \\text{ 秒} \\approx 17 \\text{ 秒}\\]商品を入れた1秒後に消す利用者は、この誤差の中に十分入ります。",
      },
      {
        en: "Some of these writes are truly concurrent, such as an add from a phone and a remove from a laptop at the same moment. Last write wins keeps whichever happened to get the bigger timestamp and drops the other without a word, so the design has to merge them.",
        ja: "いくつかの書き込みは本当に同時です。たとえば、スマートフォンからの追加とノートパソコンからの削除が同じ瞬間に起きた場合です。後勝ちは、たまたまタイムスタンプが大きい方を残し、もう一方を黙って捨てるので、設計としてはマージする必要があります。",
      },
      {
        en: "Store the cart as a set that merges, not as one value. Make each add or remove its own row keyed by cart and item, or use a set CRDT such as Riak's data types. Amazon's Dynamo paper (2007) merged carts by taking their union, so removed items could come back, which is why a remove needs a record of its own.",
        ja: "カートを1つの値ではなく、マージできる集合として保存します。追加や削除を、それぞれカートと商品をキーにした1行にするか、RiakのデータタイプのようなCRDTの集合を使います。AmazonのDynamoの論文（2007年）では、食いちがうカートを和集合でマージしたので、消した商品が戻ってくることがありました。だから削除にも、それ自身の記録が要ります。",
      },
      {
        en: "Or put a cart's writes in order in one place. Route every write for a cart to a single leader, or use Cassandra's lightweight transactions, which run Paxos for a compare-and-set. Both add round trips to every change of the cart.",
        ja: "あるいは、1つのカートへの書き込みを1か所で順番に並べます。カートへの書き込みをすべて1つのリーダーに送るか、比較してから書き換えるためにPaxosを使う、Cassandraの軽量トランザクションを使います。どちらも、カートを変えるたびに往復が増えます。",
      },
      {
        en: "Monitor every node's clock offset and take a node out of service when it drifts past a limit, as Kleppmann recommends. Spanner goes further. Its TrueTime clock reports its own uncertainty, about 4 ms on average, and each commit waits that uncertainty out.",
        ja: "すべてのノードの時計のずれを監視し、上限を超えてずれたノードは外します。クレップマンもそうすすめています。Spannerはさらに進んでいて、TrueTimeの時計が自分の不確かさ（平均約4 ms）を返し、コミットのたびにその分だけ待ちます。",
      },
    ],
  },
  {
    question: {
      en: "A load balancer spreads traffic over 40 app servers and checks each one's /health endpoint every 5 seconds. One server has a full disk and fails 30% of real requests, but its health check reports healthy for hours. Why does the check miss it, and how would you detect and handle servers like this?",
      ja: "ロードバランサーが40台のアプリサーバーにトラフィックを分け、5秒ごとに各サーバーの/healthを確かめています。1台のディスクがいっぱいになり、本物のリクエストの30%に失敗していますが、ヘルスチェックは何時間も正常のままです。なぜチェックは見逃すのでしょう？こうしたサーバーをどう見つけ、どう扱いますか？",
    },
    diagram: gray,
    points: [
      {
        en: "This is a partial failure. The health endpoint takes a different path from real requests, so it keeps answering while the real path fails. Huang and others call this gray failure (HotOS 2017), where the checker and the clients see different things.",
        ja: "これは部分故障です。/healthは本物のリクエストとは別の道を通るので、本物の道が壊れていても答え続けます。Huangらは、チェックする側と利用する側で見えるものがちがうこの状態を、グレー障害と呼んでいます（HotOS 2017）。",
      },
      {
        en: "Judge servers by what their callers see. Count errors and latency per server at the load balancer or in the clients, and compare each server with the rest. Envoy's outlier detection, for example, can eject a host after 5 errors in a row, or when its success rate falls far below the other hosts'.",
        ja: "サーバーは、呼ぶ側から見た結果で判断します。サーバーごとのエラーとレイテンシを、ロードバランサーやクライアントで数え、ほかのサーバーとくらべます。たとえばEnvoyの外れ値検出は、5回続けてエラーを返したホストや、成功率がほかのホストよりずっと低いホストを外せます。",
      },
      {
        en: "Cap how many servers the detector may remove. Envoy ejects at most 10% of a cluster's hosts by default. When a shared dependency fails, every server looks bad at once, and a detector with no cap would empty the pool and turn a partial outage into a full one.",
        ja: "検出のしくみが外せるサーバーの数に上限を付けます。Envoyは初期設定で、クラスタのホストの10%までしか外しません。共有している依存先が故障すると、すべてのサーバーが同時に悪く見えるので、上限がないと全台を外してしまい、一部の障害が全体の障害になります。",
      },
      {
        en: "Bring the health check closer to the real work, with care. A check that writes a small file would have caught the full disk. A check that calls the database marks every server unhealthy whenever the database is briefly unavailable, so keep shared dependencies out of it.",
        ja: "ヘルスチェックを本物の仕事に近づけます。ただし慎重にします。小さなファイルを書くチェックなら、ディスクがいっぱいなことに気づけました。データベースを呼ぶチェックは、データベースが一瞬止まっただけで全サーバーを異常と判断するので、共有の依存先はチェックに入れません。",
      },
      {
        en: "Expect faults that one observer sees and another does not, like the network card in this lesson that sent packets but dropped every packet coming in. Require several observers to agree before acting, and alert on disk space, memory and error rates directly.",
        ja: "ある観察者には見えて、別の観察者には見えない障害があると考えます。このレッスンの、パケットを送れるのに受け取るパケットはすべて落としていたネットワークカードと同じです。手を打つ前に複数の観察者の一致を求め、ディスクの空きやメモリやエラー率も直接見張って警告を出します。",
      },
    ],
  },
];
