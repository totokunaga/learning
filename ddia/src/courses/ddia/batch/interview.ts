import type { Diagram } from "../../../components/diagram/types";
import type { Interview } from "../../types";

const join: Diagram = {
  kind: "flow",
  caption: {
    en: "A sort-merge join on the reduce side. The job reads both inputs as files in order, and the shuffle brings each user's profile and events to one reducer, with the profile first.",
    ja: "reduce側のソートマージ結合です。ジョブは2つの入力をどちらもファイルとして順に読み、シャッフルが利用者ごとにプロフィールとイベントを1つのreducerに集めます。このとき、プロフィールはイベントより先に届きます。",
  },
  nodes: [
    { id: "db", at: [0, 0], kind: "store", label: { en: "PostgreSQL", ja: "本番のPostgreSQL" }, detail: { en: "live profiles", ja: "利用者のプロフィール" } },
    { id: "snap", at: [1, 0], kind: "store", label: { en: "Profile snapshot", ja: "プロフィールの スナップショット" }, detail: { en: "from the backup", ja: "バックアップから" } },
    { id: "events", at: [1, 1], kind: "store", label: { en: "Page-view events", ja: "ページビューの イベント" }, detail: { en: "yesterday's 5 TB", ja: "昨日の5 TB" } },
    { id: "map", at: [2, 0], kind: "service", label: { en: "Mappers", ja: "mapper" }, detail: { en: "keyed by user ID", ja: "キーは利用者ID" } },
    { id: "reduce", at: [3, 0], kind: "service", label: { en: "Reducers", ja: "reducer" }, detail: { en: "profile, then events", ja: "プロフィールが先" } },
    { id: "out", at: [3, 1], kind: "store", label: { en: "Views per page", ja: "ページごとの閲覧数" }, detail: { en: "by age group", ja: "年齢層別" } },
  ],
  edges: [
    { from: "db", to: "snap", label: { en: "copy", ja: "コピー" } },
    { from: "snap", to: "map" },
    { from: "events", to: "map" },
    { from: "map", to: "reduce", label: { en: "shuffle", ja: "シャッフル" } },
    { from: "reduce", to: "out" },
  ],
};

const publish: Diagram = {
  kind: "flow",
  caption: {
    en: "The job writes the store's files itself, and the servers then switch to them in one step. Yesterday's files stay in place, so switching back to them is the rollback.",
    ja: "ジョブがストアのファイルを自分で作り、サーバーはそのファイルへ一度に切りかえます。昨日のファイルは残しておくので、そこへ切り戻せばロールバックになります。",
  },
  nodes: [
    { id: "job", at: [0, 0], kind: "service", label: { en: "Nightly batch job", ja: "毎晩のバッチジョブ" }, detail: { en: "builds store files", ja: "ストアのファイルを作る" } },
    { id: "files", at: [1, 0], kind: "store", label: { en: "Tonight's files", ja: "今夜のファイル" }, detail: { en: "sorted, split by user ID", ja: "利用者IDで並べて分ける" } },
    { id: "old", at: [1, 1], kind: "store", label: { en: "Yesterday's files", ja: "昨日のファイル" }, detail: { en: "kept for rollback", ja: "ロールバック用に残す" } },
    { id: "servers", at: [2, 0], kind: "service", label: { en: "Store servers", ja: "ストアのサーバー" }, detail: { en: "switch files in one step", ja: "一度に切りかえる" } },
    { id: "web", at: [3, 0], kind: "client", label: { en: "Website", ja: "Webサイト" }, detail: { en: "one lookup per view", ja: "表示ごとに1回参照" } },
  ],
  edges: [
    { from: "job", to: "files", label: { en: "write", ja: "書く" } },
    { from: "files", to: "servers", label: { en: "check, then copy", ja: "検証してからコピー" } },
    { from: "old", to: "servers", dashed: true, label: { en: "roll back", ja: "切り戻す" } },
    { from: "web", to: "servers", label: { en: "lookup", ja: "参照" } },
  ],
};

