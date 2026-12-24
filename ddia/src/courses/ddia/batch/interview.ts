import type { Diagram } from "../../../components/diagram/types";
import type { Interview } from "../../types";

const join: Diagram = {
  kind: "flow",
  caption: {
    en: "The reduce-side sort-merge join. Both inputs are files the job reads in order, and the shuffle brings each user's profile and events to one reducer, profile first.",
    ja: "reduce側のソートマージ結合です。2つの入力はどちらもジョブが順に読むファイルで、シャッフルが1人の利用者のプロフィールとイベントを1つのreducerに集めます。プロフィールが先に届きます。",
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
    en: "The job writes the store's files itself, and the servers switch to them at once. Yesterday's files stay, so switching back to them is the rollback.",
    ja: "ジョブがストアのファイルを自分で作り、サーバーはそれに一度に切りかえます。昨日のファイルは残しておくので、そこへ戻すことがロールバックになります。",
  },
  nodes: [
    { id: "job", at: [0, 0], kind: "service", label: { en: "Nightly batch job", ja: "毎晩のバッチジョブ" }, detail: { en: "builds store files", ja: "ストアのファイルを作る" } },
    { id: "files", at: [1, 0], kind: "store", label: { en: "Tonight's files", ja: "今夜のファイル" }, detail: { en: "sorted, split by user ID", ja: "利用者IDで並べて分ける" } },
    { id: "old", at: [1, 1], kind: "store", label: { en: "Yesterday's files", ja: "昨日のファイル" }, detail: { en: "kept for rollback", ja: "ロールバック用に残す" } },
    { id: "servers", at: [2, 0], kind: "service", label: { en: "Store servers", ja: "ストアのサーバー" }, detail: { en: "switch files at once", ja: "一度に切りかえる" } },
    { id: "web", at: [3, 0], kind: "client", label: { en: "Website", ja: "Webサイト" }, detail: { en: "one lookup per view", ja: "表示ごとに1回参照" } },
  ],
  edges: [
    { from: "job", to: "files", label: { en: "write", ja: "書く" } },
    { from: "files", to: "servers", label: { en: "check, then copy", ja: "確かめてからコピー" } },
    { from: "old", to: "servers", dashed: true, label: { en: "roll back", ja: "戻す" } },
    { from: "web", to: "servers", label: { en: "lookup", ja: "参照" } },
  ],
};

const salt: Diagram = {
  kind: "flow",
  caption: {
    en: "The fix for a skewed key. A random suffix spreads the hot key over several reducers, and a second step adds up their partial results.",
    ja: "偏ったキーの直し方です。ランダムな接尾辞でホットキーを複数のreducerに分け、2段目でそれぞれの部分的な結果を足し合わせます。",
  },
  nodes: [
    { id: "map", at: [0, 1], kind: "service", label: { en: "Mappers", ja: "mapper" }, detail: { en: "random suffix on the hot key", ja: "ホットキーにランダムな接尾辞" } },
    { id: "r1", at: [1, 0], kind: "service", label: { en: "Reducer 1", ja: "reducer 1" }, detail: { en: "hot key, part 1", ja: "ホットキーの一部" } },
    { id: "r2", at: [1, 1], kind: "service", label: { en: "Reducer 2", ja: "reducer 2" }, detail: { en: "hot key, part 2", ja: "ホットキーの一部" } },
    { id: "r3", at: [1, 2], kind: "service", label: { en: "Reducer 3", ja: "reducer 3" }, detail: { en: "hot key, part 3", ja: "ホットキーの一部" } },
    { id: "sum", at: [2, 1], kind: "service", label: { en: "Second step", ja: "2段目" }, detail: { en: "adds them up", ja: "足し合わせる" } },
  ],
  edges: [
    { from: "map", to: "r1" },
    { from: "map", to: "r2" },
    { from: "map", to: "r3" },
    { from: "r1", to: "sum" },
    { from: "r2", to: "sum", label: { en: "partial results", ja: "部分的な結果" } },
    { from: "r3", to: "sum" },
  ],
};

