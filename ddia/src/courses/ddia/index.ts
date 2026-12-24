import type { Lesson } from "../types";
import ReliabilityLesson from "./Reliability";
import DataModelsLesson from "./DataModels";
import StorageLesson from "./Storage";
import EncodingLesson from "./Encoding";
import ReplicationLesson from "./Replication";
import PartitioningLesson from "./Partitioning";
import TransactionsLesson from "./Transactions";
import FaultsLesson from "./Faults";
import ConsensusLesson from "./Consensus";
import BatchLesson from "./Batch";
import StreamsLesson from "./Streams";
import FutureLesson from "./Future";

/** One lesson per chapter of "Designing Data-Intensive Applications" (Kleppmann, 2017), in the book's order. */
export const lessons: readonly Lesson[] = [
  {
    id: "reliability",
    title: { en: "Reliable, scalable, maintainable", ja: "信頼性・スケーラビリティ・保守性" },
    tagline: { en: "What makes a data system good, and how to put numbers on it", ja: "よいデータシステムとは何か、それを数字で測るには" },
    icon: "🛡️",
    Body: ReliabilityLesson,
    quiz: {
      question: {
        en: "A service's p99 response time is 1.5 seconds. What does that tell you?",
        ja: "あるサービスの応答時間のp99は1.5秒です。ここから何がわかるでしょう？",
      },
      choices: [
        { en: "The average request takes 1.5 seconds", ja: "リクエストの平均が1.5秒である" },
        { en: "99 of every 100 requests finish in 1.5 seconds or less", ja: "100件のうち99件は、1.5秒以内に終わる" },
        { en: "The service is up 99% of the time", ja: "サービスが99%の時間動いている" },
        { en: "The slowest request ever took 1.5 seconds", ja: "これまででいちばん遅いリクエストが1.5秒だった" },
      ],
      answer: 1,
      explanation: {
        en: "p99 is the 99th percentile. Sort the response times, and 99% of them are at or below it. The slowest 1% is the tail. Amazon sets its internal targets at p99.9 because the slowest requests often come from the customers with the most data in their accounts, and those are its most valuable customers.",
        ja: "p99は99パーセンタイルのことです。応答時間を小さい順に並べると、99%がこの値以下になります。残りの遅い1%を「テール」と呼びます。Amazonは社内の目標をp99.9で決めています。いちばん遅いリクエストは、アカウントのデータがいちばん多い顧客のものであることが多く、そうした顧客がいちばん大切な顧客だからです。",
      },
    },
  },
  {
    id: "data-models",
    title: { en: "Data models and query languages", ja: "データモデルとクエリ言語" },
    tagline: { en: "Tables, documents and graphs, and the questions each answers well", ja: "表、ドキュメント、グラフ。それぞれが得意な問い" },
    icon: "🧩",
    Body: DataModelsLesson,
    quiz: {
      question: {
        en: "Which of these data fits the document model best?",
        ja: "ドキュメントモデルにいちばん合うデータはどれでしょう？",
      },
      choices: [
        { en: "A résumé that the app always loads and shows as one page", ja: "アプリがいつも1ページとしてまとめて読み込んで表示する履歴書" },
        { en: "Who follows whom on a social network", ja: "SNSで、だれがだれをフォローしているか" },
        { en: "Flights and the airports that connect them", ja: "航空便と、それがつなぐ空港" },
        { en: "Students, courses, and which students take which courses", ja: "学生と授業、そしてどの学生がどの授業をとっているか" },
      ],
      answer: 0,
      explanation: {
        en: "A résumé is a tree. One person has many jobs and many schools, and the app reads it all at once, so storing it as one document keeps it together on disk, and it is fast to read. The other three are many-to-many relationships, which need joins. Relational and graph databases handle those better.",
        ja: "履歴書は木の形をしています。1人に職歴や学歴がたくさんあり、アプリはそれを一度に読みます。だから1つのドキュメントとして保存すると、ディスク上でもまとまっていて速く読めます。ほかの3つは多対多の関係で、結合（ジョイン）が必要です。こうしたデータは、リレーショナルデータベースやグラフデータベースのほうが得意です。",
      },
    },
  },
  {
    id: "storage",
    title: { en: "Storage and retrieval", ja: "ストレージと検索" },
    tagline: { en: "How a database lays out bytes so it can find them again", ja: "データベースは、あとで見つけられるようにバイトをどう並べるのか" },
    icon: "🗄️",
    Body: StorageLesson,
    quiz: {
      question: {
        en: "Why can an LSM-tree usually accept writes faster than a B-tree?",
        ja: "LSMツリーが、ふつうB-treeより速く書き込みを受けつけられるのはなぜでしょう？",
      },
      choices: [
        { en: "It never writes to disk", ja: "ディスクにまったく書かないから" },
        { en: "It keeps no index at all", ja: "インデックスを一切持たないから" },
        { en: "It writes sorted files one after another instead of overwriting pages in place", ja: "ページをその場で上書きするかわりに、並べ替えたファイルを次々と書き足すから" },
        { en: "It stores only the newest key", ja: "いちばん新しいキーしか保存しないから" },
      ],
      answer: 2,
      explanation: {
        en: "An LSM-tree collects writes in memory, then writes them out as a sorted file in one sequential pass. Merging files happens later in the background. A B-tree finds the page that holds the key and overwrites it, which means many small random writes. Disks of every kind handle sequential writes faster.",
        ja: "LSMツリーは、書き込みをまずメモリにためて、並べ替えたファイルとして一気に順番どおりに書き出します。ファイルどうしの合体（マージ）は、あとから裏で行います。B-treeは、キーが入っているページを探して上書きするので、小さなランダム書き込みがたくさん起きます。どんな種類のディスクでも、順番どおりの書き込みのほうが速く進みます。",
      },
    },
  },
  {
    id: "encoding",
    title: { en: "Encoding and evolution", ja: "エンコーディングと進化" },
    tagline: { en: "Turning data into bytes, and changing the format without breaking anyone", ja: "データをバイトに変え、だれも困らせずに形式を変える" },
    icon: "🔤",
    Body: EncodingLesson,
    quiz: {
      question: {
        en: "A new version of an app can read records that the old version wrote. What is this property called?",
        ja: "新しいバージョンのアプリが、古いバージョンの書いたレコードを読めます。この性質を何と呼ぶでしょう？",
      },
      choices: [
        { en: "Forward compatibility", ja: "前方互換性" },
        { en: "Backward compatibility", ja: "後方互換性" },
        { en: "Replication", ja: "レプリケーション" },
        { en: "Normalization", ja: "正規化" },
      ],
      answer: 1,
      explanation: {
        en: "Backward compatibility means newer code reads data written by older code. Forward compatibility is the reverse, older code reading data from newer code, and it is harder because the old code has to ignore fields it has never seen. During a rolling upgrade, old and new versions run at the same time, so a system needs both.",
        ja: "後方互換性とは、新しいコードが古いコードの書いたデータを読めることです。その逆、つまり古いコードが新しいコードのデータを読めることを前方互換性といいます。古いコードは、見たことのないフィールドを無視しなければならないので、こちらのほうが難しくなります。少しずつ入れ替えるローリングアップグレードの最中は、古い版と新しい版が同時に動くので、両方が必要です。",
      },
    },
  },
  {
    id: "replication",
    title: { en: "Replication", ja: "レプリケーション" },
    tagline: { en: "Keeping copies of the same data on several machines", ja: "同じデータのコピーを何台ものマシンに置く" },
    icon: "🪞",
    Body: ReplicationLesson,
    quiz: {
      question: {
        en: "A user posts a comment, then reloads the page. The reload reads from a follower that is a few seconds behind, and the comment is missing. Which guarantee did the system break?",
        ja: "ユーザーがコメントを投稿して、ページを再読み込みしました。再読み込みは数秒遅れているフォロワーから読んだので、コメントが表示されません。システムが破ったのはどの保証でしょう？",
      },
      choices: [
        { en: "Read-after-write consistency", ja: "書き込み後の読み取り一貫性" },
        { en: "Eventual consistency", ja: "結果整合性" },
        { en: "Monotonic reads", ja: "モノトニックリード" },
        { en: "Read repair", ja: "読み取り修復" },
      ],
      answer: 0,
      explanation: {
        en: "Read-after-write consistency, also called read-your-writes, promises that users always see what they themselves wrote. One fix is to read a user's own data, such as their profile or their latest posts, from the leader for a short time after they write.",
        ja: "書き込み後の読み取り一貫性（read-your-writes）は、自分が書いたものは必ず自分に見える、という約束です。直し方の1つは、ユーザーが書き込んだあとしばらくのあいだ、その人自身のデータ（プロフィールや最新の投稿など）をリーダーから読むことです。",
      },
    },
  },
  {
    id: "partitioning",
    title: { en: "Partitioning", ja: "パーティショニング" },
    tagline: { en: "Splitting data that is too big for one machine", ja: "1台に入りきらないデータを分ける" },
    icon: "🍰",
    Body: PartitioningLesson,
    quiz: {
      question: {
        en: "A cluster puts each key on node number hash(key) mod N. Why is this a bad idea when nodes are added?",
        ja: "あるクラスタは、キーをhash(key) mod N番のノードに置きます。ノードを増やすとき、これがよくないのはなぜでしょう？",
      },
      choices: [
        { en: "The hash function becomes slower", ja: "ハッシュ関数が遅くなるから" },
        { en: "Most keys move to a different node when N changes", ja: "Nが変わると、ほとんどのキーが別のノードへ移るから" },
        { en: "New nodes can only hold read-only data", ja: "新しいノードには読み取り専用のデータしか置けないから" },
        { en: "Keys can no longer be sorted", ja: "キーを並べ替えられなくなるから" },
      ],
      answer: 1,
      explanation: {
        en: "Going from 10 to 11 nodes changes the answer of mod N for about 10 of every 11 keys, so nearly all the data moves across the network. Databases instead create many more partitions than nodes, say 1,000, and move whole partitions to a new node. Only the moved partitions change place.",
        ja: "ノードを10台から11台に増やすと、mod Nの答えはおよそ11個のキーのうち10個で変わります。つまり、ほとんどのデータがネットワークを通って移動します。そこで多くのデータベースは、ノードよりずっと多いパーティション（たとえば1,000個）を最初に作り、新しいノードにはパーティションを丸ごと移します。場所が変わるのは、移したパーティションだけです。",
      },
    },
  },
  {
    id: "transactions",
    title: { en: "Transactions", ja: "トランザクション" },
    tagline: { en: "Grouping writes so they all happen or none do", ja: "書き込みをまとめて、全部起きるか、何も起きないかにする" },
    icon: "🔒",
    Body: TransactionsLesson,
    quiz: {
      question: {
        en: "Two users read a counter at 42 at the same moment. Each adds 1 and writes the result back. The counter ends at 43. What is this problem called?",
        ja: "2人のユーザーが、同時にカウンターの値42を読みました。それぞれ1を足して書き戻すと、カウンターは43になりました。この問題を何と呼ぶでしょう？",
      },
      choices: [
        { en: "Dirty read", ja: "ダーティリード" },
        { en: "Lost update", ja: "更新の消失（ロストアップデート）" },
        { en: "Phantom", ja: "ファントム" },
        { en: "Deadlock", ja: "デッドロック" },
      ],
      answer: 1,
      explanation: {
        en: "Each user read, changed and wrote the value, and the second write overwrote the first. One increment was lost. A lock on the row or serializable isolation prevents it. So does an atomic operation such as UPDATE counters SET value = value + 1, which reads and writes in one step.",
        ja: "2人とも「読む、変える、書く」を行い、2つ目の書き込みが1つ目を上書きしました。1回分の足し算が消えています。行のロックや、直列化可能（シリアライザブル）な分離レベルを使うと防げます。読んで書くまでを1つの命令で行う「value = value + 1」のような原子的な操作でも防げます。",
      },
    },
  },
  {
    id: "faults",
    title: { en: "The trouble with distributed systems", ja: "分散システムの難しさ" },
    tagline: { en: "Lost messages, paused processes and clocks that disagree", ja: "消えるメッセージ、止まるプロセス、食いちがう時計" },
    icon: "⚡",
    Body: FaultsLesson,
    quiz: {
      question: {
        en: "Node A sends a request to node B and gets no reply within its timeout. What can A conclude?",
        ja: "ノードAがノードBにリクエストを送りましたが、タイムアウトまでに返事が来ません。Aにわかることは何でしょう？",
      },
      choices: [
        { en: "B has crashed", ja: "Bが落ちた" },
        { en: "The request never reached B", ja: "リクエストがBに届かなかった" },
        { en: "B processed the request but the reply was lost", ja: "Bは処理したが、返事が消えた" },
        { en: "Nothing for sure. Any of these could have happened", ja: "確かなことは何もない。どれも起こりうる" },
      ],
      answer: 3,
      explanation: {
        en: "Over a network, A cannot tell a lost request from a crashed node, a slow node, or a lost reply. All A sees is silence. That is why systems use timeouts and treat a timed-out request as possibly done, for example by making retries safe to repeat.",
        ja: "ネットワーク越しでは、リクエストが消えたのか、Bが落ちたのか、Bが遅いだけなのか、返事が消えたのか、Aには区別できません。Aに見えるのは「返事がない」ことだけです。だからシステムはタイムアウトを使い、タイムアウトしたリクエストは「実行されたかもしれない」と考えます。たとえば、再送しても結果が変わらないように作ります。",
      },
    },
  },
  {
    id: "consensus",
    title: { en: "Consistency and consensus", ja: "一貫性と合意" },
    tagline: { en: "Getting machines to agree on one answer", ja: "マシンどうしを1つの答えで合意させる" },
    icon: "🤝",
    Body: ConsensusLesson,
    quiz: {
      question: {
        en: "A cluster of 5 nodes elects its leader by majority vote. How many nodes can fail while the cluster can still elect a leader?",
        ja: "5台のノードのクラスタが、多数決でリーダーを選びます。何台まで故障しても、リーダーを選べるでしょう？",
      },
      choices: [
        { en: "1", ja: "1台" },
        { en: "2", ja: "2台" },
        { en: "3", ja: "3台" },
        { en: "4", ja: "4台" },
      ],
      answer: 1,
      explanation: {
        en: "A majority of 5 is 3. With 2 nodes down, the remaining 3 still form a majority. With 3 down, only 2 remain, which is not a majority, so no leader can be elected. In general, 2f + 1 nodes tolerate f failures. Two majorities always share at least one node, so two leaders can never both win the same epoch.",
        ja: "5台の過半数は3台です。2台が故障しても、残りの3台で過半数になります。3台が故障すると残りは2台で、過半数にならないのでリーダーを選べません。一般に、2f + 1台のノードがあれば、f台の故障に耐えられます。2つの過半数は必ず1台以上のノードを共有するので、同じエポックでリーダーが2人当選することはありません。",
      },
    },
  },
  {
    id: "batch",
    title: { en: "Batch processing", ja: "バッチ処理" },
    tagline: { en: "Crunching a large, fixed pile of data in one big job", ja: "大きな決まった量のデータを、1つの大きな仕事で処理する" },
    icon: "🏭",
    Body: BatchLesson,
    quiz: {
      question: {
        en: "In a MapReduce job, what happens between the map phase and the reduce phase?",
        ja: "MapReduceのジョブで、mapの段階とreduceの段階のあいだには何が起きるでしょう？",
      },
      choices: [
        { en: "The input files are deleted", ja: "入力ファイルが削除される" },
        { en: "The shuffle sorts the pairs by key and sends all values for one key to the same reducer", ja: "シャッフルが、組をキーで並べ替え、同じキーの値をすべて同じreducerに送る" },
        { en: "Each reducer reads the original input files again", ja: "それぞれのreducerが、元の入力ファイルをもう一度読む" },
        { en: "The job waits for a human to approve it", ja: "ジョブが人の承認を待つ" },
      ],
      answer: 1,
      explanation: {
        en: "Mappers emit key-value pairs. The shuffle puts them into one bin per reducer by key, sorts each bin by key, and copies each bin to its reducer. A reducer then sees all the values for a key together, for example every visit to one URL, and can count them.",
        ja: "mapperは、キーと値の組を出力します。シャッフルは、それをキーに応じてreducerごとの箱に分け、それぞれの箱をキーで並べ替えて、そのreducerにコピーします。するとreducerは、1つのキーの値（たとえば、あるURLへのすべての訪問）をまとめて受け取れるので、数を数えられます。",
      },
    },
  },
  {
    id: "streams",
    title: { en: "Stream processing", ja: "ストリーム処理" },
    tagline: { en: "Handling events the moment they happen, forever", ja: "起きたその瞬間にイベントを処理し、それを止めずに続ける" },
    icon: "🌊",
    Body: StreamsLesson,
    quiz: {
      question: {
        en: "A phone was offline for an hour and then sends its events. A stream job counts events per minute by the time the job receives them. What goes wrong?",
        ja: "スマートフォンが1時間オフラインで、そのあとイベントをまとめて送りました。ストリーム処理のジョブは、イベントを受け取った時刻で1分ごとに数えています。何がおかしくなるでしょう？",
      },
      choices: [
        { en: "Nothing. Receive time and event time are always the same", ja: "何も起きない。受け取った時刻とイベントの時刻はいつも同じ" },
        { en: "The hour's events all land in one minute, so that minute shows a false spike", ja: "1時間分のイベントが1分間に入るので、その1分だけ偽のピークが出る" },
        { en: "The events are dropped by the network", ja: "ネットワークがイベントを捨てる" },
        { en: "The phone's clock is reset", ja: "スマートフォンの時計がリセットされる" },
      ],
      answer: 1,
      explanation: {
        en: "Processing time is when the job sees an event, and event time is when the event happened. Counting by processing time puts an hour of activity into the minute it arrived. Counting by event time puts each event back in its real minute, but the job then has to decide how long to wait for late events.",
        ja: "処理時刻はジョブがイベントを見た時刻で、イベント時刻はイベントが実際に起きた時刻です。処理時刻で数えると、1時間分の動きが、届いた1分間に入ってしまいます。イベント時刻で数えると、それぞれのイベントは本当の1分間に戻ります。ただしジョブは、遅れてくるイベントをどれだけ待つかを決めなければなりません。",
      },
    },
  },
  {
    id: "future",
    title: { en: "The future of data systems", ja: "データシステムのこれから" },
    tagline: { en: "Building one application out of many tools that stay in sync", ja: "たくさんの道具を同期させて、1つのアプリケーションを組み立てる" },
    icon: "🔭",
    Body: FutureLesson,
    quiz: {
      question: {
        en: "An app writes to a database, and a search index is rebuilt from the database's change log. Which one is the system of record?",
        ja: "あるアプリはデータベースに書き込み、検索インデックスはデータベースの変更ログから作り直されます。記録のシステムはどちらでしょう？",
      },
      choices: [
        { en: "The search index", ja: "検索インデックス" },
        { en: "The database", ja: "データベース" },
        { en: "Both equally", ja: "どちらも同じ" },
        { en: "Neither", ja: "どちらでもない" },
      ],
      answer: 1,
      explanation: {
        en: "The system of record holds the authoritative copy, the one every other copy is built from. The search index is derived data. If it is lost or has a bug, the system can delete it and build it again from the database's log.",
        ja: "記録のシステムは、正式なデータ、つまりほかのすべてのコピーの元になるデータを持ちます。検索インデックスは派生データです。なくなったりバグがあったりしたら、捨てて、データベースのログから作り直せます。",
      },
    },
  },
];
