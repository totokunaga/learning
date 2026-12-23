import { MotionConfig } from "motion/react";
import { Callout, KeyTerms, Metrics, Stage, Term } from "../../components/ui";
import { RealPhotos } from "../../components/RealPhotos";
import { GLOSSARY } from "../../glossary";
import { T } from "../../i18n";
import { Crash } from "./transactions/Crash";
import { Interleave } from "./transactions/Interleave";
import { LoadTest } from "./transactions/LoadTest";
import "./Transactions.css";

export default function TransactionsLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <h2>
        <T en="The idea" ja="考え方" />
      </h2>
      <p>
        <T
          en={
            <>
              A bank app moves $100 from account 2 to account 1. That takes two writes: take $100 from one row, then add
              $100 to the other. If the server crashes between the two writes, $100 is gone. If another request reads both
              rows between the writes, it sees $900 instead of $1,000.
            </>
          }
          ja={
            <>
              銀行のアプリが、口座2から口座1へ100ドルを移します。書き込みは2回です。片方の行から100ドルを引き、もう片方の行に100ドルを足します。2回の書き込みのあいだにサーバーが落ちると、100ドルが消えます。そのあいだに別のリクエストが両方の行を読むと、1,000ドルではなく900ドルに見えます。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              A <strong>transaction</strong> groups several reads and writes into one unit (book p. 222). Either all of its
              writes take effect, which is called a <strong>commit</strong>, or none of them do, which is called an{" "}
              <strong>abort</strong>. After an abort, the app can run the transaction again without doing half of it twice.
              IBM's System R introduced this style of transaction in 1975, and MySQL, PostgreSQL, Oracle and SQL Server still
              work much the same way (p. 222).
            </>
          }
          ja={
            <>
              <strong>トランザクション</strong>
              は、いくつかの読み書きを1つのまとまりにします（本書222ページ）。書き込みが全部反映されるか（
              <strong>コミット</strong>）、1つも反映されないか（<strong>アボート</strong>
              ）のどちらかです。アボートしたあとは、半分だけ二重に実行してしまう心配なしに、アプリがもう一度実行できます。この形のトランザクションは1975年にIBMのSystem Rが始めたもので、MySQL、PostgreSQL、Oracle、SQL Serverもほぼ同じしくみで動いています（222ページ）。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Its guarantees go by the name <strong>ACID</strong>, which Theo Härder and Andreas Reuter coined in 1983 (p.
              223). <strong>Atomicity</strong> means that a transaction that fails partway leaves no trace. The book suggests
              that "abortability" would have been a better word (p. 224). <strong>Consistency</strong> means that the data
              keeps obeying the app's rules, such as debits and credits balancing. Only the app knows those rules, so this
              letter is really the app's job (p. 225). <strong>Isolation</strong> means that transactions running at the same
              time do not interfere with each other. <strong>Durability</strong> means that a committed write survives a
              crash, because the database first stored it on disk or copied it to other machines, as in the Replication
              lesson (p. 226).
            </>
          }
          ja={
            <>
              トランザクションの保証は<strong>ACID</strong>
              とよばれます。1983年にテオ・ヘルダーとアンドレアス・ロイターが名づけました（223ページ）。
              <strong>原子性</strong>
              （Atomicity）は、途中で失敗したトランザクションが何も残さないことです。本書は「アボート可能性」とよぶほうがよかったと書いています（224ページ）。
              <strong>一貫性</strong>
              （Consistency）は、データがアプリのルール、たとえば「借方と貸方がつりあう」を守り続けることです。そのルールを知っているのはアプリだけなので、この文字は本当はアプリの仕事です（225ページ）。
              <strong>分離性</strong>（Isolation）は、同時に動くトランザクションどうしが邪魔し合わないことです。
              <strong>永続性</strong>
              （Durability）は、コミットした書き込みがクラッシュしても残ることです。データベースは、先にディスクへ保存するか、「レプリケーション」のレッスンのように別のマシンへコピーしてから、コミットを伝えます（226ページ）。
            </>
          }
        />
      </p>
      <KeyTerms
        terms={[
          {
            term: { en: "Transaction", ja: "トランザクション" },
            def: { en: "A group of reads and writes that the database treats as one unit.", ja: "データベースが1つのまとまりとして扱う、読み書きのグループです。" },
          },
          {
            term: { en: "Commit", ja: "コミット" },
            def: {
              en: "The successful end of a transaction. From then on, other transactions see its writes, and a crash cannot undo them.",
              ja: "トランザクションが成功して終わることです。そのときから、ほかのトランザクションにも書き込みが見え、クラッシュしても消えません。",
            },
          },
          {
            term: { en: "Abort (rollback)", ja: "アボート（ロールバック）" },
            def: {
              en: "The failed end of a transaction. The database throws away every write the transaction made, so the app can safely retry it.",
              ja: "トランザクションが失敗して終わることです。データベースはそのトランザクションの書き込みをすべて捨てるので、アプリは安全にやり直せます。",
            },
          },
          {
            term: { en: "ACID", ja: "ACID" },
            def: {
              en: "Atomicity, consistency, isolation and durability, the four guarantees of a transaction. Databases differ in what exactly they promise for each letter.",
              ja: "原子性、一貫性、分離性、永続性の頭文字で、トランザクションの4つの保証です。それぞれの文字で何を約束するかは、データベースごとにちがいます。",
            },
          },
          {
            term: { en: "Invariant", ja: "不変条件" },
            def: {
              en: "A rule about the data that must always hold, such as \"the two accounts hold $1,000 in total\".",
              ja: "データについて、いつも成り立っていなければならないルールです。たとえば「2つの口座の合計は1,000ドル」です。",
            },
          },
          {
            term: { en: "Race condition", ja: "競合状態（レースコンディション）" },
            def: {
              en: "A bug that appears only when two clients touch the same data at nearly the same moment, so the result depends on timing.",
              ja: "2つのクライアントがほぼ同時に同じデータにふれたときだけ現れるバグです。結果がタイミングしだいで変わります。",
            },
          },
          {
            term: { en: "Isolation level", ja: "分離レベル" },
            def: {
              en: "How strictly a database keeps concurrent transactions apart. Weaker levels run faster but let some race conditions through.",
              ja: "同時に動くトランザクションを、データベースがどれだけ厳しく分けるかの度合いです。弱いレベルほど速く動きますが、一部の競合状態を通してしまいます。",
            },
          },
          {
            term: { en: "Serializable", ja: "直列化可能（シリアライザブル）" },
            def: {
              en: "The strongest isolation level. The result is the same as if the transactions had run one at a time, in some order.",
              ja: "いちばん強い分離レベルです。結果が、トランザクションを何かの順番で1つずつ実行した場合と同じになります。",
            },
          },
        ]}
      />

      <h2>
        <T en="How it works" ja="しくみ" />
      </h2>
      <p>
        <T
          en={
            <>
              How does a database undo half a transaction after a crash? Before it changes the data, it appends every change
              to a log on disk, the kind of log the Storage and retrieval lesson described (p. 230). The commit is one more
              entry in that log. When the machine restarts, the database reads the log. It keeps the writes of transactions
              whose commit entry is there and throws away the rest. This demo shrinks recovery to that one rule.
            </>
          }
          ja={
            <>
              クラッシュのあと、データベースはどうやって途中までのトランザクションを取り消すのでしょう。データを変える前に、すべての変更をディスク上のログに書き足しておきます。「ストレージと検索」のレッスンで出てきたログです（230ページ）。コミットも、そのログの1行です。マシンが再起動すると、データベースはログを読み、コミットの行があるトランザクションの書き込みだけを残して、ほかは捨てます。このデモでは、復旧をこの1つのルールにまで小さくしています。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Pull the plug", ja: "電源を抜く" }}
        hint={{
          en: "Step through the transfer and pull the plug between the two writes. Then switch to two separate writes and pull it at the same point.",
          ja: "振り込みを1ステップずつ進め、2回の書き込みのあいだで電源を抜いてみましょう。次に「別々の2回の書き込み」に切りかえて、同じところで抜いてみましょう。",
        }}
      >
        <Crash />
      </Stage>
      <RealPhotos ids={["transactions-atm"]} />
      <Callout kind="fact">
        <p>
          <T
            en={
              <>
                An abort makes a retry safe for the database, and only for the database. If the transaction also sent an
                email, the retry sends it again. If the network drops the database's reply to a commit, the app cannot tell
                whether the transaction committed, and a retry may run it twice (p. 232).
              </>
            }
            ja={
              <>
                アボートのおかげで安全にやり直せるのは、データベースの中だけです。トランザクションがメールも送っていたら、やり直すとメールがもう一度送られます。コミットへの返事がネットワークで消えると、アプリにはコミットできたかどうかがわからず、やり直すと2回実行されるかもしれません（232ページ）。
              </>
            }
          />
        </p>
      </Callout>

      <p>
        <T
          en={
            <>
              Crashes are one danger. The other is two clients at once. Two transactions that touch different rows can run
              side by side safely. Trouble starts when one reads or writes a row that another is changing (p. 233). Running
              one transaction at a time would avoid all of it, but most databases overlap transactions for speed. They offer a
              choice of isolation levels instead, and each level stops some race conditions and allows others (p. 233).
            </>
          }
          ja={
            <>
              クラッシュは危険の1つです。もう1つは、2つのクライアントが同時に動くことです。別々の行にふれる2つのトランザクションなら、並べて動かしても安全です。困るのは、別のトランザクションが変えている最中の行を、読んだり書いたりするときです（233ページ）。トランザクションを1つずつ実行すればすべて避けられますが、多くのデータベースは速さのためにトランザクションを重ねて動かします。そのかわりに分離レベルを選べるようにしていて、レベルごとに防げる競合状態と防げない競合状態があります（233ページ）。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              <strong>Read committed</strong> rules out two things (p. 234). A <strong>dirty read</strong> is reading another
              transaction's write before it commits. A <strong>dirty write</strong> is overwriting that write before it
              commits. If Alice and Bob buy the same used car at once, dirty writes could give Bob the car and Alice the
              invoice (p. 235). Read committed is the default in PostgreSQL, Oracle and SQL Server (p. 236).{" "}
              <strong>Read uncommitted</strong> is weaker still, because it allows dirty reads (p. 234).
            </>
          }
          ja={
            <>
              <strong>リードコミッテッド</strong>
              は、2つのことを禁止します（234ページ）。
              <strong>ダーティリード</strong>は、別のトランザクションの書き込みを、コミット前に読むことです。
              <strong>ダーティライト</strong>
              は、その書き込みをコミット前に上書きすることです。アリスとボブが同じ中古車を同時に買うと、ダーティライトのせいで、車はボブに、請求書はアリスに行くことがあります（235ページ）。リードコミッテッドは、PostgreSQL、Oracle、SQL Serverの標準の設定です（236ページ）。
              <strong>リードアンコミッテッド</strong>はさらに弱く、ダーティリードを許します（234ページ）。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Read committed still allows <strong>read skew</strong>. Alice reads account 1 before the transfer and account 2
              after it, and sees $900 (p. 237). <strong>Snapshot isolation</strong> fixes this. Each transaction reads from a
              snapshot, a frozen view of the data that had committed when it started (p. 238). The database keeps several
              versions of each row, so old snapshots stay readable. This is <strong>MVCC</strong>, multi-version concurrency
              control (p. 239). PostgreSQL and MySQL call this level "repeatable read", and Oracle calls it "serializable"
              (p. 242).
            </>
          }
          ja={
            <>
              リードコミッテッドでも、<strong>読み取りスキュー</strong>
              は起こります。アリスが口座1を振り込みの前に、口座2を後に読むと、900ドルに見えます（237ページ）。これを直すのが
              <strong>スナップショット分離</strong>
              です。各トランザクションは、始まった時点でコミット済みだったデータを凍らせた「スナップショット」から読みます（238ページ）。古いスナップショットも読めるように、データベースは1つの行の版をいくつも持っておきます。これを
              <strong>MVCC</strong>
              （多版同時実行制御）といいます（239ページ）。PostgreSQLとMySQLはこのレベルを「リピータブルリード」、Oracleは「シリアライザブル」とよんでいます（242ページ）。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Two problems remain. A <strong>lost update</strong> happens when two transactions each read a value, change it
              and write it back, so the second write erases the first (p. 243). PostgreSQL's repeatable read notices this and
              aborts one of them, and MySQL's does not (p. 245). <strong>Write skew</strong> happens when two transactions
              read the same rows, decide something, and then write different rows. The book's example is two doctors who both
              leave a shift that needs at least one of them (p. 246). When the decision rests on a search for rows that do not
              exist yet, such as bookings of a meeting room, the new row that changes the other's search result is called a{" "}
              <strong>phantom</strong> (p. 250).
            </>
          }
          ja={
            <>
              まだ2つの問題が残ります。<strong>更新の消失（ロストアップデート）</strong>
              は、2つのトランザクションがそれぞれ値を読み、変えて、書き戻すときに起こります。2つめの書き込みが1つめを消してしまいます（243ページ）。PostgreSQLのリピータブルリードはこれに気づいて片方をアボートしますが、MySQLのものは気づきません（245ページ）。
              <strong>書き込みスキュー</strong>
              は、2つのトランザクションが同じ行を読んで判断し、それぞれ別の行に書くときに起こります。本書の例は、少なくとも1人は必要な当直から、医師が2人とも抜けてしまう場面です（246ページ）。判断のもとが、まだ存在しない行の検索（会議室の予約など）のとき、相手の検索結果を変えてしまう新しい行を
              <strong>ファントム</strong>とよびます（250ページ）。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Only <strong>serializable</strong> isolation stops all of these (p. 251). Databases build it in three ways.
              VoltDB and Redis literally run one transaction at a time, on one CPU core (p. 253).{" "}
              <strong>Two-phase locking</strong> (2PL) makes every read take a shared lock and every write take an exclusive
              lock, and keeps both until the end of the transaction, so readers and writers wait for each other (p. 257). Two
              transactions that each wait for the other are in a <strong>deadlock</strong>, and the database aborts one of
              them (p. 258). <strong>Serializable snapshot isolation</strong> (SSI) lets transactions run on snapshots without
              waiting. At commit, it aborts a transaction that read data another transaction has since changed and committed
              (p. 261).
            </>
          }
          ja={
            <>
              これらをすべて防げるのは、<strong>直列化可能（シリアライザブル）</strong>
              な分離だけです（251ページ）。作り方は3通りあります。VoltDBとRedisは、本当に1つずつ、1つのCPUコアでトランザクションを実行します（253ページ）。
              <strong>2相ロック</strong>
              （2PL）は、読み取りに共有ロック、書き込みに排他ロックをとらせ、どちらもトランザクションの終わりまで持たせます。だから読む側と書く側がおたがいを待ちます（257ページ）。2つのトランザクションがたがいに相手を待つ状態を
              <strong>デッドロック</strong>
              といい、データベースは片方をアボートします（258ページ）。
              <strong>直列化可能スナップショット分離</strong>
              （SSI）は、トランザクションを待たせずにスナップショットの上で進めます。そしてコミットのときに、読んだデータがそのあいだに別のトランザクションに変えられてコミットされていたら、アボートします（261ページ）。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Two transactions at once", ja: "2つのトランザクションを同時に" }}
        hint={{
          en: "Pick a scenario and a level, then press the two Next step buttons in any order and try to break the rule. Switch to a serializable level and replay the same order. Drag the scene to turn it.",
          ja: "場面と分離レベルを選び、2つの「次へ」ボタンを好きな順に押して、ルールを破ってみましょう。直列化可能なレベルに切りかえると、同じ順番がもう一度再生されます。場面はドラッグで回せます。",
        }}
      >
        <Interleave />
        <p className="tx-note">
          <T
            en="This demo simplifies. Real databases look for a deadlock only after a lock wait passes a timeout, and PostgreSQL's SSI aborts fewer transactions than this check does (pp. 258, 265). Snapshot isolation here behaves like PostgreSQL's. MySQL's would let the lost update through (p. 245)."
            ja="このデモは単純にしてあります。本物のデータベースは、ロック待ちが一定時間を超えてからデッドロックを探します。PostgreSQLのSSIは、このデモのチェックよりアボートが少なくなります（258、265ページ）。ここのスナップショット分離はPostgreSQLと同じ動きです。MySQLなら、更新の消失を見逃します（245ページ）。"
          />
        </p>
      </Stage>
      <Callout kind="idea">
        <p>
          <T
            en={
              <>
                Two-phase locking is not two-phase commit. 2PL keeps transactions apart on one database.{" "}
                <Term def={GLOSSARY.transactions_twoPhaseCommit}>Two-phase commit</Term> gets several machines to commit one
                transaction together, and the Consistency and consensus lesson covers it (p. 257).
              </>
            }
            ja={
              <>
                2相ロックと2相コミットは別のものです。2PLは、1つのデータベースの中でトランザクションどうしを分けます。
                <Term def={GLOSSARY.transactions_twoPhaseCommit}>2相コミット</Term>
                は、何台ものマシンに1つのトランザクションをそろってコミットさせるもので、「一貫性と合意」のレッスンで扱います（257ページ）。
              </>
            }
          />
        </p>
      </Callout>
      <RealPhotos ids={["transactions-pager"]} />

      <h2>
        <T en="How to measure it" ja="測り方" />
      </h2>
      <p>
        <T
          en={
            <>
              Isolation has a cost. A serializable database pays with transactions that wait for locks, or that abort and run
              again. A weak level costs nothing at first, but it lets race conditions corrupt the data. You can put numbers on
              both costs.
            </>
          }
          ja={
            <>
              分離にはコストがかかります。直列化可能なデータベースは、ロックを待つトランザクションや、アボートしてやり直すトランザクションという形で払います。弱いレベルは最初はコストがかかりませんが、競合状態がデータを壊すのを許してしまいます。どちらのコストも数字で測れます。
            </>
          }
        />
      </p>
      <Metrics
        rows={[
          {
            name: { en: "Abort rate", ja: "アボート率" },
            how: {
              en: (
                <>
                  Rolled-back transactions ÷ all transactions. PostgreSQL counts both in the <code>xact_commit</code> and{" "}
                  <code>xact_rollback</code> columns of <code>pg_stat_database</code>. An abort for isolation reaches the app
                  as error code <code>40001</code>, which means "retry".
                </>
              ),
              ja: (
                <>
                  ロールバックしたトランザクション数 ÷ 全トランザクション数です。PostgreSQLは、<code>pg_stat_database</code>の
                  <code>xact_commit</code>列と<code>xact_rollback</code>列に両方を数えています。分離のためのアボートは、「やり直してください」という意味のエラーコード
                  <code>40001</code>としてアプリに届きます。
                </>
              ),
            },
            example: {
              en: "On the RUBiS auction benchmark, PostgreSQL 9.1 aborted 0.004% of transactions under snapshot isolation, 0.03% under SSI and 0.76% under 2PL (Ports and Grittner, VLDB 2012).",
              ja: "オークションサイトをまねたベンチマークRUBiSで、PostgreSQL 9.1がアボートしたトランザクションは、スナップショット分離で0.004%、SSIで0.03%、2PLで0.76%でした（Ports、Grittner、VLDB 2012）。",
            },
          },
          {
            name: { en: "Throughput", ja: "スループット" },
            how: {
              en: (
                <>
                  Committed transactions per second, the throughput of the Reliable, scalable, maintainable lesson.{" "}
                  <code>pgbench</code> prints it as tps.
                </>
              ),
              ja: (
                <>
                  1秒あたりにコミットされたトランザクションの数で、「信頼性・スケーラビリティ・保守性」のレッスンのスループットです。
                  <code>pgbench</code>はtpsとして表示します。
                </>
              ),
            },
            example: {
              en: "The same benchmark served 435 requests per second under snapshot isolation, 422 under SSI and 208 under 2PL (Ports and Grittner, 2012).",
              ja: "同じベンチマークで、1秒あたりの処理件数はスナップショット分離で435、SSIで422、2PLで208でした（Ports、Grittner、2012）。",
            },
          },
          {
            name: { en: "Lock waits and deadlocks", ja: "ロック待ちとデッドロック" },
            how: {
              en: (
                <>
                  Rows of <code>pg_locks</code> with <code>granted = false</code> are waiting right now. The{" "}
                  <code>deadlocks</code> column of <code>pg_stat_database</code> counts the deadlocks found so far.
                </>
              ),
              ja: (
                <>
                  <code>pg_locks</code>で<code>granted = false</code>の行が、いま待っているロックです。<code>pg_stat_database</code>の
                  <code>deadlocks</code>列は、これまでに見つかったデッドロックの数です。
                </>
              ),
            },
            example: {
              en: "PostgreSQL lets a transaction wait 1 second by default, its deadlock_timeout, before it checks for a deadlock (PostgreSQL documentation).",
              ja: "PostgreSQLは、標準では1秒（deadlock_timeout）待ってから、デッドロックかどうかを調べます（PostgreSQLのドキュメント）。",
            },
          },
          {
            name: { en: "Anomalies a test finds", ja: "テストで見つかる異常" },
            how: {
              en: "Run transactions in chosen or random orders and check the results, as the stage above does. Hermitage runs fixed orders. Jepsen's checker, Elle, searches the history of a random run for cycles of transactions that depend on each other.",
              ja: "上のステージのように、トランザクションを決めた順番やランダムな順番で動かし、結果を調べます。Hermitageは決まった順番で動かします。JepsenのチェッカーElleは、ランダムな実行の履歴から、たがいに依存し合うトランザクションの輪を探します。",
            },
            example: {
              en: "Jepsen found about 140 write-skew-type cycles (G2-item) per minute under PostgreSQL 12.3's repeatable read, and 6 in a two-minute run under serializable, where none should exist (Jepsen, June 2020).",
              ja: "Jepsenは、PostgreSQL 12.3のリピータブルリードで、書き込みスキューの仲間の輪（G2-item）を1分あたり約140個見つけました。直列化可能でも、本来ゼロのはずが2分の実行で6個見つかりました（Jepsen、2020年6月）。",
            },
          },
        ]}
      />
      <Stage
        title={{ en: "A load test", ja: "負荷テスト" }}
        hint={{
          en: "Add clients and shrink the number of rows they share. Watch which cost grows at each level.",
          ja: "クライアントを増やし、共有する行の数を減らしてみましょう。レベルごとに、どのコストがふくらむかを見てください。",
        }}
      >
        <LoadTest />
        <p className="tx-note">
          <T
            en="A toy load. Each operation takes 1 ms, each transaction reads 2 rows and adds 1 to one of them, and an aborted client waits a random, growing time before it retries (p. 232). Its SSI aborts on every stale read, so it aborts more often than PostgreSQL would."
            ja="おもちゃの負荷です。1回の操作に1 msかかり、各トランザクションは2行を読んで、片方に1を足します。アボートしたクライアントは、ランダムで少しずつ長くなる時間を待ってからやり直します（232ページ）。このSSIは古い読み取りがあれば必ずアボートするので、PostgreSQLよりアボートが多くなります。"
          />
        </p>
      </Stage>

      <h2>
        <T en="In real life" ja="本物を見てみよう" />
      </h2>
      <p>
        <T
          en={
            <>
              <strong>Bitcoin exchanges, March 2014.</strong> On March 2, an attacker sent thousands of simultaneous transfer
              requests to the Flexcoin exchange. Each request checked the balance before the others had subtracted from it, so
              the attacker could send the same coins again and again until the sending account was overdrawn. Flexcoin lost
              all the bitcoins it held and shut down.
              Two days later, the owner of Poloniex reported that about 12.3% of its bitcoins had gone the same way, through
              withdrawals sent at practically the same instant. Both are the lost update pattern: read a balance, decide,
              write. In 2017, Todd Warszawski and Peter Bailis tested 12 e-commerce applications that run over 2 million
              websites and found 22 attacks of this kind, such as spending one gift card many times (ACIDRain, SIGMOD 2017;
              book p. 233).
            </>
          }
          ja={
            <>
              <strong>ビットコイン取引所、2014年3月。</strong>
              3月2日、攻撃者がFlexcoinという取引所に、送金のリクエストを何千件も同時に送りました。どのリクエストも、ほかのリクエストが残高を減らす前に残高を確かめたので、攻撃者は送金元の口座がマイナスになるまで、同じコインを何度も送れました。Flexcoinは持っていたビットコインをすべて失い、閉鎖しました。その2日後、Poloniexの運営者が、ほぼ同じ瞬間に送られた引き出しによって、ビットコインの約12.3%を同じように盗まれたと報告しました。どちらも「残高を読み、判断し、書く」という更新の消失のパターンです。2017年、トッド・ワルシャフスキとピーター・ベイリスは、合わせて200万以上のウェブサイトで使われている12のネットショップ用ソフトを調べ、この種の攻撃を22個見つけました。1枚のギフトカードを何度も使える、といったものです（ACIDRain、SIGMOD 2017。本書233ページ）。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              <strong>PostgreSQL's serializable level, 2011 to 2020.</strong> Until 2011, asking PostgreSQL for serializable
              gave snapshot isolation. Version 9.1, released on September 12, 2011, made it truly serializable with SSI (p.
              261). On the RUBiS benchmark, SSI served 422 requests per second against 435 for snapshot isolation, and 2PL
              managed 208, slowed by lock waits and the occasional deadlock (Ports and Grittner, VLDB 2012). The code still had
              a bug. In June 2020, Jepsen's random tests caught PostgreSQL 12.3's serializable level allowing write skew on
              newly inserted rows, and the developers patched it for the August 2020 releases.
            </>
          }
          ja={
            <>
              <strong>PostgreSQLの直列化可能レベル、2011年から2020年。</strong>
              2011年まで、PostgreSQLに直列化可能を頼むと、実際にはスナップショット分離になっていました。2011年9月12日に出たバージョン9.1で、SSIによって本当に直列化可能になりました（261ページ）。RUBiSベンチマークでは、スナップショット分離の毎秒435件に対して、SSIは422件を処理しました。2PLは、ロック待ちとときどき起こるデッドロックのせいで、208件にとどまりました（Ports、Grittner、VLDB 2012）。それでもコードにはバグがありました。2020年6月、Jepsenのランダムなテストが、PostgreSQL 12.3の直列化可能レベルで、新しく挿入された行について書き込みスキューが起こるのを見つけ、開発者は2020年8月のリリースで修正しました。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              <strong>The Hermitage tests, 2014.</strong> In November 2014, Martin Kleppmann published Hermitage, a set of
              tests that runs the same race conditions against several databases. Its table now checks 10 kinds of anomaly. It
              showed that the name of a level does not tell you what it prevents. Oracle's "serializable" allows write skew,
              because it is really snapshot isolation. MySQL's default, "repeatable read", allows lost updates, while
              PostgreSQL's "repeatable read" stops them. IBM DB2 uses "repeatable read" to mean serializable (p. 242).
            </>
          }
          ja={
            <>
              <strong>Hermitageのテスト、2014年。</strong>
              2014年11月、マーティン・クレップマンは、同じ競合状態をいくつものデータベースで起こすテスト集Hermitageを公開しました。いまの結果表は10種類の異常を調べています。そこからわかったのは、レベルの名前を見ても、何を防ぐのかはわからないということです。Oracleの「シリアライザブル」は実はスナップショット分離なので、書き込みスキューを許します。MySQLの標準の「リピータブルリード」は更新の消失を許しますが、PostgreSQLの「リピータブルリード」は防ぎます。IBMのDB2は「リピータブルリード」を直列化可能の意味で使っています（242ページ）。
            </>
          }
        />
      </p>
      <RealPhotos ids={["transactions-kleppmann"]} />
    </MotionConfig>
  );
}