const salt: Diagram = {
  kind: "flow",
  caption: {
    en: "The fix for a skewed key. A random suffix spreads the hot key over several reducers, and then a second step adds up their partial results.",
    ja: "偏ったキーへの対処です。ランダムな接尾辞でホットキーを複数のreducerに分散させ、2段目でそれぞれの部分集計を合計します。",
  },
  nodes: [
    { id: "map", at: [0, 1], kind: "service", label: { en: "Mappers", ja: "mapper" }, detail: { en: "random suffix on the hot key", ja: "ホットキーにランダムな接尾辞" } },
    { id: "r1", at: [1, 0], kind: "service", label: { en: "Reducer 1", ja: "reducer 1" }, detail: { en: "hot key, part 1", ja: "ホットキーの一部" } },
    { id: "r2", at: [1, 1], kind: "service", label: { en: "Reducer 2", ja: "reducer 2" }, detail: { en: "hot key, part 2", ja: "ホットキーの一部" } },
    { id: "r3", at: [1, 2], kind: "service", label: { en: "Reducer 3", ja: "reducer 3" }, detail: { en: "hot key, part 3", ja: "ホットキーの一部" } },
    { id: "sum", at: [2, 1], kind: "service", label: { en: "Second step", ja: "2段目" }, detail: { en: "adds them up", ja: "合計する" } },
  ],
  edges: [
    { from: "map", to: "r1" },
    { from: "map", to: "r2" },
    { from: "map", to: "r3" },
    { from: "r1", to: "sum" },
    { from: "r2", to: "sum", label: { en: "partial results", ja: "部分集計" } },
    { from: "r3", to: "sum" },
  ],
};

const dataflow: Diagram = {
  kind: "flow",
  caption: {
    en: "MapReduce writes each intermediate result to HDFS with 3 replicas before the next job starts. Spark instead passes data from step to step in memory or on local disk, and it saves a checkpoint to HDFS only for results that are expensive to compute.",
    ja: "MapReduceは中間結果をレプリカ3つでHDFSに書いてから、次のジョブを始めます。一方Sparkは、段から段へメモリかローカルディスクでデータを渡し、計算コストの高い結果だけをチェックポイントとしてHDFSに保存します。",
  },
  nodes: [
    { id: "mr1", at: [0, 0], kind: "service", label: { en: "MapReduce job 1", ja: "MapReduceジョブ1" } },
    { id: "h1", at: [1, 0], kind: "store", label: { en: "HDFS", ja: "HDFS" }, detail: { en: "3 replicas", ja: "レプリカ3つ" } },
    { id: "mr2", at: [2, 0], kind: "service", label: { en: "MapReduce job 2", ja: "MapReduceジョブ2" }, detail: { en: "waits for job 1", ja: "ジョブ1の完了を待つ" } },
    { id: "h2", at: [3, 0], kind: "store", label: { en: "HDFS", ja: "HDFS" }, detail: { en: "3 replicas", ja: "レプリカ3つ" } },
    { id: "s1", at: [0, 1], kind: "service", label: { en: "Spark step 1", ja: "Sparkの1段目" } },
    { id: "s2", at: [2, 1], kind: "service", label: { en: "Spark step 2", ja: "Sparkの2段目" }, detail: { en: "starts as soon as its input is ready", ja: "入力がそろい次第動く" } },
    { id: "ck", at: [3, 1], kind: "store", label: { en: "Checkpoint", ja: "チェックポイント" }, detail: { en: "on HDFS", ja: "HDFS上" } },
  ],
  edges: [
    { from: "mr1", to: "h1", label: { en: "write", ja: "書く" } },
    { from: "h1", to: "mr2", label: { en: "read", ja: "読む" } },
    { from: "mr2", to: "h2", label: { en: "write", ja: "書く" } },
    { from: "s1", to: "s2", label: { en: "memory or local disk", ja: "メモリか ローカルディスク" } },
    { from: "s2", to: "ck", dashed: true, label: { en: "if costly", ja: "重いときだけ" } },
  ],
};

