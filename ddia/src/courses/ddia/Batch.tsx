import { MotionConfig } from "motion/react";
import { Callout, KeyTerms, Metrics, Stage } from "../../components/ui";
import { RealPhotos } from "../../components/RealPhotos";
import { T } from "../../i18n";
import { Pipeline } from "./batch/Pipeline";
import { Factory } from "./batch/Factory";
import { Tasks } from "./batch/Tasks";
import "./Batch.css";

export default function BatchLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <h2>
        <T en="Answers that can wait" ja="待てる答え" />
      </h2>
      <p>
        <T
          en={
            <>
              The lessons so far were about online systems. A person sends a request, such as opening a page, and
              waits for the answer, so the system is judged by its response time. Many jobs have nobody waiting. A
              shop's web server writes one line to a log file for every page it serves. Once a night, the shop wants
              its five most visited pages and a list of products to suggest to each customer. A{" "}
              <strong>batch job</strong> reads all of yesterday's log at once, runs for minutes or hours, and writes
              its answers to new files. It is judged by throughput, a term from the "Reliable, scalable, maintainable"
              lesson. For a batch job, throughput is how much input it gets through per hour. Stream processing, the next lesson,
              sits between the two. It handles each new log line seconds after it arrives.
            </>
          }
          ja={
            <>
              ここまでのレッスンは、オンラインのシステムの話でした。人がページを開くなどのリクエストを送り、答えを待ちます。だからシステムは応答時間で評価されます。でも、だれも待っていない仕事もたくさんあります。ある店のWebサーバーは、ページを1つ返すたびに、ログファイルに1行書きます。店は毎晩、いちばんよく見られたページ5つと、客ごとにすすめる商品のリストを知りたいとします。
              <strong>バッチジョブ</strong>
              は、昨日のログをまとめて全部読み、数分から数時間かけて動き、答えを新しいファイルに書き出します。評価の物差しは、「信頼性・スケーラビリティ・保守性」のレッスンで出てきたスループットです。ここでは、1時間にどれだけの入力を処理できるかです。次のレッスンのストリーム処理は、その中間にあたり、新しいログの行を届いてから数秒で処理します。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              The log and the files the job writes play different roles. The log is the{" "}
              <strong>system of record</strong>, also called the source of truth. New data is written there first,
              each fact appears in it once, and when another copy disagrees, the system of record is right by
              definition. The list of top pages is <strong>derived data</strong>. A job computed it from the log, so
              if it is lost or wrong, you run the job again and get it back. The indexes from the "Storage and
              retrieval" lesson are derived data too, and so is a cache. The software does not decide which is which.
              The same database can hold the system of record in one app and derived data in another.
            </>
          }
          ja={
            <>
              ログと、ジョブが書き出すファイルとでは、役割がちがいます。ログは
              <strong>記録のシステム</strong>
              で、「信頼できる唯一の情報源」ともよばれます。新しいデータはまずここに書かれ、1つの事実は1回だけ記録されます。ほかのコピーと食いちがったら、定義により、記録のシステムのほうが正しいのです。いちばん見られたページのリストは
              <strong>派生データ</strong>
              です。ジョブがログから計算したものなので、なくしたりまちがえたりしても、ジョブをもう一度動かせば取りもどせます。「ストレージと検索」のレッスンのインデックスも、キャッシュも派生データです。どちらにあたるかは、ソフトウェアでは決まりません。同じデータベースでも、あるアプリでは記録のシステムを、別のアプリでは派生データを入れられます。
            </>
          }
        />
      </p>
      <KeyTerms
        terms={[
          {
            term: { en: "Batch processing", ja: "バッチ処理" },
            def: {
              en: "Running a job over a fixed, finished pile of input, such as yesterday's log, and writing the results as new files. Nobody waits for the answer while it runs.",
              ja: "昨日のログのように、量が決まって増えない入力の山に対してジョブを動かし、結果を新しいファイルに書くことです。動いているあいだ、答えを待っている人はいません。",
            },
          },
          {
            term: { en: "System of record", ja: "記録のシステム" },
            def: {
              en: "The place where data is first written and kept as the true version, also called the source of truth. If a copy disagrees with it, the copy is wrong.",
              ja: "データが最初に書かれ、正しい版として保たれる場所です。「信頼できる唯一の情報源」ともよびます。コピーと食いちがったら、まちがっているのはコピーのほうです。",
            },
          },
          {
            term: { en: "Derived data", ja: "派生データ" },
            def: {
              en: "Data computed from other data, such as a cache, an index or a report. If you lose it, you can compute it again from the system of record.",
              ja: "キャッシュ、インデックス、集計表のように、ほかのデータから計算したデータです。なくしても、記録のシステムからもう一度計算できます。",
            },
          },
          {
            term: { en: "Distributed filesystem", ja: "分散ファイルシステム" },
            def: {
              en: "One big filesystem made of the disks of many machines, such as HDFS. It splits each file into blocks and keeps copies of each block on several machines.",
              ja: "HDFSのように、たくさんのマシンのディスクを合わせて1つの大きなファイルシステムにしたものです。ファイルをブロックに分け、ブロックごとのコピーを何台かのマシンに置きます。",
            },
          },
          {
            term: { en: "MapReduce", ja: "MapReduce（マップリデュース）" },
            def: {
              en: "A framework, described by Google in 2004, that runs a batch job on many machines from two functions you write. The mapper turns each record into key-value pairs, and the reducer combines all the values that share a key.",
              ja: "Googleが2004年に発表したしくみで、自分で書いた2つの関数から、バッチジョブをたくさんのマシンで動かします。mapperは記録1件ごとにキーと値の組を出し、reducerは同じキーを持つ値をすべてまとめます。",
            },
          },
          {
            term: { en: "Shuffle", ja: "シャッフル" },
            def: {
              en: "The step between map and reduce. It sorts the mappers' pairs by key and copies all the pairs for each key to the one reducer that owns that key.",
              ja: "mapとreduceのあいだの段階です。mapperが出した組をキーで並べ替え、あるキーの組をすべて、そのキーを受けもつ1つのreducerにコピーします。",
            },
          },
          {
            term: { en: "Straggler", ja: "ストラグラー" },
            def: {
              en: "A task that runs far longer than the others, for example on a machine with a failing disk. The whole job waits for it.",
              ja: "ほかよりずっと長くかかる、とり残されたタスクです。たとえば、こわれかけたディスクのマシンで動くタスクです。ジョブ全体がこれを待つことになります。",
            },
          },
          {
            term: { en: "Dataflow engine", ja: "データフローエンジン" },
            def: {
              en: "A newer batch system, such as Spark or Flink, that runs a whole chain of steps as one job. It passes data between steps in memory or on local disk, not through the distributed filesystem.",
              ja: "SparkやFlinkのような新しいバッチ処理のシステムで、何段もの処理をまとめて1つのジョブとして動かします。段と段のあいだのデータは、分散ファイルシステムを通さず、メモリや手元のディスクで受けわたします。",
            },
          },
        ]}
      />
      <Callout kind="idea">
        <p>
          <T
            en={
              <>
                A batch job never changes its input, so a bug in the job is easy to undo. Fix the code, run the job
                again, and the output is right again. Rolling back the code of an app that wrote bad data into a
                database does not fix the data. Nathan Marz called this property human fault tolerance.
              </>
            }
            ja={
              <>
                バッチジョブは入力を書きかえません。だから、ジョブにバグがあっても簡単にやり直せます。コードを直してジョブをもう一度動かせば、出力は正しくもどります。データベースにまちがったデータを書きこんだアプリでは、コードを元にもどしてもデータは直りません。Nathan Marzは、この性質を「人のまちがいへの耐性（ヒューマンフォールトトレランス）」とよびました。
              </>
            }
          />
        </p>
      </Callout>

      <h2>
        <T en="From one pipe to many machines" ja="1本のパイプから、たくさんのマシンへ" />
      </h2>
      <p>
        <T
          en={
            <>
              On one computer, six Unix commands joined by pipes find the top pages. A pipe, the <code>|</code> sign,
              connects one program's output to the next program's input. Every program here reads and writes plain
              lines of text, so any of them can feed any other. Each tool does one small thing, and the pipe chains
              them into a job.
            </>
          }
          ja={
            <>
              1台のコンピュータなら、パイプでつないだ6つのUnixコマンドで、いちばん見られたページがわかります。パイプ（
              <code>|</code>
              の記号）は、あるプログラムの出力を、次のプログラムの入力につなぎます。ここのプログラムはどれも、ふつうのテキストの行を読み書きするので、どれの出力でもほかのどれにでも渡せます。1つ1つの道具は小さな仕事しかしませんが、パイプでつなぐと1つのジョブになります。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "A pipeline on one machine", ja: "1台のマシンでのパイプライン" }}
        hint={{
          en: "Step through the commands and watch the lines move. Then switch to counting visitors. The log itself never changes.",
          ja: "コマンドを1つずつ進めて、行の動きを見てみましょう。次に、訪問者を数えるほうに切りかえてみましょう。ログそのものは変わりません。",
        }}
      >
        <Pipeline />
      </Stage>
      <p>
        <T
          en={
            <>
              The <code>sort</code> step does the hard part. It puts equal lines next to each other, so{" "}
              <code>uniq</code> only has to compare each line with the one before it. When the data does not fit in
              memory, GNU <code>sort</code> writes sorted chunks to disk and merges them, like the LSM-tree in the
              "Storage and retrieval" lesson. So the same line of commands works on gigabytes of log. In 2014 Adam
              Drake ran a pipeline like this on a laptop at about 270 MB/s. An earlier Hadoop job on 7 machines had
              processed the same kind of data at about 1.14 MB/s.
            </>
          }
          ja={
            <>
              むずかしいところは<code>sort</code>がやっています。同じ行をとなり合わせにするので、
              <code>uniq</code>
              は1つ前の行とくらべるだけですみます。データがメモリに入りきらないとき、GNUの<code>sort</code>
              は、並べ替えたかたまりをディスクに書き、あとでマージします。「ストレージと検索」のレッスンのLSMツリーと同じやり方です。だから同じ1行のコマンドで、何GBものログを処理できます。2014年にAdam Drakeは、ノートパソコンでこのようなパイプラインを約270 MB/sで動かしました。それ以前に7台のマシンで動かしたHadoopのジョブは、同じ種類のデータを約1.14 MB/sで処理していました。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              One machine is not enough when the log no longer fits on its disks, or the job would take days.
              MapReduce runs the same steps on many machines. The input sits in a distributed filesystem such as
              HDFS, which keeps copies of each block on several machines, as in the replication lesson. The job runs
              one map task per block, and the scheduler tries to start it on a machine that already stores that
              block, so the input does not cross the network. The <strong>mapper</strong> does the job of{" "}
              <code>awk</code>. It reads each record and emits a key-value pair, here the page and the number 1.
            </>
          }
          ja={
            <>
              ログがディスクに入りきらなくなったり、ジョブに何日もかかったりすると、1台では足りません。MapReduceは、同じ手順をたくさんのマシンで動かします。入力はHDFSのような分散ファイルシステムに置かれ、「レプリケーション」のレッスンのように、ブロックごとのコピーが何台かのマシンにあります。ジョブはブロック1つにつきmapのタスクを1つ動かします。スケジューラは、そのブロックをすでに持っているマシンでタスクを始めようとするので、入力はネットワークを通らずにすみます。
              <strong>mapper</strong>は<code>awk</code>
              の役をします。記録を1件ずつ読み、キーと値の組を出します。ここではページと、数字の1です。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Next comes the shuffle. Each mapper files its pairs into one bin per reducer. It picks the bin with{" "}
              <code>hash(key) mod R</code>, where a hash function turns the key into a number and R is the number of
              reducers. The partitioning lesson split a database the same way. Each reducer copies its bin from every
              mapper and merges them in key order, so all the pairs for one page arrive together. The{" "}
              <strong>reducer</strong> then does the job of <code>uniq -c</code> and writes one output file. The job
              is done only when its last reducer is done.
            </>
          }
          ja={
            <>
              次がシャッフルです。mapperは、組をreducerごとの箱に分けて入れます。箱は
              <code>hash(key) mod R</code>
              で選びます。ハッシュ関数はキーを数に変える関数で、Rはreducerの数です。「パーティショニング」のレッスンでデータベースを分けたのと同じやり方です。reducerは、すべてのmapperから自分の箱をコピーし、キーの順にマージします。だから1つのページの組は、すべてそろって届きます。
              <strong>reducer</strong>は<code>uniq -c</code>
              の役をして、出力ファイルを1つ書きます。ジョブが終わるのは、最後のreducerが終わったときです。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "The MapReduce factory floor", ja: "MapReduceの工場" }}
        hint={{
          en: "Run the map, the shuffle and the reduce one at a time. Tap a cube or a page to follow it. Then switch to the skewed input and try 3 and 4 reducers.",
          ja: "map、シャッフル、reduceを1つずつ実行してみましょう。立方体かページをタップすると、その行き先を追えます。次に入力を「偏りあり」にして、reducerを3台と4台で比べてみましょう。",
        }}
      >
        <Factory />
      </Stage>
      <p>
        <T
          en={
            <>
              In the skewed input, one page went viral and has 14 of the 24 visits. Every visit to it goes to the same
              reducer. With 3 reducers, that one gets 16 values and the others get 4 each, and the job waits for it. This uneven
              split is called skew, and a key with far more records than the rest is a hot key. A fourth reducer does
              not help, because all 14 pairs still share one key. One fix sends the hot key's records to several
              reducers at random, then adds up their partial counts in a second, small job.
            </>
          }
          ja={
            <>
              「偏りあり」の入力では、1つのページが話題になり、24回の訪問のうち14回をしめています。このページへの訪問はすべて同じreducerに行きます。reducerが3台なら、そのreducerだけ値が16個、ほかは4個ずつになり、ジョブはそれを待つことになります。このような不均等な分かれ方を偏り（スキュー）とよび、ほかよりずっと多くの記録を持つキーをホットキーとよびます。reducerを4台にしても役に立ちません。14個の組はどれも同じキーを持っているからです。対策の1つは、ホットキーの記録をいくつかのreducerにランダムに送り、それぞれの途中の数を2つ目の小さなジョブで足し合わせることです。
            </>
          }
        />
      </p>
      <RealPhotos ids={["batch-card-sorter"]} />
      <Callout kind="fact">
        <p>
          <T
            en={
              <>
                Google runs MapReduce tasks at low priority on the same machines as its online services. An hour-long
                task there has about a 5% chance of being stopped to make room for a more important process. With 100
                tasks of 10 minutes each, the chance that at least one is stopped is over 50%. MapReduce reruns a
                stopped task on another machine. That is safe because the input never changes and the framework
                throws away the failed task's output.
              </>
            }
            ja={
              <>
                Googleでは、MapReduceのタスクを、オンラインのサービスと同じマシンで、低い優先度で動かしています。そこで1時間かかるタスクは、もっと大事なプロセスに場所をゆずるために止められる確率が約5%あります。10分のタスクが100個あると、少なくとも1つが止められる確率は50%をこえます。MapReduceは止められたタスクを別のマシンでやり直します。入力は変わらず、失敗したタスクの出力は捨てられるので、やり直しても安全です。
              </>
            }
          />
        </p>
      </Callout>

      <h2>
        <T en="How to measure a batch job" ja="バッチジョブの測り方" />
      </h2>
      <p>
        <T
          en={
            <>
              A batch job's main number is its job time, how long it takes to get through its input. The last task
              to finish sets it, not the average one. A <strong>straggler</strong> is a task that runs far longer
              than the rest. The 2004 MapReduce paper names causes such as a disk whose reads slowed from 30 MB/s to
              1 MB/s, or other work competing for the same machine. Its fix is backup tasks. Near the end of a job,
              the scheduler starts a second copy of every task still running and keeps whichever copy finishes
              first.
            </>
          }
          ja={
            <>
              バッチジョブでいちばん大事な数字は、入力を処理し終えるまでにかかるジョブ時間です。それを決めるのは、平均的なタスクではなく、最後に終わるタスクです。
              <strong>ストラグラー</strong>
              は、ほかよりずっと長くかかるタスクです。2004年のMapReduceの論文は、読み出しが30 MB/sから1 MB/sに落ちたディスクや、同じマシンを取り合うほかの仕事を原因にあげています。対策はバックアップタスクです。ジョブの終わり近くで、スケジューラはまだ動いているタスクすべての2つ目のコピーを始め、先に終わったほうを採用します。
            </>
          }
        />
      </p>
      <Metrics
        rows={[
          {
            name: { en: "Job time", ja: "ジョブ時間" },
            how: {
              en: "The finish time of the last task minus the start time of the job, in seconds or minutes. Spark's web UI lists the duration of each job, and Hadoop's job history server shows when each job started and finished.",
              ja: "最後のタスクが終わった時刻から、ジョブが始まった時刻を引きます。単位は秒か分です。SparkのWeb UIはジョブごとの所要時間を示し、Hadoopのジョブ履歴サーバーは、ジョブごとの開始と終了の時刻を示します。",
            },
            example: {
              en: (
                <>
                  Google's 2004 test sorted 10<sup>10</sup> records of 100 bytes, about 1 TB, on about 1,800 machines
                  in 891 s (Dean and Ghemawat 2004).
                </>
              ),
              ja: (
                <>
                  Googleの2004年のテストでは、100バイトの記録10<sup>10</sup>件（約1 TB）を、約1,800台のマシンで891秒かけて並べ替えました（Dean、Ghemawat 2004）。
                </>
              ),
            },
          },
          {
            name: { en: "Throughput", ja: "スループット" },
            how: {
              en: "Input size ÷ job time, in TB per minute or GB per second.",
              ja: "入力の大きさ÷ジョブ時間です。単位はTB/分やGB/sです。",
            },
            example: {
              en: "In 2014 Apache Spark sorted 100 TB in 1,406 s on 207 machines, 4.27 TB/min (sortbenchmark.org, Daytona GraySort).",
              ja: "2014年に、Apache Sparkは100 TBを207台のマシンで1,406秒かけて並べ替えました。4.27 TB/分です（sortbenchmark.org、Daytona GraySort部門）。",
            },
          },
          {
            name: { en: "Straggler ratio", ja: "ストラグラーの比" },
            how: {
              en: "The slowest task's time ÷ the median task's time, from the job's list of task durations. Spark's stage page shows every task's duration in a table and a timeline. A ratio near 1 means the work was spread evenly.",
              ja: "最も遅いタスクの時間÷タスクの時間の中央値です。ジョブのタスクごとの所要時間から求めます。Sparkのステージのページは、タスクごとの所要時間を表とタイムラインで示します。1に近いほど、仕事が均等に分かれています。",
            },
            example: {
              en: "In Google's 1 TB sort with backup tasks turned off, all but 5 of the 4,000 reduce tasks were done after 960 s. Those 5 took 300 s more, and the job took 1,283 s, 44% longer than with backups.",
              ja: "Googleの1 TBの並べ替えでバックアップタスクを止めると、960秒の時点で4,000個のreduceタスクのうち5個以外は終わっていました。その5個がさらに300秒かかり、ジョブは1,283秒、バックアップありより44%長くかかりました。",
            },
          },
        ]}
      />
      <Stage
        title={{ en: "The slowest task sets the job time", ja: "最も遅いタスクがジョブ時間を決める" }}
        hint={{
          en: "Turn on one problem at a time, then try each fix. Which fix helps the slow machine, and which helps the hot key?",
          ja: "問題を1つずつオンにして、それぞれの対策を試してみましょう。遅いマシンに効くのはどちらの対策で、ホットキーに効くのはどちらでしょう？",
        }}
      >
        <Tasks />
      </Stage>

      <h2>
        <T en="In real life" ja="本物を見てみよう" />
      </h2>
      <p>
        <T
          en={
            <>
              <strong>The 1890 US census.</strong> Batch processing is older than computers. For the 1890 census,
              the Census Office leased tabulating machines from Herman Hollerith. Clerks punched each person's
              answers into one card. A clerk put one card at a time into a press. Each pin that passed through a hole
              closed a circuit and moved one of the 40 dials forward by one. An experienced clerk handled 80 cards
              a minute. That is a batch job with one counter per key, run over a fixed pile of input. Accounts of the
              speedup differ. The Census Bureau says the 1880 census did not finish its final tables until 1887, and
              IBM says it took more than eight years. IBM says the 1890 count took six months, and the Census Bureau
              says it finished months ahead of schedule.
            </>
          }
          ja={
            <>
              <strong>1890年のアメリカの国勢調査。</strong>
              バッチ処理はコンピュータより古くからあります。1890年の国勢調査で、国勢調査局はハーマン・ホレリスの集計機を借りました。係員は、1人分の回答を1枚のカードに穴として打ちこみました。係員はカードを1枚ずつプレスに入れます。穴を通った針はそれぞれ回路をつなぎ、40個のダイヤルのうち1つを1目もり進めます。慣れた係員は1分に80枚のカードを処理しました。キーごとに1つの数え役を持ち、決まった量の入力の山を処理する、バッチジョブそのものです。どれだけ速くなったかは、資料によってちがいます。国勢調査局は、1880年の国勢調査の最終的な集計が1887年まで終わらなかったとしていて、IBMは8年以上かかったとしています。1890年の集計については、IBMは6か月で終わったとし、国勢調査局は予定より数か月早く終わったとしています。
            </>
          }
        />
      </p>
      <RealPhotos ids={["batch-hollerith-tabulator", "batch-hollerith-card"]} />
      <p>
        <T
          en={
            <>
              <strong>MapReduce at Google, 2004.</strong> Jeffrey Dean and Sanjay Ghemawat described MapReduce at
              the OSDI conference in December 2004. At the time, more than 1,000 MapReduce jobs ran on Google's
              clusters every day. The system that builds Google's web search index from more than 20 TB of crawled
              pages ran as a chain of 5 to 10 MapReduce jobs. The paper's sort test shows this lesson's straggler
              problem. With backup tasks turned off, 5 slow reduce tasks out of 4,000 made the whole job 44% longer.
              Google later moved its indexing off MapReduce to a system that updates the index in small steps.
            </>
          }
          ja={
            <>
              <strong>GoogleでのMapReduce、2004年。</strong>
              ジェフリー・ディーンとサンジェイ・ゲマワットは、2004年12月のOSDIという学会でMapReduceを発表しました。そのころGoogleのクラスタでは、1日に1,000を超えるMapReduceのジョブが動いていました。クロールした20 TB以上のページからGoogleのWeb検索のインデックスを作るシステムは、5〜10個のMapReduceのジョブをつないだものでした。論文の並べ替えのテストには、このレッスンのストラグラーの問題が出てきます。バックアップタスクを止めると、4,000個のうちたった5個の遅いreduceタスクのせいで、ジョブ全体が44%長くかかりました。Googleはのちに、インデックスづくりをMapReduceから、インデックスを少しずつ更新するシステムに移しました。
            </>
          }
        />
      </p>
      <RealPhotos ids={["batch-google-dc"]} />
      <p>
        <T
          en={
            <>
              <strong>Hadoop and Spark sort records, 2008 to 2014.</strong> Hadoop is an open-source version of
              MapReduce and HDFS. In 2008 a Yahoo Hadoop cluster of 910 machines sorted 1 TB in 3.48 minutes. In 2013
              Yahoo sorted 102.5 TB in 4,328 s on 2,100 machines, 1.42 TB/min. In 2014 Databricks ran Spark, a
              dataflow engine, and sorted 100 TB in 1,406 s on 207 machines, 4.27 TB/min. That is 3 times the speed
              on a tenth of the machines. The data stayed on disk, without Spark's in-memory cache. Databricks
              credits its rewritten shuffle and network code, and its machines had SSDs. Spark shared the 2014 record
              with TritonSort from UC San Diego, which took 1,378 s on 186 machines.
            </>
          }
          ja={
            <>
              <strong>HadoopとSparkの並べ替えの記録、2008〜2014年。</strong>
              Hadoopは、MapReduceとHDFSのオープンソース版です。2008年、YahooのHadoopクラスタは910台のマシンで1 TBを3.48分で並べ替えました。2013年には、Yahooが2,100台で102.5 TBを4,328秒、1.42 TB/分で並べ替えました。2014年にはDatabricksが、データフローエンジンのSparkで100 TBを207台、1,406秒、4.27 TB/分で並べ替えました。10分の1のマシンで、3倍の速さです。データはディスクに置いたままで、Sparkのメモリ上のキャッシュは使っていません。Databricksは、書き直したシャッフルとネットワークのコードのおかげだとしています。また、マシンにはSSDがついていました。2014年の記録は、カリフォルニア大学サンディエゴ校のTritonSort（186台で1,378秒）と同時1位でした。
            </>
          }
        />
      </p>
    </MotionConfig>
  );
}
