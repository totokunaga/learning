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
              A bank app moves $100 from account 2 to account 1. Each account starts with $500, so together they hold
              $1,000. The move takes two writes. First the app takes $100 from account 2, then it adds $100 to account 1.
              If the server crashes between the two writes, $100 is gone. If another request reads both accounts between
              the writes, it sees $900 instead of $1,000.
            </>
          }
          ja={
            <>
              銀行のアプリが、口座2から口座1へ100ドルを移します。どちらの口座にも最初は500ドルずつ、合わせて1,000ドルあります。書き込みは2回です。まず口座2から100ドルを引き、次に口座1に100ドルを足します。2回の書き込みのあいだにサーバーが落ちると、100ドルが消えます。そのあいだに別のリクエストが両方の口座を読むと、合計は1,000ドルではなく900ドルに見えます。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              A <strong>transaction</strong> groups several reads and writes into one unit. Either all of its writes take
              effect, which is called a <strong>commit</strong>, or none of them do, which is called an{" "}
              <strong>abort</strong>. After an abort, the app can run the transaction again without doing half of it twice.
              IBM's System R introduced this style of transaction in 1975, and MySQL, PostgreSQL, Oracle and SQL Server still
              work much the same way.
            </>
          }
          ja={
            <>
              <strong>トランザクション</strong>
              は、いくつかの読み書きを1つのまとまりにします。書き込みは、全部反映されるか、1つも反映されないかのどちらかです。全部反映されることを
              <strong>コミット</strong>、1つも反映されないことを<strong>アボート</strong>
              といいます。アボートしたあとは、半分だけ二重に実行してしまう心配なしに、アプリがもう一度実行できます。この形のトランザクションは1975年にIBMのSystem Rが始めたもので、MySQL、PostgreSQL、Oracle、SQL Serverもほぼ同じしくみで動いています。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              The four guarantees of a transaction go by the name <strong>ACID</strong>, which Theo Härder and Andreas
              Reuter coined in 1983. <strong>Atomicity</strong> means that a transaction that fails partway leaves no trace.
              Martin Kleppmann, the author of Designing Data-Intensive Applications, suggests that "abortability" would have
              been a better word. <strong>Consistency</strong> means that the data keeps obeying the app's rules. Such a rule
              is called an invariant, such as the rule that the two accounts above always hold $1,000 in total. Only the app knows those rules, so this letter is really the
              app's job. <strong>Isolation</strong> means that transactions running at the same time do not interfere with
              each other. <strong>Durability</strong> means that a committed write survives a crash, because the database
              first stored it on disk or copied it to other machines, as in the Replication lesson.
            </>
          }
          ja={
            <>
              トランザクションの4つの保証を、まとめて<strong>ACID</strong>
              と呼びます。1983年にテオ・ヘルダーとアンドレアス・ロイターが名づけました。
              <strong>原子性</strong>
              （Atomicity）は、途中で失敗したトランザクションが何も残さないことです。『データ指向アプリケーションデザイン』の著者マーティン・クレップマンは、「アボート可能性」と呼ぶほうがよかったと書いています。
              <strong>一貫性</strong>
              （Consistency）は、データがアプリのルールを守り続けることです。このようなルールを不変条件と呼びます。たとえば「上の2つの口座の合計は、いつも1,000ドル」というルールです。そのルールを知っているのはアプリだけなので、Cが表す保証は、本当はアプリの仕事です。
              <strong>分離性</strong>（Isolation）は、同時に動くトランザクションどうしが邪魔し合わないことです。
              <strong>永続性</strong>
              （Durability）は、コミットした書き込みがクラッシュしても残ることです。データベースは、先にディスクへ保存するか、「レプリケーション」のレッスンのように別のマシンへコピーしてから、コミットを伝えます。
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
              en: "How strictly a database keeps apart transactions that run at the same time. Weaker levels run faster but let some race conditions through.",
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
              to a log on disk, the kind of log the Storage and retrieval lesson described. The commit is one more entry in
              that log. When the machine restarts, the database reads the log. It keeps the writes of transactions whose
              commit entry is there and throws away the rest. Real recovery has more steps, but this demo uses only that one
              rule.
            </>
          }
          ja={
            <>
              クラッシュのあと、データベースはどうやって途中までのトランザクションを取り消すのでしょう。データを変える前に、すべての変更をディスク上のログに書き足しておきます。「ストレージと検索」のレッスンで出てきたログです。コミットも、そのログの1行です。マシンが再起動すると、データベースはログを読み、コミットの行があるトランザクションの書き込みだけを残して、ほかは捨てます。本物の復旧にはもっと手順がありますが、このデモではこの1つのルールだけを使います。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Pull the plug", ja: "電源を抜く" }}
        hint={{
          en: "Press Next step once, then Pull the plug. The restart undoes the half-done transfer, because the log has no commit for it. Then press Start over, switch to Two separate writes, press Next step twice, and pull the plug. Watch $100 vanish.",
          ja: "「次へ」を1回押してから、「電源を抜く」を押しましょう。ログにコミットがないので、再起動すると途中までの振り込みが取り消されます。次に「最初から」を押して「別々の2回の書き込み」に切りかえ、「次へ」を2回押してから電源を抜きます。100ドルが消えるのを見てください。",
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
                whether the transaction committed, and a retry may run it twice.
              </>
            }
            ja={
              <>
                アボートのおかげで安全にやり直せるのは、データベースの中だけです。トランザクションがメールも送っていたら、やり直すとメールがもう一度送られます。コミットへの返事がネットワークで消えると、アプリにはコミットできたかどうかがわからず、やり直すと2回実行されるかもしれません。
              </>
            }
          />
        </p>
      </Callout>

      <p>
        <T
          en={
            <>
              Crashes are one danger. The other is two clients working at the same time. Two transactions that touch
              different rows can run side by side safely. Trouble starts when one reads or writes a row that another is
              changing. Running one transaction at a time would avoid all of it, but most databases run transactions at the
              same time for speed. Instead, they offer a choice of isolation levels. Each level stops some race conditions
              and allows others.
            </>
          }
          ja={
            <>
              クラッシュは危険の1つです。もう1つは、2つのクライアントが同時に動くことです。別々の行にふれる2つのトランザクションなら、並べて動かしても安全です。困るのは、別のトランザクションが変えている最中の行を、読んだり書いたりするときです。トランザクションを1つずつ実行すればすべて避けられますが、多くのデータベースは速さのためにトランザクションを同時に動かします。そのかわりに分離レベルを選べるようにしていて、レベルごとに防げる競合状態と防げない競合状態があります。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              <strong>Read committed</strong> rules out two things. A <strong>dirty read</strong> is reading another
              transaction's write before it commits. A <strong>dirty write</strong> is overwriting that write before it
              commits. Here is why dirty writes are bad. Alice and Bob try to buy the same used car at the same time. Each
              purchase takes two writes, one to the car's listing to name the buyer and one to the bill. With dirty
              writes, Bob's write to the listing can overwrite Alice's, while Alice's write to the bill overwrites Bob's.
              Bob gets the car and Alice gets the bill. Read committed is the default in PostgreSQL, Oracle and SQL Server.{" "}
              <strong>Read uncommitted</strong> is weaker still, because it allows dirty reads.
            </>
          }
          ja={
            <>
              <strong>リードコミッテッド</strong>
              （read committed）は、名前のとおりコミット済みのデータだけを読むレベルで、2つのことを禁止します。
              <strong>ダーティリード</strong>は、別のトランザクションの書き込みを、コミット前に読むことです。
              <strong>ダーティライト</strong>
              は、その書き込みをコミット前に上書きすることです。ダーティライトが困る例を見ましょう。アリスとボブが、同じ中古車を同時に買おうとします。買うには書き込みが2回必要です。出品情報に買い手の名前を書くことと、請求書を書くことです。ダーティライトを許すと、出品情報ではボブの書き込みがアリスのものを上書きし、請求書ではアリスの書き込みがボブのものを上書きすることがあります。すると、車はボブのものになり、請求書はアリスに届きます。リードコミッテッドは、PostgreSQL、Oracle、SQL Serverの標準の設定です。
              <strong>リードアンコミッテッド</strong>（read uncommitted）はさらに弱く、ダーティリードを許します。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Read committed still allows <strong>read skew</strong>. Say Alice owns the two accounts from the start of this
              lesson, with $500 in each. She reads account 1 before the transfer and sees $500. She reads account 2 after
              the transfer took $100 from it and sees $400. Her total looks like $900. <strong>Snapshot isolation</strong>{" "}
              fixes this. Each transaction reads from a snapshot, a frozen view of the data that had committed when the
              transaction started. The database keeps several versions of each row, so old snapshots stay readable. This is{" "}
              <strong>MVCC</strong>, multi-version concurrency control, where concurrency means several things running at the
              same time. PostgreSQL and MySQL call this level "repeatable read", and Oracle calls it "serializable".
            </>
          }
          ja={
            <>
              リードコミッテッドでも、<strong>読み取りスキュー</strong>
              は起こります。最初に出てきた2つの口座を、アリスが持っているとします。どちらも500ドルです。アリスは、振り込みの前に口座1を読んで500ドルを見ます。振り込みで100ドル引かれたあとに口座2を読んで、400ドルを見ます。合計は900ドルに見えます。これを直すのが
              <strong>スナップショット分離</strong>
              です。各トランザクションは、始まった時点でコミット済みだったデータを凍らせたもの、つまりスナップショットから読みます。古いスナップショットも読めるように、データベースは1つの行の版をいくつも持っておきます。これを
              <strong>MVCC</strong>
              （multi-version concurrency control、多版同時実行制御）といいます。PostgreSQLとMySQLはこのレベルを「リピータブルリード」、Oracleは「シリアライザブル」と呼んでいます。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Two problems remain. A <strong>lost update</strong> happens when two transactions each read a value, change it
              and write it back, so the second write erases the first. Two clients read a counter at 42, each adds 1, and the
              counter ends at 43 instead of 44. PostgreSQL's repeatable read notices this and aborts one of them, but MySQL's
              does not. <strong>Write skew</strong> happens when two transactions read the same rows, make a decision, and
              then write different rows. Kleppmann's example is a hospital that needs at least one doctor on call. Alice and
              Bob are both on call, and both ask to leave at the same time. Each transaction sees 2 doctors on call, so each
              takes its own doctor off. Neither write touches the other's row, yet nobody is left on call.
            </>
          }
          ja={
            <>
              まだ2つの問題が残ります。<strong>更新の消失（ロストアップデート）</strong>
              は、2つのトランザクションがそれぞれ値を読み、変えて、書き戻すときに起こります。2つめの書き込みが1つめを消してしまいます。たとえば、2つのクライアントがカウンターの42を読み、それぞれ1を足すと、カウンターは44ではなく43になります。PostgreSQLのリピータブルリードはこれに気づいて片方をアボートしますが、MySQLのリピータブルリードは気づきません。
              <strong>書き込みスキュー</strong>
              は、2つのトランザクションが同じ行を読んで判断し、それぞれ別の行に書くときに起こります。クレップマンの例は、当直の医師が少なくとも1人は必要な病院です。アリスとボブの2人が当直中で、2人が同時に抜けたいと申し出ます。どちらのトランザクションも当直が2人いるのを見て、それぞれ自分を当直から外します。どちらの書き込みも相手の行にはふれていないのに、当直はだれもいなくなります。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Write skew can also come from rows that do not exist yet. Alice and Bob both try to book the same meeting room
              for noon. Each transaction searches for a noon booking, finds none, and adds one. Each new row would have
              changed the other's search result. A row like that is called a <strong>phantom</strong>.
            </>
          }
          ja={
            <>
              書き込みスキューは、まだ存在しない行からも起こります。アリスとボブが、同じ会議室を正午に予約しようとします。どちらのトランザクションも正午の予約を探し、1件もないので、予約を1件追加します。追加したそれぞれの行は、相手の検索結果を変えるはずのものでした。このような行を
              <strong>ファントム</strong>（幽霊）と呼びます。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Only <strong>serializable</strong> isolation stops all of these. Databases build it in three ways. VoltDB and
              Redis really do run one transaction at a time, on one CPU core. <strong>Two-phase locking</strong> (2PL) uses
              locks. A lock is a note the database attaches to a row, saying which transaction is using it. Every read takes
              a shared lock, which other readers can share. Every write takes an exclusive lock, which only one transaction
              can hold. To stop phantoms, 2PL also locks the search itself, such as "bookings of room 123 at noon", so a
              transaction that would add a matching row has to wait. A transaction keeps its locks until it ends, so readers and writers wait for each other. Two
              transactions that each wait for the other are in a <strong>deadlock</strong>, and the database aborts one of
              them. <strong>Serializable snapshot isolation</strong> (SSI) lets transactions run on snapshots without waiting.
              At commit, it aborts a transaction that read data another transaction has since changed and committed.
            </>
          }
          ja={
            <>
              これらをすべて防げるのは、<strong>直列化可能（シリアライザブル）</strong>
              な分離だけです。作り方は3通りあります。VoltDBとRedisは、本当に1つずつ、1つのCPUコアでトランザクションを実行します。
              <strong>2相ロック</strong>
              （2PL）は、ロックを使います。ロックとは、どのトランザクションがその行を使っているかを示す、行につける札のようなものです。読み取りは共有ロックをとります。共有ロックは、ほかの読み取りと一緒に持てます。書き込みは排他ロックをとります。排他ロックは、1つのトランザクションしか持てません。ファントムを防ぐため、2PLは「123号室の正午の予約」のような検索の条件そのものもロックします。条件に合う行を追加しようとするトランザクションは待たされます。ロックはトランザクションが終わるまで持ち続けるので、読む側と書く側がおたがいを待ちます。2つのトランザクションがたがいに相手を待つ状態を
              <strong>デッドロック</strong>
              といい、データベースは片方をアボートします。
              <strong>直列化可能スナップショット分離</strong>
              （SSI）は、トランザクションを待たせずにスナップショットの上で進めます。そしてコミットのときに、読んだデータがそのあいだに別のトランザクションに変えられてコミットされていたら、アボートします。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Two transactions at once", ja: "2つのトランザクションを同時に" }}
        hint={{
          en: "Start with Counter at Read committed. Press Next step under T1, then under T2, and keep taking turns until both finish. The counter ends at 43, a lost update. Then pick Serializable: 2PL or Serializable: SSI. The same clicks replay, and now one transaction waits or aborts. Try the other scenarios too, and drag the 3D view to turn it.",
          ja: "まず「カウンター」と「リードコミッテッド」のまま、T1の「次へ」、T2の「次へ」と交互に押し、両方が終わるまで続けましょう。カウンターは43で終わります。更新の消失です。次に「直列化可能：2PL」か「直列化可能：SSI」を選ぶと、同じ押し方がもう一度再生され、今度は片方が待つかアボートします。ほかの場面も試しましょう。3Dの図はドラッグで回せます。",
        }}
      >
        <Interleave />
        <p className="tx-note">
          <T
            en="This demo simplifies. Real databases look for a deadlock only after a lock wait passes a timeout, and PostgreSQL's SSI aborts fewer transactions than this check does. Snapshot isolation here behaves like PostgreSQL's. MySQL's would let the lost update through."
            ja="このデモは単純にしてあります。本物のデータベースは、ロック待ちが一定時間を超えてからデッドロックを探します。PostgreSQLのSSIは、このデモのチェックよりアボートが少なくなります。ここのスナップショット分離はPostgreSQLと同じ動きです。MySQLなら、更新の消失を見逃します。"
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
                transaction together, and the Consistency and consensus lesson covers it.
              </>
            }
            ja={
              <>
                2相ロックと2相コミットは別のものです。2PLは、1つのデータベースの中でトランザクションどうしを分けます。
                <Term def={GLOSSARY.transactions_twoPhaseCommit}>2相コミット</Term>
                は、何台ものマシンに1つのトランザクションをそろってコミットさせるもので、「一貫性と合意」のレッスンで扱います。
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
              en: "RUBiS is a benchmark, a fixed test for comparing performance, that imitates an auction site. On it, PostgreSQL 9.1 aborted 0.004% of transactions under snapshot isolation, 0.03% under SSI and 0.76% under 2PL (Ports and Grittner, VLDB 2012).",
              ja: "オークションサイトをまねたベンチマーク（性能を比べるための決まったテスト）RUBiSで、PostgreSQL 9.1がアボートしたトランザクションは、スナップショット分離で0.004%、SSIで0.03%、2PLで0.76%でした（Ports、Grittner、VLDB 2012）。",
            },
          },
          {
            name: { en: "Throughput", ja: "スループット" },
            how: {
              en: (
                <>
                  Committed transactions per second, the throughput of the Reliable, scalable, maintainable lesson.{" "}
                  <code>pgbench</code> prints it as tps, short for transactions per second.
                </>
              ),
              ja: (
                <>
                  1秒あたりにコミットされたトランザクションの数で、「信頼性・スケーラビリティ・保守性」のレッスンのスループットです。
                  <code>pgbench</code>はtps（transactions per second、1秒あたりのトランザクション数）として表示します。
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
              en: "An anomaly is a wrong result that a race condition causes, such as a lost update. Run transactions in chosen or random orders and check the results, as the stage above does. Hermitage, a set of tests that Kleppmann wrote, runs fixed orders. Jepsen, a project that tests databases for such bugs, has a checker called Elle. It searches the history of a random run for cycles of transactions that depend on each other.",
              ja: "異常とは、更新の消失のように、競合状態が引き起こすまちがった結果のことです。上のステージのように、トランザクションを決めた順番やランダムな順番で動かし、結果を調べます。Kleppmannが作ったテスト集Hermitageは、決まった順番で動かします。データベースのこうしたバグを調べるプロジェクトJepsenには、Elleというチェッカーがあります。Elleは、ランダムな実行の履歴から、たがいに依存し合うトランザクションの輪を探します。",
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
          en: "Drag Clients at once to 2 and Rows they share to 100. Every level looks nearly fine. Then drag them to 16 clients and 2 rows, and watch which red bar grows at each level.",
          ja: "「同時に動くクライアント」を2に、「共有する行の数」を100にしましょう。どのレベルもほぼ問題なく見えます。次に、クライアントを16、行を2にして、レベルごとにどの赤い棒がのびるかを見てください。",
        }}
      >
        <LoadTest />
        <p className="tx-note">
          <T
            en="A simplified load. Each operation takes 1 ms, and each transaction reads 2 rows and adds 1 to one of them. An aborted client waits a random time, which grows with each abort in a row, before it retries. This demo's SSI aborts on every stale read, so it aborts more often, and commits fewer per second, than PostgreSQL would."
            ja="簡単にした負荷です。1回の操作に1 msかかり、各トランザクションは2行を読んで、片方に1を足します。アボートしたクライアントは、ランダムな時間を待ってからやり直します。待つ時間は、アボートが続くたびに長くなります。このデモのSSIは古い読み取りがあれば必ずアボートするので、PostgreSQLよりアボートが多く、1秒あたりのコミット数も少なくなります。"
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
              <strong>Bitcoin exchanges, March 2014.</strong> On March 2, an attacker sent thousands of transfer requests at
              the same moment to the Flexcoin exchange. Each request checked the balance before the others had subtracted from
              it, so the attacker could send the same coins again and again until the sending account went below zero. Flexcoin lost
              all the bitcoins in its online wallet and shut down.
              Two days later, the owner of Poloniex reported that about 12.3% of its bitcoins had gone the same way, through
              withdrawals sent at practically the same instant. Both are the lost update pattern: read a balance, decide,
              write. In 2017, Todd Warszawski and Peter Bailis tested 12 online shop applications that run over 2 million
              websites and found 22 attacks of this kind, such as spending one gift card many times (ACIDRain, SIGMOD 2017).
            </>
          }
          ja={
            <>
              <strong>ビットコイン取引所、2014年3月。</strong>
              3月2日、攻撃者がFlexcoinという取引所に、送金のリクエストを何千件も同時に送りました。どのリクエストも、ほかのリクエストが残高を減らす前に残高を確かめたので、攻撃者は送金元の口座がマイナスになるまで、同じコインを何度も送れました。Flexcoinはオンラインのウォレット（財布）にあったビットコインをすべて失い、閉鎖しました。その2日後、Poloniexの運営者が、ほぼ同じ瞬間に送られた引き出しによって、ビットコインの約12.3%を同じように盗まれたと報告しました。どちらも「残高を読み、判断し、書く」という更新の消失のパターンです。2017年、トッド・ワルシャフスキとピーター・ベイリスは、合わせて200万以上のウェブサイトで使われている12のネットショップ用ソフトを調べ、この種の攻撃を22個見つけました。1枚のギフトカードを何度も使える、といったものです（ACIDRain、SIGMOD 2017）。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              <strong>PostgreSQL's serializable level, 2011 to 2020.</strong> Until 2011, asking PostgreSQL for serializable
              gave snapshot isolation. Version 9.1, released on September 12, 2011, made it truly serializable with SSI. On the RUBiS benchmark, SSI served 422 requests per second against 435 for snapshot isolation, and 2PL
              managed 208, slowed by lock waits and the occasional deadlock (Ports and Grittner, VLDB 2012). The code still had
              a bug. In June 2020, Jepsen's random tests caught PostgreSQL 12.3's serializable level allowing write skew on
              newly inserted rows, and the developers patched it for the August 2020 releases.
            </>
          }
          ja={
            <>
              <strong>PostgreSQLの直列化可能レベル、2011年から2020年。</strong>
              2011年まで、PostgreSQLに直列化可能を頼むと、実際にはスナップショット分離になっていました。2011年9月12日に出たバージョン9.1で、SSIによって本当に直列化可能になりました。RUBiSベンチマークでは、スナップショット分離の毎秒435件に対して、SSIは422件を処理しました。2PLは、ロック待ちとときどき起こるデッドロックのせいで、208件にとどまりました（Ports、Grittner、VLDB 2012）。それでもコードにはバグがありました。2020年6月、Jepsenのランダムなテストが、PostgreSQL 12.3の直列化可能レベルで、新しく挿入された行について書き込みスキューが起こるのを見つけ、開発者は2020年8月のリリースで修正しました。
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
              PostgreSQL's "repeatable read" stops them. IBM DB2 uses "repeatable read" to mean serializable.
            </>
          }
          ja={
            <>
              <strong>Hermitageのテスト、2014年。</strong>
              2014年11月、マーティン・クレップマンは、同じ競合状態をいくつものデータベースで起こすテスト集Hermitageを公開しました。いまの結果表は10種類の異常を調べています。そこからわかったのは、レベルの名前を見ても、何を防ぐのかはわからないということです。Oracleの「シリアライザブル」は実はスナップショット分離なので、書き込みスキューを許します。MySQLの標準の「リピータブルリード」は更新の消失を許しますが、PostgreSQLの「リピータブルリード」は防ぎます。IBMのDB2は「リピータブルリード」を直列化可能の意味で使っています。
            </>
          }
        />
      </p>
      <RealPhotos ids={["transactions-kleppmann"]} />
    </MotionConfig>
  );
}