export const interview: Interview = [
  {
    question: {
      en: "Every night you count views of each page by age group. To do that, you join yesterday's 5 TB of page-view events with the profiles of 400 million users, which live in the production PostgreSQL database. A first draft has each mapper query the database for every event. What is wrong with it, and how would you design the join?",
      ja: "毎晩、年齢層ごとに各ページの閲覧数を数えます。そのために、昨日のページビューのイベント5 TBを、本番のPostgreSQLにある利用者4億人のプロフィールと結合します。最初の案では、mapperがイベント1件ごとにデータベースへ問い合わせます。この案の問題点は何ですか？また、結合をどう設計しますか？",
    },
    diagram: join,
    points: [
      {
        en: "At about 100 bytes an event, 5 TB is about 50 billion events. \\[\\frac{5 \\times 10^{12} \\text{ bytes}}{100 \\text{ bytes}} = 5 \\times 10^{10}\\] Even at 100,000 queries a second, the lookups alone take about 6 days, and all that time they load the database that serves live users. \\[\\begin{aligned} \\frac{5 \\times 10^{10}}{100{,}000 \\text{ /s}} &= 500{,}000 \\text{ s} \\\\[8pt] \\frac{500{,}000 \\text{ s}}{86{,}400 \\text{ s/day}} &\\approx 5.8 \\text{ days} \\end{aligned}\\] The profiles also change while the job runs, so a rerun can give a different answer.",
        ja: "1件を約100バイトとすると、5 TBは約500億件です。\\[\\frac{5 \\times 10^{12} \\text{ バイト}}{100 \\text{ バイト}} = 5 \\times 10^{10}\\]毎秒100,000回のペースでも、問い合わせだけで約6日かかります。そのあいだずっと、利用者に応答している本番のデータベースに負荷をかけ続けます。\\[\\begin{aligned} \\frac{5 \\times 10^{10}}{100{,}000 \\text{ /秒}} &= 500{,}000 \\text{ 秒} \\\\[8pt] \\frac{500{,}000 \\text{ 秒}}{86{,}400 \\text{ 秒/日}} &\\approx 5.8 \\text{ 日} \\end{aligned}\\]しかも、ジョブの実行中にプロフィールが変わるので、再実行すると結果が変わることがあります。",
      },
      {
        en: "First copy a snapshot of the profile table into the distributed filesystem, for example from the nightly database backup. Both inputs are then files that the job reads in order, so a rerun sees the same data.",
        ja: "まず、プロフィールのテーブルのスナップショットを分散ファイルシステムにコピーします。スナップショットは、たとえば毎晩のデータベースのバックアップから作れます。すると2つの入力はどちらも、ジョブが先頭から順に読むファイルになるので、再実行しても同じデータを読みます。",
      },
      {
        en: "Use a sort-merge join on the reduce side. The mappers for both inputs emit the user ID as the key, so the shuffle sends one user's profile and all of their events to the same reducer. With a secondary sort that puts the profile first, the reducer holds only that one profile in memory and streams the events after it. Kleppmann describes this join in chapter 10.",
        ja: "reduce側でソートマージ結合を使います。どちらの入力のmapperも利用者IDをキーとして出力するので、シャッフルによって、1人の利用者のプロフィールとその人のイベントがすべて同じreducerに集まります。さらに、同じキーの中の順序を決める二次ソートでプロフィールを先頭に置けば、reducerはプロフィールを1件だけメモリに置き、そのあとに続くイベントを順に処理できます。この結合はクレップマンが第10章で説明しています。",
      },
      {
        en: "If you can, skip the shuffle of the big input. A broadcast hash join does this by loading the small input into a hash table in every mapper. But 400 million users at about 10 bytes each is about 4 GB before the hash table's own overhead, so it may not fit. \\[4 \\times 10^{8} \\times 10 \\text{ bytes} = 4 \\text{ GB}\\] If both inputs are already partitioned by user ID into the same number of partitions, a partitioned hash join works instead, and each mapper loads only its own partition.",
        ja: "できれば、大きい入力のシャッフルは省きます。そのための方法がブロードキャストハッシュ結合で、各mapperが小さいほうの入力をハッシュテーブルに読み込みます。しかし、利用者4億人を1人約10バイトとしても、ハッシュテーブル自体のオーバーヘッドを除いて約4 GBになるので、メモリに収まらないかもしれません。\\[4 \\times 10^{8} \\times 10 \\text{ バイト} = 4 \\text{ GB}\\]一方、両方の入力がすでに利用者IDで同じ数のパーティションに分かれていれば、パーティション化ハッシュ結合を使えます。この場合、各mapperは自分のパーティションだけを読み込めば済みます。",
      },
      {
        en: "Plan for hot keys. A crawler or a bot account can produce millions of events, and all of them land on one reducer. Pig's skewed join handles this in two steps. It first samples the input to find the hot keys, then spreads each hot key's events over several reducers at random and copies that user's profile to each of them.",
        ja: "ホットキーにも備えておきます。クローラーやボットのアカウントは数百万件のイベントを生むことがあり、それがすべて1つのreducerに集まってしまいます。Pigのskewed joinは、これに2段階で対処します。まず入力の一部をサンプリングしてホットキーを見つけます。次に、ホットキーのイベントを複数のreducerにランダムに振り分け、その利用者のプロフィールを各reducerにコピーします。",
      },
    ],
  },
  {
    question: {
      en: "A nightly batch job computes 50 product recommendations for each of 300 million users. The website reads them with one lookup per page view. How do you get the job's output into the store that serves the website?",
      ja: "毎晩のバッチジョブが、利用者3億人それぞれについて、おすすめ商品を50件ずつ計算します。Webサイトはページを表示するたびに、1回の参照でその結果を読みます。ジョブの出力を、Webサイトが参照するストアにどうやって入れますか？",
    },
    diagram: publish,
    points: [
      {
        en: "Do not have the reducers write each row into the live database. Even at 20,000 a second, 300 million writes take about 4 hours, and they compete with the reads the site needs. \\[\\begin{aligned} \\frac{3 \\times 10^{8}}{20{,}000 \\text{ /s}} &= 15{,}000 \\text{ s} \\\\[8pt] \\frac{15{,}000 \\text{ s}}{3{,}600 \\text{ s/hour}} &\\approx 4.2 \\text{ hours} \\end{aligned}\\] A task that fails and is retried also leaves partial results visible, so the job's output is no longer all or nothing.",
        ja: "reducerから本番のデータベースへ1行ずつ書き込むのは避けます。3億回の書き込みは毎秒20,000回でも約4時間かかり、そのあいだサイトに必要な読み取りとリソースを奪い合います。\\[\\begin{aligned} \\frac{3 \\times 10^{8}}{20{,}000 \\text{ /秒}} &= 15{,}000 \\text{ 秒} \\\\[8pt] \\frac{15{,}000 \\text{ 秒}}{3{,}600 \\text{ 秒/時間}} &\\approx 4.2 \\text{ 時間} \\end{aligned}\\]また、タスクが失敗して再試行されると、途中までの結果が外から見えてしまいます。つまり、ジョブの出力が「すべてか無か」ではなくなります。",
      },
      {
        en: "Instead, have the job build the store's files itself, sorted by user ID and split into the same partitions as the store. The item IDs alone, 50 per user at 8 bytes each, take about 120 GB. \\[3 \\times 10^{8} \\times 50 \\times 8 \\text{ bytes} = 120 \\text{ GB}\\] Voldemort, Terrapin, ElephantDB and HBase bulk loading work this way (DDIA chapter 10).",
        ja: "代わりに、ストアのファイルをジョブ自身に作らせます。ファイルは利用者IDで並べ、ストアと同じパーティションに分けておきます。商品IDだけでも、1人50件、1件8バイトとして約120 GBになります。\\[3 \\times 10^{8} \\times 50 \\times 8 \\text{ バイト} = 120 \\text{ GB}\\]Voldemort、Terrapin、ElephantDB、HBaseのバルクロードがこの方式です（DDIA第10章）。",
      },
      {
        en: "While the servers copy the new files, they keep answering from the old ones, and then they switch to the new files in one step. Voldemort works this way. If the new output is bad, the rollback is just a switch back to yesterday's files.",
        ja: "サーバーは新しいファイルをコピーしているあいだも古いファイルで応答を続け、コピーが終わると一度に新しいファイルへ切りかえます。Voldemortはこのように動きます。新しい出力に問題があれば、昨日のファイルに切り戻すだけでロールバックできます。",
      },
      {
        en: "This keeps the human fault tolerance from the lesson. The input never changes, so after a bug you fix the code, run the job again, and publish the new files. Keep the last few versions too, so you can go back more than one night.",
        ja: "こうすれば、レッスンで見た「人のまちがいへの耐性」が保たれます。入力は変わらないので、バグが見つかってもコードを直してジョブを再実行し、新しいファイルを公開すれば済みます。直近の数世代も残しておけば、何晩か前の状態にも戻せます。",
      },
      {
        en: "Check the output before you switch. Compare its row count and value distribution with yesterday's, and do not publish if they differ by more than a set threshold. The recommendations are also up to a day old, so agree with the product team on how stale they may be.",
        ja: "切りかえる前に出力を検証します。行数や値の分布を昨日の出力と比べ、あらかじめ決めたしきい値より大きくちがっていれば公開を止めます。また、おすすめは最大で1日古いので、どこまでの古さを許すかをプロダクトチームと決めておきます。",
      },
    ],
  },
  {
    question: {
      en: "A nightly job of 2,000 tasks usually finishes in 40 minutes. But on some nights it takes 3 hours and misses the morning deadline. How do you find the cause, and how do you fix it?",
      ja: "2,000個のタスクからなる毎晩のジョブは、ふだん40分で終わります。ところが晩によっては3時間かかり、朝の締め切りに間に合いません。原因をどう突き止め、どう直しますか？",
    },
    diagram: salt,
    points: [
      {
        en: "The last task to finish sets the job's run time, so look at each task's duration, not the average. Compare the slowest task with the median task, and compare their input sizes too. Together, those two comparisons tell the two usual causes apart.",
        ja: "ジョブ全体の時間は最後に終わるタスクで決まるので、平均ではなくタスクごとの所要時間を見ます。最も遅いタスクと中央値のタスクについて、所要時間と入力サイズを比べます。この2つの比較で、よくある2つの原因を見分けられます。",
      },
      {
        en: "If the slow tasks have normal-sized input and run on different machines each night, the machines are the problem. For example, the MapReduce paper describes a disk whose reads slowed from 30 MB/s to 1 MB/s. Backup tasks fix this. Hadoop turns them on by default, but Spark needs spark.speculation set to true.",
        ja: "遅いタスクの入力サイズがふつうで、遅くなるマシンが晩ごとにちがうなら、原因はマシンです。たとえばMapReduceの論文には、読み取りが30 MB/sから1 MB/sに落ちたディスクの例があります。これにはバックアップタスクが効きます。Hadoopでは既定で有効ですが、Sparkでは spark.speculation をtrueにする必要があります。",
      },
      {
        en: "If the slow task always owns the same key and reads far more input than the median, for example 100 times more, the input is skewed. A backup copy reads the same input, and more reducers still send that key to one of them, so neither helps. Instead, add a random suffix to the hot key to split it over several reducers, then add up the partial results in a second step.",
        ja: "遅いタスクがいつも同じキーを受けもち、中央値の100倍など、ずっと多くの入力を読んでいるなら、原因は入力の偏りです。この場合、バックアップタスクは同じ入力を読むだけで、reducerを増やしてもそのキーは1つのreducerに集まるので、どちらも効きません。代わりに、ホットキーにランダムな接尾辞をつけて複数のreducerに分散させ、2段目で部分集計を合計します。",
      },
      {
        en: "On a shared cluster, also check whether tasks were stopped to make room for other work. At Google an hour-long task had about a 5% chance of being stopped for a higher-priority process, and each rerun adds to the job time. If you make the tasks shorter, each one loses less work when it is stopped.",
        ja: "共有クラスタでは、ほかの処理にリソースを回すためにタスクが止められていないかも調べます。Googleでは、1時間かかるタスクが優先度の高いプロセスのために止められる確率は約5%でした。止められたタスクはやり直しになり、そのたびにジョブ全体の時間が延びます。タスクを短くすれば、止められたときに失う作業も少なくなります。",
      },
      {
        en: "Measure this every night. Record each task's input bytes and duration, and alert when the expected finish time passes the deadline, not only when the job fails.",
        ja: "これを毎晩計測します。タスクごとの入力バイト数と所要時間を記録し、ジョブが失敗したときだけでなく、終了見込みの時刻が締め切りを過ぎたときにもアラートを出します。",
      },
    ],
  },
  {
    question: {
      en: "Your team runs a chain of 6 MapReduce jobs. Each job writes its output to HDFS with 3 replicas, and the next job reads it. You plan to move the chain to Spark. What gets faster, how does recovery from a failed machine change, and what new risks come with the move?",
      ja: "あなたのチームは、6つのMapReduceジョブをつないだパイプラインを動かしています。各ジョブは出力をレプリカ3つでHDFSに書き、次のジョブがそれを読みます。このパイプラインをSparkに移す計画です。何が速くなりますか？マシンが故障したときの回復はどう変わりますか？そして、移行によってどんな新しいリスクが生まれますか？",
    },
    diagram: dataflow,
    points: [
      {
        en: "MapReduce writes every intermediate result to HDFS, 3 times over the network and disks, and a job cannot start until the job before it has finished. A dataflow engine instead runs the 6 steps as one job. It passes data between steps in memory or on local disk, starts a step as soon as its input is ready, and sorts only where a step needs sorted input.",
        ja: "MapReduceは中間結果をすべてHDFSに書き、ネットワークとディスクを通して3回コピーします。しかも、前のジョブが終わるまで次のジョブは始まりません。一方、データフローエンジンは6つの段を1つのジョブとして動かします。段のあいだのデータはメモリかローカルディスクで受け渡し、入力がそろった段からすぐに動かします。ソートするのも、ソート済みの入力を必要とする段だけです。",
      },
      {
        en: "Recovery changes too. In MapReduce a failed task reruns from the previous job's files on HDFS. Spark instead records how each partition was computed from its inputs, so it can recompute a lost partition from them (Zaharia et al., the RDD paper, NSDI 2012). Flink, by contrast, saves checkpoints of each operator's state.",
        ja: "回復のしかたも変わります。MapReduceでは、失敗したタスクはHDFS上にある前のジョブのファイルからやり直します。これに対してSparkは、各パーティションをどの入力からどう計算したかを記録しておき、失われたパーティションをそこから再計算します（ザハリアらのRDDの論文、NSDI 2012）。Flinkはまた別の方法をとり、各オペレーターの状態をチェックポイントとして保存します。",
      },
      {
        en: "Recomputation can spread. A partition computed after a shuffle depends on every partition before it, so losing one late in the chain may rerun a large part of the job. To limit this, save intermediate results that are expensive to compute, or much smaller than their input, to HDFS as checkpoints.",
        ja: "再計算は広い範囲に及ぶことがあります。シャッフル後のパーティションはその前のすべてのパーティションに依存するので、パイプラインの終盤で1つ失うと、ジョブの大部分をやり直すことになりかねません。これを抑えるには、計算コストの高い中間結果や、入力よりずっと小さい中間結果を、チェックポイントとしてHDFSに保存しておきます。",
      },
      {
        en: "Recomputation is safe only if every step is deterministic. Iterating over a hash table, random numbers without a fixed seed, the system clock, and calls to an outside database can all make the recomputed data differ from what later steps already read, and then those later steps must rerun too. So remove these sources, or make them repeatable, such as by seeding the random generator (DDIA chapter 10).",
        ja: "再計算が安全なのは、すべての段が決定的な場合だけです。ハッシュテーブルを走査する順序、シードを固定していない乱数、システムの時計、外部のデータベースへの問い合わせがあると、再計算したデータが、後段がすでに読んだデータと食いちがうことがあります。そうなると、後段もやり直さなければなりません。そのため、こうした要因は取り除くか、乱数のシードを固定するなどして毎回同じ結果になるようにします（DDIA第10章）。",
      },
      {
        en: "Working in memory brings new failures. Spark's docs warn that groupByKey must hold all the values of one key in memory, so a hot key can crash a task with an out-of-memory error. Before you switch, run the old and new chains on the same input and compare their outputs.",
        ja: "メモリ上で処理するぶん、新しい種類の故障も起きます。Sparkのドキュメントは、groupByKeyが1つのキーの値をすべてメモリに載せる必要があると警告しています。そのため、ホットキーがあるとタスクがメモリ不足で落ちることがあります。切りかえる前に、古いパイプラインと新しいパイプラインに同じ入力を与え、出力を比べます。",
      },
    ],
  },
];
