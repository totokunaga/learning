import type { Diagram } from "../../../components/diagram/types";
import type { Interview } from "../../types";

const pause: Diagram = {
  kind: "sequence",
  caption: {
    en: "To any timeout under 2 seconds, a 2-second garbage collection pause looks like a crash, so the failure detector moves the node's work elsewhere. But the paused node then wakes up and keeps running, so the rest of the system needs fencing tokens.",
    ja: "タイムアウトが2秒より短いと、ガベージコレクションによる2秒の停止はクラッシュに見えます。そのため、障害検知器はノードの仕事をほかへ移します。しかし、止まっていたノードはそのあと動き出すので、システムのほかの部分にはフェンシングトークンが必要です。",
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
    en: "Worker 1 pauses past its 10-second lease, so worker 2 takes the lock with a bigger token. When worker 1 wakes up and writes, the storage rejects its old token.",
    ja: "ワーカー1が10秒のリースより長く止まり、そのあいだにワーカー2が、より大きいトークンでロックを取ります。そのあと動き出したワーカー1が書き込もうとしても、ストレージは古いトークンを拒みます。",
  },
  actors: [
    { en: "Worker 1", ja: "ワーカー1" },
    { en: "Lock service", ja: "ロック サービス" },
    { en: "Worker 2", ja: "ワーカー2" },
    { en: "Storage", ja: "ストレージ" },
  ],
  steps: [
    { kind: "msg", from: 0, to: 1, label: { en: "take the lock", ja: "ロックを取る" } },
    { kind: "msg", from: 1, to: 0, dashed: true, label: { en: "lease, token 33", ja: "リース、トークン33" } },
    { kind: "note", on: 0, tone: "bad", label: { en: "pauses over 10 s", ja: "10秒を超えて止まる" } },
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
    en: "The remove happens after the add, but server 2's clock is behind, so the remove gets the smaller timestamp. Last write wins then keeps the add and drops the remove without an error.",
    ja: "削除は追加のあとに起きますが、サーバー2の時計が遅れているので、削除の方が小さいタイムスタンプになります。そのため後勝ちでは、追加が残り、削除はエラーも出ずに捨てられます。",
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
    en: "On the broken server, /health never touches the full disk, so it answers OK while 30% of real requests fail. The load balancer instead finds the server by counting errors on real requests.",
    ja: "壊れたサーバーの/healthは満杯のディスクにふれないので、実際のリクエストの30%が失敗していても「正常」と答えます。そこでロードバランサーは、実際のリクエストのエラーをサーバーごとに数えて、このサーバーを見つけます。",
  },
  nodes: [
    { id: "clients", at: [0, 0], kind: "client", label: { en: "Clients", ja: "クライアント" } },
    { id: "lb", at: [1, 0], kind: "service", label: { en: "Load balancer", ja: "ロード バランサー" }, detail: { en: "counts errors per server", ja: "サーバーごとに エラーを数える" } },
    { id: "health", at: [3, 0], kind: "service", label: { en: "/health handler", ja: "/healthの処理" }, detail: { en: "skips the disk", ja: "ディスクを使わない" } },
    { id: "handler", at: [2, 1], kind: "service", label: { en: "Request handler", ja: "リクエストの処理" }, detail: { en: "fails 30%", ja: "30%が失敗" } },
    { id: "disk", at: [3, 1], kind: "store", label: { en: "Disk", ja: "ディスク" }, detail: { en: "full", ja: "満杯" } },
  ],
  edges: [
    { from: "clients", to: "lb", label: { en: "requests", ja: "リクエスト" } },
    { from: "lb", to: "health", both: true, label: { en: "OK every 5 s", ja: "5秒ごとに正常" } },
    { from: "lb", to: "handler", label: { en: "real requests", ja: "実際のリクエスト" } },
    { from: "handler", to: "disk", label: { en: "write", ja: "書き込み" } },
  ],
};