const dataflow: Diagram = {
  kind: "flow",
  caption: {
    en: "MapReduce writes each intermediate result to HDFS with 3 replicas before the next job starts. Spark passes data from step to step in memory or on local disk, and saves a checkpoint to HDFS for results that are expensive to compute.",
    ja: "MapReduceは途中の結果をレプリカ3つでHDFSに書いてから、次のジョブを始めます。Sparkは段から段へメモリや手元のディスクでデータを渡し、計算が重い結果はチェックポイントとしてHDFSに保存します。",
  },
  nodes: [
    { id: "mr1", at: [0, 0], kind: "service", label: { en: "MapReduce job 1", ja: "MapReduceジョブ1" } },
    { id: "h1", at: [1, 0], kind: "store", label: { en: "HDFS", ja: "HDFS" }, detail: { en: "3 replicas", ja: "レプリカ3つ" } },
    { id: "mr2", at: [2, 0], kind: "service", label: { en: "MapReduce job 2", ja: "MapReduceジョブ2" }, detail: { en: "waits for job 1", ja: "ジョブ1の終わりを待つ" } },
    { id: "h2", at: [3, 0], kind: "store", label: { en: "HDFS", ja: "HDFS" }, detail: { en: "3 replicas", ja: "レプリカ3つ" } },
    { id: "s1", at: [0, 1], kind: "service", label: { en: "Spark step 1", ja: "Sparkの1段目" } },
    { id: "s2", at: [2, 1], kind: "service", label: { en: "Spark step 2", ja: "Sparkの2段目" }, detail: { en: "starts as soon as its input is ready", ja: "入力がそろい次第動く" } },
    { id: "ck", at: [3, 1], kind: "store", label: { en: "Checkpoint", ja: "チェックポイント" }, detail: { en: "on HDFS", ja: "HDFS上" } },
  ],
  edges: [
    { from: "mr1", to: "h1", label: { en: "write", ja: "書く" } },
    { from: "h1", to: "mr2", label: { en: "read", ja: "読む" } },
    { from: "mr2", to: "h2", label: { en: "write", ja: "書く" } },
    { from: "s1", to: "s2", label: { en: "memory or local disk", ja: "メモリか手元のディスク" } },
    { from: "s2", to: "ck", dashed: true, label: { en: "if costly", ja: "重いときだけ" } },
  ],
};

export const interview: Interview = [
  {
    question: {
      en: "Every night you must join yesterday's 5 TB of page-view events with the profiles of 400 million users, which live in the production PostgreSQL database, to count views of each page by age group. A first draft has each mapper query the database for every event. What is wrong with it, and how would you design the join?",
      ja: "毎晩、昨日のページビューのイベント5 TBと、本番のPostgreSQLにある利用者4億人のプロフィールを結合して、年齢層ごとに各ページの閲覧数を数えます。最初の案では、mapperがイベント1件ごとにデータベースへ問い合わせます。この案の何がまずいですか？結合をどう設計しますか？",
    },
    diagram: join,
    points: [
      {
        en: "At about 100 bytes an event, 5 TB is about 50 billion events. \\[\\frac{5 \\times 10^{12} \\text{ bytes}}{100 \\text{ bytes}} = 5 \\times 10^{10}\\] Even at 100,000 queries a second, the lookups alone take about 6 days, and they load the database that serves live users. \\[\\begin{aligned} \\frac{5 \\times 10^{10}}{100{,}000 \\text{ /s}} &= 500{,}000 \\text{ s} \\\\[8pt] \\frac{500{,}000 \\text{ s}}{86{,}400 \\text{ s/day}} &\\approx 5.8 \\text{ days} \\end{aligned}\\] The profiles also change while the job runs, so a rerun can give a different answer.",
        ja: "1件が約100バイトなら、5 TBは約500億件です。\\[\\frac{5 \\times 10^{12} \\text{ バイト}}{100 \\text{ バイト}} = 5 \\times 10^{10}\\]毎秒100,000回問い合わせても、問い合わせだけで約6日かかり、利用者に応答している本番のデータベースにも負荷をかけます。\\[\\begin{aligned} \\frac{5 \\times 10^{10}}{100{,}000 \\text{ /秒}} &= 500{,}000 \\text{ 秒} \\\\[8pt] \\frac{500{,}000 \\text{ 秒}}{86{,}400 \\text{ 秒/日}} &\\approx 5.8 \\text{ 日} \\end{aligned}\\]しかもジョブの途中でプロフィールが変わるので、もう一度動かすと答えが変わることがあります。",
      },
      {
        en: "Copy a snapshot of the profile table into the distributed filesystem first, for example from the nightly database backup. Then both inputs are files that the job reads in order, and a rerun sees the same data.",
        ja: "まず、プロフィールの表のスナップショットを分散ファイルシステムにコピーします。たとえば毎晩のデータベースのバックアップから作ります。すると2つの入力はどちらも、ジョブが先頭から順に読むファイルになり、もう一度動かしても同じデータを読みます。",
      },
      {
        en: "Use a sort-merge join on the reduce side. The mappers for both inputs emit the user ID as the key, so the shuffle sends one user's profile and all of their events to the same reducer. A secondary sort puts the profile first, so the reducer holds one profile in memory and streams the events after it. Kleppmann describes this join in chapter 10.",
        ja: "reduce側でソートマージ結合を使います。どちらの入力のmapperも利用者IDをキーにして出力するので、シャッフルは、ある利用者のプロフィールとその人のイベントすべてを同じreducerに送ります。同じキーの中の順番を決める二次ソートでプロフィールを先頭にすれば、reducerはプロフィールを1件だけメモリに持ち、続くイベントを順に流して処理できます。クレップマンは第10章でこの結合を説明しています。",
      },
      {
        en: "Skip the shuffle of the big input if you can. A broadcast hash join loads the small input into a hash table in every mapper. But 400 million users at about 10 bytes each is about 4 GB before the hash table's own overhead, so it may not fit. \\[4 \\times 10^{8} \\times 10 \\text{ bytes} = 4 \\text{ GB}\\] If both inputs are already partitioned by user ID into the same number of partitions, a partitioned hash join lets each mapper load only its own partition.",
        ja: "できるなら、大きい入力のシャッフルを省きます。ブロードキャストハッシュ結合では、どのmapperも小さい入力をハッシュ表に読み込みます。ただ、利用者4億人が1人約10バイトでも、ハッシュ表そのものが使う分を入れずに約4 GBあるので、メモリに入らないかもしれません。\\[4 \\times 10^{8} \\times 10 \\text{ バイト} = 4 \\text{ GB}\\]両方の入力がすでに利用者IDで同じ数のパーティションに分かれていれば、パーティション化ハッシュ結合が使えます。各mapperは自分のパーティションだけを読み込めば済みます。",
      },
      {
        en: "Plan for hot keys. A crawler or a bot account can have millions of events, and all of them land on one reducer. Pig's skewed join first samples the input to find the hot keys. It then spreads each hot key's events over several reducers at random and copies that user's profile to each of them.",
        ja: "ホットキーにも備えます。クローラーやボットのアカウントは数百万件のイベントを持つことがあり、それがすべて1つのreducerに集まります。Pigのskewed joinは、まず入力の一部をサンプリングしてホットキーを見つけます。そして、ホットキーのイベントを複数のreducerにランダムに分け、その利用者のプロフィールを、それぞれのreducerにコピーします。",
      },
    ],
  },
  {
    question: {
      en: "A nightly batch job computes 50 product recommendations for each of 300 million users. The website reads them with one lookup per page view. How do you get the job's output into the store that serves the website?",
      ja: "毎晩のバッチジョブが、利用者3億人それぞれに50件のおすすめ商品を計算します。Webサイトは、ページを表示するたびに1回の参照でそれを読みます。ジョブの出力を、Webサイトに応答するストアにどうやって入れますか？",
    },
    diagram: publish,
    points: [
      {
        en: "Do not have the reducers write each row into the live database. 300 million writes at 20,000 a second take about 4 hours and compete with the reads the site needs. \\[\\begin{aligned} \\frac{3 \\times 10^{8}}{20{,}000 \\text{ /s}} &= 15{,}000 \\text{ s} \\\\[8pt] \\frac{15{,}000 \\text{ s}}{3{,}600 \\text{ s/hour}} &\\approx 4.2 \\text{ hours} \\end{aligned}\\] A task that fails and is retried also leaves partial results visible, so the job's output is no longer all or nothing.",
        ja: "reducerから本番のデータベースへ1行ずつ書き込むのはやめます。3億回の書き込みは、毎秒20,000回でも約4時間かかり、サイトに必要な読み取りと取り合いになります。\\[\\begin{aligned} \\frac{3 \\times 10^{8}}{20{,}000 \\text{ /秒}} &= 15{,}000 \\text{ 秒} \\\\[8pt] \\frac{15{,}000 \\text{ 秒}}{3{,}600 \\text{ 秒/時間}} &\\approx 4.2 \\text{ 時間} \\end{aligned}\\]また、失敗してやり直したタスクの途中までの結果が外から見えてしまうので、ジョブの出力が「全部か無か」ではなくなります。",
      },
      {
        en: "Have the job build the store's files itself, sorted by user ID and split into the same partitions as the store. The item IDs alone, 50 per user at 8 bytes each, take about 120 GB. \\[3 \\times 10^{8} \\times 50 \\times 8 \\text{ bytes} = 120 \\text{ GB}\\] Voldemort, Terrapin, ElephantDB and HBase bulk loading work this way (DDIA chapter 10).",
        ja: "ジョブ自身に、ストアのファイルを作らせます。利用者IDで並べ、ストアと同じパーティションに分けます。商品IDだけでも、1人50件を1件8バイトとして約120 GBです。\\[3 \\times 10^{8} \\times 50 \\times 8 \\text{ バイト} = 120 \\text{ GB}\\]Voldemort、Terrapin、ElephantDB、HBaseの一括ロードがこの方式です（DDIA第10章）。",
      },
      {
        en: "The servers keep answering from the old files while they copy the new ones, then switch to the new files at once. Voldemort does this. If the new output is bad, switching back to yesterday's files is the rollback.",
        ja: "サーバーは、新しいファイルをコピーしているあいだも古いファイルで応答を続け、コピーが終わったら一度に新しいファイルへ切りかえます。Voldemortはこうしています。新しい出力がおかしければ、昨日のファイルに戻すことがそのままロールバックになります。",
      },
      {
        en: "This keeps the human fault tolerance from the lesson. The input never changes, so after a bug you fix the code, run the job again, and publish the new files. Keep the last few versions so you can go back more than one night.",
        ja: "こうすれば、レッスンで出てきた人のまちがいへの耐性が保てます。入力は変わらないので、バグがあればコードを直し、ジョブをもう一度動かし、新しいファイルを出せば済みます。何晩か前まで戻せるように、直近のいくつかの版を残しておきます。",
      },
      {
        en: "Check the output before you switch. Compare its row count and the distribution of its values with yesterday's, and refuse to publish if they differ by more than a set threshold. Also agree on how stale the recommendations may be, because they are up to a day old.",
        ja: "切りかえる前に出力を確かめます。行数や値の分布を昨日の出力と比べ、決めた幅より大きくちがえば公開しません。また、このおすすめは最大で1日古いので、どこまで古くてよいかを製品の側と決めておきます。",
      },
    ],
  },
  {
    question: {
      en: "A nightly job of 2,000 tasks usually finishes in 40 minutes. On some nights it takes 3 hours and misses the morning deadline. How do you find the cause, and how do you fix it?",
      ja: "2,000個のタスクからなる毎晩のジョブは、ふだん40分で終わります。ところが、ある晩には3時間かかり、朝の締め切りに間に合いません。原因をどう見つけ、どう直しますか？",
    },
    diagram: salt,
    points: [
      {
        en: "The last task sets the job time, so look at the task durations, not the average. Compare the slowest task with the median task, and compare their input sizes too. Those two numbers separate the two usual causes.",
        ja: "ジョブ時間を決めるのは最後のタスクなので、平均ではなくタスクごとの所要時間を見ます。最も遅いタスクと中央値のタスクを比べ、それぞれの入力の大きさも比べます。この2つで、よくある2つの原因を見分けられます。",
      },
      {
        en: "If the slow tasks have normal-sized input and run on different machines each night, the machines are the problem. The MapReduce paper gives the example of a disk whose reads slowed from 30 MB/s to 1 MB/s. Backup tasks fix this. Hadoop turns them on by default, and Spark needs spark.speculation set to true.",
        ja: "遅いタスクの入力がふつうの大きさで、晩ごとにちがうマシンで遅くなるなら、原因はマシンです。MapReduceの論文には、読み取りが30 MB/sから1 MB/sに落ちたディスクの例があります。これにはバックアップタスクが効きます。Hadoopでは最初から有効で、Sparkでは spark.speculation をtrueにします。",
      },
      {
        en: "If the slow task always owns the same key and reads far more input than the median, for example 100 times more, the input is skewed. A backup copy reads the same input, and more reducers still send that key to one of them, so neither helps. Add a random suffix to the hot key to split it over several reducers, then add up the partial results in a second step.",
        ja: "遅いタスクがいつも同じキーを受けもち、中央値よりずっと多い入力、たとえば100倍を読んでいるなら、原因は入力の偏りです。バックアップタスクは同じ入力を読むだけで、reducerを増やしてもそのキーは1つのreducerに行くので、どちらも効きません。ホットキーにランダムな接尾辞をつけて複数のreducerに分け、2段目で部分的な結果を足し合わせます。",
      },
      {
        en: "On a shared cluster, check whether tasks were stopped to make room for other work. At Google an hour-long task had about a 5% chance of being stopped for a higher-priority process, and each rerun adds to the job time. Shorter tasks lose less work when they are stopped.",
        ja: "共有のクラスタなら、ほかの仕事に場所をゆずるためにタスクが止められていないかも調べます。Googleでは、1時間かかるタスクが、優先度の高いプロセスのために止められる確率が約5%でした。やり直すたびにジョブ時間は延びます。タスクを短くすれば、止められたときに失う仕事が減ります。",
      },
      {
        en: "Measure it every night. Record each task's input bytes and duration, and alert when the expected finish time passes the deadline, not only when the job fails.",
        ja: "毎晩測ります。タスクごとの入力のバイト数と所要時間を記録し、ジョブが失敗したときだけでなく、終わる見込みの時刻が締め切りを過ぎたときにも知らせるアラートを置きます。",
      },
    ],
  },
  {
    question: {
      en: "Your team runs a chain of 6 MapReduce jobs. Each job writes its output to HDFS with 3 replicas, and the next job reads it. You plan to move the chain to Spark. What gets faster, how does recovery from a failed machine change, and what new risks come with the move?",
      ja: "あなたのチームは、6つのMapReduceジョブをつないで動かしています。それぞれのジョブは出力をレプリカ3つでHDFSに書き、次のジョブがそれを読みます。このつながりをSparkに移す計画です。何が速くなりますか？マシンが壊れたときの回復はどう変わりますか？移すことで、どんな新しいリスクが生まれますか？",
    },
    diagram: dataflow,
    points: [
      {
        en: "MapReduce writes every intermediate result to HDFS, 3 times over the network and disks, and a job cannot start until the job before it has finished. A dataflow engine runs the 6 steps as one job, passes data between steps in memory or on local disk, and starts a step as soon as its input is ready. It also sorts only where a step needs sorted input.",
        ja: "MapReduceは途中の結果をすべてHDFSに書き、ネットワークとディスクを通して3回コピーします。前のジョブが終わるまで、次のジョブは始まりません。データフローエンジンは6つの段を1つのジョブとして動かし、段と段のあいだのデータをメモリや手元のディスクで受けわたし、入力がそろった段からすぐ動かします。並べ替えも、並んだ入力が必要な段でしか行いません。",
      },
      {
        en: "Recovery changes. In MapReduce a failed task reruns from the previous job's files on HDFS. Spark records how each partition was computed from its inputs and recomputes a lost partition from them (Zaharia et al., the RDD paper, NSDI 2012). Flink instead saves checkpoints of each operator's state.",
        ja: "回復のしかたが変わります。MapReduceでは、失敗したタスクはHDFS上にある前のジョブのファイルからやり直します。Sparkは、各パーティションをどの入力からどう計算したかを記録しておき、失ったパーティションをそこから計算し直します（ザハリアらのRDDの論文、NSDI 2012）。Flinkは代わりに、各段の処理の状態をチェックポイントとして保存します。",
      },
      {
        en: "Recomputation can spread. A partition computed after a shuffle depends on every partition before it, so losing one late in the chain may rerun a large part of the job. Save intermediate results that are expensive to compute, or much smaller than their input, to HDFS as checkpoints.",
        ja: "計算し直しは広がることがあります。シャッフルのあとのパーティションは、その前のすべてのパーティションに依存するので、つながりの後ろのほうで1つ失うと、ジョブの大部分をやり直すことがあります。計算が重い途中結果や、入力よりずっと小さい途中結果は、チェックポイントとしてHDFSに保存します。",
      },
      {
        en: "Recomputation is only safe if every step is deterministic. Iterating over a hash table, random numbers without a fixed seed, the system clock, and calls to an outside database can all make the recomputed data differ from what later steps already read. Then those later steps must rerun too. Remove these sources, or fix them, such as by seeding the random generator (DDIA chapter 10).",
        ja: "計算し直しが安全なのは、すべての段が決定的なときだけです。ハッシュ表を順にたどる処理、シードを決めていない乱数、システムの時計、外のデータベースへの問い合わせがあると、計算し直した結果が、後ろの段がすでに読んだデータと食いちがうことがあります。そうなると後ろの段もやり直しです。こうした原因はなくすか、乱数のシードを固定するなどして、毎回同じ結果になるようにします（DDIA第10章）。",
      },
      {
        en: "Memory brings new failures. Spark's docs warn that groupByKey must hold all the values of one key in memory, so a hot key can crash a task with an out-of-memory error. Before you switch, run the old and new chains on the same input and compare their outputs.",
        ja: "メモリを使うぶん、新しい故障も出てきます。Sparkのドキュメントは、groupByKeyが1つのキーの値をすべてメモリに持つ必要があると注意しています。そのため、ホットキーがあるとタスクがメモリ不足で落ちることがあります。切りかえる前に、同じ入力で古いつながりと新しいつながりを動かし、出力を比べます。",
      },
    ],
  },
];