export const interview: Interview = [
  {
    question: {
      en: "A cluster of 500 nodes uses heartbeats to decide when a node is dead, and then moves its work elsewhere. Round trips between nodes have a median of 0.5 ms and a p99.9 of 40 ms, and some Java processes pause for up to 2 seconds during garbage collection. How do you choose the timeout?",
      ja: "500台のノードからなるクラスタが、ハートビートでノードが死んだかどうかを判断し、死んだノードの仕事をほかへ移します。ノード間の往復時間は中央値が0.5 ms、p99.9が40 msです。また、一部のJavaプロセスは、ガベージコレクションのあいだ最大2秒止まります。タイムアウトをどう決めますか？",
    },
    diagram: pause,
    points: [
      {
        en: "State the trade-off. A short timeout declares slow nodes dead and moves their work, which adds load and can set off more false alarms. A long timeout, on the other hand, makes users wait longer before a crashed node is replaced. Network delay has no upper bound, so no value is always right.",
        ja: "トレードオフを説明します。タイムアウトが短いと、遅いだけのノードを死んだと判断して仕事を移すので、負荷が増え、さらに誤検知を招くことがあります。一方、タイムアウトが長いと、落ちたノードの代わりが決まるまで利用者が長く待たされます。ネットワークの遅延には上限がないので、どんな場合にも正しい値というものはありません。",
      },
      {
        en: "Set the timeout from the measured distribution, not from the median. Since some processes pause for 2 seconds, any timeout under 2 seconds declares a healthy node dead whenever its garbage collector runs.",
        ja: "タイムアウトは、中央値ではなく、実測した分布から決めます。2秒止まるプロセスがある以上、2秒より短いタイムアウトでは、ガベージコレクタが動くたびに正常なノードを死んだと判断してしまいます。",
      },
      {
        en: "Weigh what a false alarm sets off. A leader election is cheap, so etcd defaults to a 1,000 ms election timeout, and its tuning guide says that timeout should be at least 10 times the round-trip time. Copying terabytes, on the other hand, is expensive, so by default HDFS waits 10.5 minutes before it declares a DataNode dead. That is twice its 5-minute recheck interval plus 10 heartbeat intervals of 3 seconds. \\[2 \\times 5 \\text{ min} + 10 \\times 3 \\text{ s} = 10.5 \\text{ min}\\]",
        ja: "誤検知が何を引き起こすかで値を変えます。リーダー選出は安くすむので、etcdは選出のタイムアウトを初期設定で1,000 msにしています。そのチューニングガイドには、このタイムアウトを往復時間の10倍以上にするよう書かれています。一方、何TBものデータのコピーは高くつくので、HDFSは初期設定で、DataNodeを死んだと判断するまで10.5分待ちます。これは、5分ごとの再確認2回分に、3秒間隔のハートビート10回分を足した長さです。\\[2 \\times 5 \\text{ 分} + 10 \\times 3 \\text{ 秒} = 10.5 \\text{ 分}\\]",
      },
      {
        en: "Let the timeout adapt. The Phi Accrual failure detector, which Akka and Cassandra use, tracks how widely recent heartbeat arrivals spread and reports a level of suspicion instead of a yes or a no. TCP sets its retransmission timeout the same way, from measured round trips.",
        ja: "タイムアウトを状況に応じて変えます。AkkaやCassandraが使うPhi Accrual障害検知器は、最近のハートビートの届き方のばらつきを記録し、「生きている」「死んでいる」の二択ではなく、疑わしさの度合いを返します。TCPも同じように、実測した往復時間から再送のタイムアウトを決めています。",
      },
      {
        en: "Shrink the pauses instead of waiting them out. A low-pause collector such as ZGC keeps pauses under about a millisecond in recent JDKs, and a smaller heap per process helps too. Kleppmann also describes treating a collection as a short planned outage, where other nodes take the requests while one node collects.",
        ja: "一時停止を待つのではなく、短くします。最近のJDKなら、ZGCのような停止の短いガベージコレクタを使えば、止まる時間は1 ms程度以下に収まります。プロセスごとのヒープを小さくするのも効果があります。また、クレップマンは、ガベージコレクションを予定された短い停止として扱い、1台がメモリを回収しているあいだはほかのノードがリクエストを受ける方法も紹介しています。",
      },
      {
        en: "Whatever value you pick will sometimes be wrong, so the rest of the system must stay safe when a node that was declared dead is still running. That is the job of fencing tokens.",
        ja: "どんな値を選んでも、ときには判断をまちがえます。そのため、死んだと判断したノードが実はまだ動いていても、システムのほかの部分が安全でいられるようにしておきます。それを担うのがフェンシングトークンです。",
      },
    ],
  },
  {
    question: {
      en: "Workers take a lock in Redis that expires after 10 seconds, so that only one worker at a time rewrites a customer's export file in object storage. Yet a few times a month, a file ends up with parts from two workers. How can that happen with a lock, and how do you fix it?",
      ja: "ワーカーは、10秒で切れるロックをRedisで取ってから、オブジェクトストレージにある顧客のエクスポートファイルを書き直します。一度に1つのワーカーだけが書くためです。それでも月に数回、2つのワーカーが書いた部分がまざったファイルができます。ロックがあるのに、なぜそうなるのでしょうか？また、どう直しますか？",
    },
    diagram: fencing,
    points: [
      {
        en: "The lock is a lease, and a process pause can outlast it. Suppose worker 1 stops for more than 10 seconds in a garbage collection or a virtual machine migration. Its lease runs out and worker 2 takes the lock, then worker 1 resumes and keeps writing. Kleppmann describes the same bug in HBase in chapter 8.",
        ja: "このロックは実際にはリースで、プロセスの一時停止はリースより長く続くことがあります。たとえば、ワーカー1がガベージコレクションや仮想マシンの移動で10秒を超えて止まると、そのあいだにリースが切れ、ワーカー2がロックを取ります。そのあとワーカー1が動き出し、書き込みを続けます。クレップマンも第8章で、HBaseで起きた同じバグを紹介しています。",
      },
      {
        en: "Checking the lease before each write does not fix it. The pause can come between the check and the write, and a check against the time-of-day clock goes wrong when the clock jumps.",
        ja: "書き込みのたびにリースを確かめても解決しません。一時停止は確認と書き込みのあいだにも起こりうるからです。また、時刻時計で期限を確かめると、時計が飛んだときに判断を誤ります。",
      },
      {
        en: "Use a fencing token. The lock service hands out a number that grows with every grant, and the storage rejects any write whose token is smaller than the biggest it has seen. With ZooKeeper, the zxid or the znode version can be the token.",
        ja: "フェンシングトークンを使います。ロックサービスはロックを渡すたびに、前より大きい番号を一緒に渡します。そしてストレージは、それまでに見た最大の番号より小さいトークンの書き込みを拒みます。ZooKeeperなら、zxidやznodeのバージョンをトークンとして使えます。",
      },
      {
        en: "The storage has to check the token, but plain object storage does not. So write each version of the file to a new object key, and keep a small record of the current key in a database. Switch the record to the new key with a conditional update that succeeds only if the token is still the highest.",
        ja: "トークンを確かめるのはストレージの役目ですが、ふつうのオブジェクトストレージはそれをしません。そこで、ファイルの版ごとに新しいオブジェクトのキーへ書き、現在のキーを示す小さな記録をデータベースに置きます。記録を新しいキーに切り替えるときは、トークンがまだ最大のときだけ成功する条件付きの更新を使います。",
      },
      {
        en: "Question the lock service too. A single Redis node with an asynchronous replica can lose a lock in a failover and hand it out twice. Kleppmann's 2016 post on distributed locking argues that Redlock gives no fencing tokens and depends on timing, so it does not suit locks that protect correctness.",
        ja: "ロックサービス自体も疑います。非同期のレプリカを持つ単一のRedisノードは、フェイルオーバーのときにロックを失い、同じロックを2回渡すことがあります。また、クレップマンは分散ロックについての2016年のブログ記事で、Redlockはフェンシングトークンを出さず、時間についての仮定に頼るので、正しさを守るためのロックには向かないと論じています。",
      },
      {
        en: "Ask what the lock is for. If it only saves duplicate work, having two workers now and then is acceptable. But here it protects the file's contents, so it needs fencing, ideally from a service built on consensus such as ZooKeeper or etcd.",
        ja: "ロックが何のためにあるかを確かめます。むだな重複作業を減らすだけなら、ときどき2つのワーカーが動いてもかまいません。しかし、ここではロックがファイルの中身を守っているので、フェンシングが必要です。トークンを発行するのは、できればZooKeeperやetcdのような、合意にもとづくサービスにします。",
      },
    ],
  },
  {
    question: {
      en: "A shopping cart is stored in Cassandra, which keeps the write with the biggest timestamp. The timestamps come from the clocks of 300 app servers synced by NTP. Users report that items they removed come back and items they added disappear. Diagnose it and propose a design.",
      ja: "ショッピングカートをCassandraに保存しています。Cassandraはタイムスタンプがいちばん大きい書き込みを残します。そのタイムスタンプは、NTPで時刻を合わせた300台のアプリサーバーの時計から取っています。利用者からは、消した商品が戻ってくる、入れた商品が消える、という報告が届いています。原因を診断し、設計を提案してください。",
    },
    diagram: lww,
    points: [
      {
        en: "This is last write wins on clocks that disagree. If the server that takes a later write has a clock behind by more than the gap between the two writes, the later write gets the smaller timestamp and is dropped with no error. In Kleppmann's example, clocks less than 3 ms apart are enough to lose a write.",
        ja: "原因は、時計のずれたサーバーどうしで後勝ちを使っていることです。あとの書き込みを受けたサーバーの時計が、2つの書き込みの間隔より大きく遅れていると、あとの書き込みの方が小さいタイムスタンプになり、エラーも出ずに捨てられます。クレップマンの例では、時計の差が3 ms未満でも書き込みが失われます。",
      },
      {
        en: "NTP does not bring the clocks close enough. Over the internet it gets within about 35 ms at best, with spikes near 1 second. And a server whose NTP stops working drifts by up to 17 seconds a day at 200 ppm. \\[200 \\times 10^{-6} \\times 86{,}400 \\text{ s} \\approx 17 \\text{ s}\\] So a user who removes an item a second after adding it is well inside that error.",
        ja: "NTPでは、時計を十分にそろえられません。インターネット越しでは、よくて約35 msまでしか合わず、1秒近くずれることもあります。さらに、NTPが止まったサーバーの時計は、200 ppmなら1日に最大17秒ずれます。\\[200 \\times 10^{-6} \\times 86{,}400 \\text{ 秒} \\approx 17 \\text{ 秒}\\]そのため、商品を入れて1秒後に消す利用者の操作は、この誤差の範囲に十分収まってしまいます。",
      },
      {
        en: "Some of these writes are truly concurrent, such as an add from a phone and a remove from a laptop at the same moment. Last write wins keeps whichever happened to get the bigger timestamp and drops the other with no error, so the design has to merge them.",
        ja: "中には本当に同時の書き込みもあります。たとえば、スマートフォンからの追加とノートパソコンからの削除が、同じ瞬間に起きた場合です。後勝ちは、たまたまタイムスタンプが大きかった方を残し、もう一方を黙って捨ててしまいます。そのため、設計では両方をマージしなければなりません。",
      },
      {
        en: "Store the cart as a set that merges, not as one value. Make each add or remove its own row keyed by cart and item, or use a set CRDT such as Riak's data types. Amazon's Dynamo paper (2007) merged carts by taking their union, so removed items could come back. That is why a remove needs a record of its own.",
        ja: "カートを1つの値ではなく、マージできる集合として保存します。追加や削除を1件ずつ、カートと商品をキーにした行として書くか、RiakのデータタイプのようなCRDTの集合を使います。AmazonのDynamoの論文（2007年）では、食いちがうカートを和集合でマージしていたので、消した商品が戻ってくることがありました。だからこそ、削除にもそれ専用の記録が要ります。",
      },
      {
        en: "Or put a cart's writes in order in one place. Route every write for a cart to a single leader, or use Cassandra's lightweight transactions, which run Paxos for a compare-and-set. But both add round trips to every change of the cart.",
        ja: "あるいは、1つのカートへの書き込みを1か所で順番に処理します。そのカートへの書き込みをすべて1つのリーダーに送るか、比較してから書き換えるためにPaxosを使う、Cassandraの軽量トランザクションを使います。ただし、どちらもカートを変えるたびに往復が増えます。",
      },
      {
        en: "Monitor every node's clock offset and take a node out of service when it drifts past a limit, as Kleppmann recommends. Spanner goes further. Its TrueTime clock reports its own uncertainty, about 4 ms on average, and each commit waits that uncertainty out.",
        ja: "クレップマンがすすめるとおり、すべてのノードの時計のずれを監視し、上限を超えてずれたノードはサービスから外します。Spannerはさらに一歩進んでいます。TrueTimeの時計が自分の不確かさ（平均約4 ms）を返し、コミットのたびにその不確かさの分だけ待ちます。",
      },
    ],
  },
  {
    question: {
      en: "A load balancer spreads traffic over 40 app servers and checks each one's /health endpoint every 5 seconds. One server has a full disk and fails 30% of real requests, but its health check reports healthy for hours. Why does the check miss it, and how would you detect and handle servers like this?",
      ja: "ロードバランサーが40台のアプリサーバーにトラフィックを振り分け、5秒ごとに各サーバーの/healthを確認しています。あるサーバーはディスクが満杯になり、実際のリクエストの30%が失敗しています。しかし、ヘルスチェックは何時間も「正常」を返し続けています。なぜチェックは見逃すのでしょうか？こうしたサーバーをどう見つけ、どう扱いますか？",
    },
    diagram: gray,
    points: [
      {
        en: "This is a partial failure. The health endpoint takes a different path from real requests, so it keeps answering while the real path fails. Huang and others call this gray failure (HotOS 2017), where the checker and the clients see different things.",
        ja: "これは部分故障です。/healthは実際のリクエストとは別の経路を通るので、実際の経路が壊れていても応答し続けます。Huangらは、このようにチェックする側と利用する側とで見えるものがちがう状態を、グレー障害と呼んでいます（HotOS 2017）。",
      },
      {
        en: "Judge servers by what their callers see. Count errors and latency per server at the load balancer or in the clients, and compare each server with the rest. Envoy's outlier detection, for example, can eject a host after 5 errors in a row, or when its success rate falls far below the other hosts'.",
        ja: "サーバーの状態は、呼び出す側から見た結果で判断します。サーバーごとのエラーとレイテンシをロードバランサーやクライアントで数え、各サーバーをほかのサーバーとくらべます。たとえばEnvoyの外れ値検出は、5回続けてエラーを返したホストや、成功率がほかのホストよりずっと低いホストを外せます。",
      },
      {
        en: "Cap how many servers the detector may remove. Envoy ejects at most 10% of a cluster's hosts by default. When a shared dependency fails, every server looks bad at once, so a detector with no cap would empty the pool and turn a partial outage into a full one.",
        ja: "検出のしくみが外せるサーバーの数に上限を設けます。Envoyも初期設定では、クラスタのホストの10%までしか外しません。共有している依存先が故障すると、すべてのサーバーが同時に異常に見えます。そのため上限がないと全台を外してしまい、一部の障害が全体の障害に広がります。",
      },
      {
        en: "Bring the health check closer to the real work, with care. A check that writes a small file would have caught the full disk. But a check that calls the database marks every server unhealthy whenever the database is briefly unavailable, so keep shared dependencies out of it.",
        ja: "ヘルスチェックを、慎重に実際の処理へ近づけます。小さなファイルを書き込むチェックなら、ディスクが満杯なことに気づけたはずです。しかし、データベースを呼び出すチェックは、データベースが一瞬止まっただけで全サーバーを異常と判断してしまいます。そのため、共有の依存先はチェックに含めません。",
      },
      {
        en: "Expect faults that one observer sees and another does not, like the network card in this lesson that sent packets but dropped every packet coming in. So require several observers to agree before acting, and alert on disk space, memory and error rates directly.",
        ja: "ある観察者には見えて、別の観察者には見えない障害もあると考えておきます。このレッスンに出てきた、パケットを送れるのに受け取るパケットはすべて落としていたネットワークカードがその例です。そのため、手を打つ前に複数の観察者の判断が一致することを求め、ディスクの空き、メモリ、エラー率も直接監視して警告を出します。",
      },
    ],
  },
];
