import { MotionConfig } from "motion/react";
import { Callout, KeyTerms, Metrics, Stage } from "../../components/ui";
import { RealPhotos } from "../../components/RealPhotos";
import { T } from "../../i18n";
import { AliceBob } from "./consensus/AliceBob";
import { CommitTime } from "./consensus/CommitTime";
import { ElectionRing } from "./consensus/ElectionRing";
import "./Consensus.css";

export default function ConsensusLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        <T
          en={
            <>
              The replication lesson put copies of the same data on several machines, and the last lesson showed that a
              node can't even tell whether the others are alive. Yet a cluster often needs one answer that every node
              accepts. Which node is the leader? Did this transaction commit? Who got the last seat on the flight? This
              lesson shows how a group of unreliable machines can agree, and what the agreement costs.
            </>
          }
          ja={
            <>
              「レプリケーション」のレッスンでは、同じデータのコピーを何台ものマシンに置きました。「分散システムの難しさ」のレッスンでは、ほかのノードが生きているかどうかさえ確かめられないことを見ました。それでもクラスタには、すべてのノードが受け入れる1つの答えが必要な場面がよくあります。リーダーはどのノードか。このトランザクションはコミットされたか。飛行機の最後の1席はだれのものか。このレッスンでは、当てにならないマシンの集まりがどうやって合意するのか、そしてその合意にどんな代償があるのかを見ていきます。
            </>
          }
        />
      </p>

      <h2>
        <T en="One copy, or many?" ja="コピーは1つか、たくさんか" />
      </h2>
      <p>
        <T
          en={
            <>
              On 13 July 2014, Germany beat Argentina 1 to 0 in the football World Cup final. Picture Alice and Bob in
              the same room, both refreshing a sports site on their phones. Alice's request reaches an up-to-date
              replica, so she sees the final score and shouts it out. Bob refreshes a moment later. His request reaches
              a replica that is a few seconds behind, and his phone says the match is still on. Bob refreshed after Alice,
              so he expects an answer at least as new as hers.
            </>
          }
          ja={
            <>
              2014年7月13日、サッカーのワールドカップ決勝で、ドイツがアルゼンチンに1対0で勝ちました。同じ部屋にいるアリスとボブが、それぞれのスマートフォンでスポーツサイトを再読み込みしているところを想像してください。アリスのリクエストは最新のレプリカに届いたので、アリスは最終スコアを見て大声で伝えます。ボブはその少しあとに再読み込みします。ところがボブのリクエストは数秒遅れのレプリカに届き、画面には「まだ試合中」と出ます。ボブはアリスのあとに再読み込みしたので、アリスと同じか、それより新しい答えを期待していたはずです。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              A database that never lets this happen is <strong>linearizable</strong>. It behaves as if there were
              only one copy of the data, even though it keeps several replicas. Once any read has returned the new
              value, every read that starts later returns that value or a newer one. Most replicated databases promise
              less. They offer <strong>eventual consistency</strong>, which means that if writes stop, all replicas
              end up the same at some point. It doesn't say when.
            </>
          }
          ja={
            <>
              こういうことが決して起きないデータベースは、<strong>線形化可能</strong>
              だといいます。レプリカがいくつあっても、データのコピーが1つしかないかのようにふるまうデータベースです。だれかの読み取りが新しい値を返したら、それよりあとに始まる読み取りは、すべてその値か、もっと新しい値を返します。多くのレプリケーションをするデータベースが約束するのは、もっと弱いことです。
              <strong>結果整合性</strong>
              といって、書き込みが止まれば、いつかはすべてのレプリカが同じになる、という約束です。それがいつなのかは決めていません。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Alice, Bob and three replicas", ja: "アリスとボブと3つのレプリカ" }}
        hint={{
          en: "Slide Bob's refresh later, or send his request to the leader. Find the settings that make the history linearizable.",
          ja: "ボブの再読み込みを遅らせたり、リクエストをリーダーに送ったりして、線形化可能になる条件を探してみましょう。",
        }}
      >
        <AliceBob />
        <p className="consensus-note">
          <T
            en="The round-trip times are made up but typical: a replica in the same city answers in tens of milliseconds, and one on another continent takes over a hundred."
            ja="往復時間は説明のための値ですが、よくある大きさです。同じ都市のレプリカなら数十ミリ秒、別の大陸のレプリカなら100ミリ秒以上かかります。"
          />
        </p>
      </Stage>
      <p>
        <T
          en={
            <>
              A football score that is a few seconds old does no harm. Other jobs break without linearizability. When
              two people try to register the username "alice" at the same moment, exactly one of them must win. When two
              nodes each believe they are the leader, both accept writes and the copies drift apart. That situation is
              called <strong>split brain</strong>, and it loses data. Each of these jobs needs several nodes to make one
              decision and never change it. That problem is <strong>consensus</strong>.
            </>
          }
          ja={
            <>
              数秒古いサッカーのスコアなら、だれも困りません。でも、線形化可能でないと成り立たない仕事もあります。2人が同時に「alice」というユーザー名を登録しようとしたら、ちょうど1人だけが勝たなければなりません。2台のノードがどちらも自分がリーダーだと思いこむと、両方が書き込みを受けつけて、コピーの中身が食いちがっていきます。これを
              <strong>スプリットブレイン</strong>
              といい、データが失われます。どの仕事でも、何台ものノードが1つのことを決め、あとから決して変えないことが必要です。この問題を
              <strong>合意</strong>（コンセンサス）といいます。
            </>
          }
        />
      </p>
      <KeyTerms
        terms={[
          {
            term: { en: "Linearizability", ja: "線形化可能性" },
            def: {
              en: "A promise that a replicated store behaves like a single copy. After any read sees a new value, no later read returns an older one.",
              ja: "レプリカのあるデータベースが、コピー1つだけのようにふるまうという約束です。新しい値を一度だれかが読んだら、そのあとの読み取りが古い値を返すことはありません。",
            },
          },
          {
            term: { en: "Split brain", ja: "スプリットブレイン" },
            def: {
              en: "Two nodes both act as leader at the same time. Both accept writes, so the data diverges and some of it is lost.",
              ja: "2台のノードが同時にリーダーとしてふるまうことです。両方が書き込みを受けつけるので、データが食いちがい、一部が失われます。",
            },
          },
          {
            term: { en: "Consensus", ja: "合意（コンセンサス）" },
            def: {
              en: "Getting several nodes to decide on one value, such as who leads, so that no two nodes decide differently and no node changes its mind.",
              ja: "何台ものノードに、リーダーはだれかといった1つの値を決めさせることです。ノードどうしで答えが割れず、一度決めたら変えません。",
            },
          },
          {
            term: { en: "Majority", ja: "過半数" },
            def: {
              en: "More than half of the nodes, such as 3 of 5. A cluster of 2f + 1 nodes keeps deciding while f nodes are down.",
              ja: "ノードの半分より多い数で、5台なら3台です。2f + 1台のクラスタは、f台が止まっていても決定を続けられます。",
            },
          },
          {
            term: { en: "Epoch", ja: "エポック" },
            def: {
              en: "A number that goes up with every election. Each epoch has at most one leader, and a leader with a higher epoch wins. Raft calls it a term.",
              ja: "選挙のたびに1つずつ増える番号です。1つのエポックにリーダーは多くても1人で、エポックの大きいリーダーが優先されます。Raftでは「ターム」と呼びます。",
            },
          },
          {
            term: { en: "Two-phase commit (2PC)", ja: "2相コミット（2PC）" },
            def: {
              en: "A way to commit one transaction on several nodes. A coordinator asks every node to prepare, then tells all of them to commit only if all said yes.",
              ja: "1つのトランザクションを何台ものノードでコミットする方法です。コーディネーターがまず全員に準備を頼み、全員が「はい」と答えたときだけ、全員にコミットを指示します。",
            },
          },
          {
            term: { en: "Total order broadcast", ja: "全順序ブロードキャスト" },
            def: {
              en: "Delivering the same messages to every node in the same order, with none lost. Running consensus again and again gives it.",
              ja: "同じメッセージを、1つも失わず、同じ順番で、すべてのノードに届けることです。合意を何度もくり返すと実現できます。",
            },
          },
          {
            term: { en: "Coordination service", ja: "協調サービス" },
            def: {
              en: "A small consensus cluster, such as ZooKeeper or etcd, that other systems use for locks, leader election and settings.",
              ja: "ZooKeeperやetcdのような、合意を行う小さなクラスタです。ほかのシステムが、ロック、リーダー選出、設定の保存に使います。",
            },
          },
        ]}
      />

      <h2>
        <T en="How a majority decides" ja="過半数で決めるしくみ" />
      </h2>
      <p>
        <T
          en={
            <>
              The consensus algorithms in use today, such as Paxos, Raft and Zab, share one plan. A leader proposes a
              value, and the value is decided once a <strong>majority</strong> of the nodes accept it, such as 3 of 5.
              Any two majorities of the same 5 nodes share at least one node, so the cluster can never decide two
              different things. That also sets the size of a cluster. To keep working with f failed nodes, it needs 2f +
              1 nodes, so 3 nodes survive 1 failure and 5 nodes survive 2.
            </>
          }
          ja={
            <>
              いま使われている合意アルゴリズム、たとえばPaxos、Raft、Zabは、同じ考え方でできています。リーダーが値を提案し、ノードの
              <strong>過半数</strong>
              、たとえば5台中3台がそれを受け入れたら、その値に決まります。同じ5台から2つの過半数を選ぶと、必ず1台以上が重なります。だからクラスタが2つのちがうことを決めてしまうことはありません。これでクラスタの台数も決まります。f台が故障しても動き続けるには2f + 1台が必要です。3台なら1台、5台なら2台の故障に耐えられます。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              When followers stop hearing from the leader, one of them waits out its timeout and asks the others for
              votes in a new <strong>epoch</strong>, a number one higher than the last. Each node votes at most once
              per epoch, so each epoch has at most one leader. A node also refuses to vote for a candidate whose log is
              missing entries it has, so a new leader never loses committed data. An old leader that was cut off may
              still think it leads. Its writes can't reach a majority, so they never commit, and it steps down as soon
              as it hears of a higher epoch.
            </>
          }
          ja={
            <>
              フォロワーがリーダーからの連絡を受けなくなると、そのうちの1台がタイムアウトまで待ち、新しい
              <strong>エポック</strong>
              で、ほかのノードに投票を頼みます。エポックは前より1大きい番号です。どのノードも1つのエポックで1回しか投票しないので、1つのエポックのリーダーは多くても1人です。また、自分が持っているエントリを持っていない候補者には投票しません。そのため、新しいリーダーがコミット済みのデータを失うことはありません。切り離された古いリーダーは、まだ自分がリーダーだと思っているかもしれません。でも、その書き込みは過半数に届かないのでコミットされず、もっと大きいエポックを知ったとたんにリーダーをやめます。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Elect a leader", ja: "リーダーを選ぶ" }}
        hint={{
          en: "Cut the network and write to N1. Then pick N3 and start an election. Repair the network and write to N1 again to watch it step down. Drag to turn the ring.",
          ja: "ネットワークを切ってN1に書き込み、次にN3を選んで選挙を始めましょう。ネットワークを直してからもう一度N1に書き込むと、N1がリーダーをやめるのが見えます。ドラッグすると輪を回せます。",
        }}
      >
        <ElectionRing />
        <p className="consensus-note">
          <T
            en="This follows Raft's voting rules, but a real cluster starts elections on its own when a timeout fires and sends heartbeats in between. Here you start each step by hand."
            ja="このデモはRaftの投票ルールにしたがっています。ただし本物のクラスタは、タイムアウトが来ると自分で選挙を始め、そのあいだも定期的に生存確認のメッセージを送ります。ここでは1歩ずつ手で進めます。"
          />
        </p>
      </Stage>
      <p>
        <T
          en={
            <>
              While the network was cut, N1 and N2 couldn't take any writes. That is the price of linearizability. When
              a network partition splits the nodes, the side without a majority must either wait or answer with data
              that may be stale. This trade-off is often called the CAP theorem, a name Eric Brewer gave it in 2000.
              Linearizability is slow even without faults, because every write waits for a round trip to a majority.
            </>
          }
          ja={
            <>
              ネットワークが切れているあいだ、N1とN2は書き込みを1つも受けつけられませんでした。これが線形化可能性の代償です。ネットワーク分断でノードが分かれると、過半数のない側は、待つか、古いかもしれないデータで答えるかのどちらかしかできません。このトレードオフは、2000年にエリック・ブリューワーが名づけた「CAP定理」として知られています。故障がなくても線形化可能性には時間がかかります。書き込みのたびに、過半数のノードとの往復を待つからです。
            </>
          }
        />
      </p>
      <Callout kind="fact">
        <p>
          <T
            en="In 1985, Fischer, Lynch and Paterson proved that no algorithm can always reach consensus if even one node may crash and the nodes have no clocks. Real systems get around the proof with timeouts. A timeout can be wrong, but a wrong timeout only causes an extra election. It never makes two nodes decide differently."
            ja="1985年、フィッシャー、リンチ、パターソンの3人は、ノードが1台でも落ちるかもしれず、しかも時計を使えないなら、必ず合意できるアルゴリズムは存在しないことを証明しました。実際のシステムは、タイムアウトを使ってこの証明の条件から外れています。タイムアウトはまちがえることもありますが、まちがえても選挙が1回増えるだけで、ノードどうしの決定が割れることはありません。"
          />
        </p>
      </Callout>
      <p>
        <T
          en={
            <>
              Transactions need agreement too. A transaction that writes to two databases must commit on both or on
              neither. The classic way is <strong>two-phase commit</strong>, or 2PC. A coordinator first asks every
              participant to prepare. A participant that answers yes has saved the transaction's writes on disk and
              promises to commit, even after a crash. If every participant says yes, the coordinator writes its decision
              to its own disk and tells everyone to commit. If any says no or doesn't answer, everyone aborts.
            </>
          }
          ja={
            <>
              トランザクションにも合意が必要です。2つのデータベースに書き込むトランザクションは、両方でコミットするか、どちらでもコミットしないかのどちらかでなければなりません。昔からある方法が
              <strong>2相コミット</strong>
              （2PC）です。まずコーディネーターが、参加しているすべてのデータベースに準備を頼みます。「はい」と答えた参加者は、トランザクションの書き込みをディスクに保存してあり、たとえ落ちてもあとで必ずコミットすると約束しています。全員が「はい」なら、コーディネーターは決定を自分のディスクに書いてから、全員にコミットを指示します。1つでも「いいえ」があるか返事がなければ、全員がアボートします。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              2PC isn't fault-tolerant consensus. It needs a yes from every participant, not a majority, and nobody
              elects its coordinator. If the coordinator crashes after the votes, a participant that said yes can
              neither commit nor abort on its own. It is stuck in doubt and keeps its locks on the rows it changed until
              the coordinator comes back. That is one reason distributed transactions are slow. The book cites a 2013
              report that they ran over 10 times slower than single-node transactions in MySQL.
            </>
          }
          ja={
            <>
              2PCは、故障に耐える合意ではありません。必要なのは過半数ではなく全員の「はい」で、コーディネーターは選挙で選ばれるわけでもありません。投票のあとでコーディネーターが落ちると、「はい」と答えた参加者は、自分だけではコミットもアボートもできません。結果がわからない「未決」の状態で止まり、書き換えた行のロックを、コーディネーターが戻るまで持ち続けます。分散トランザクションが遅い理由の1つがこれです。本では、MySQLの分散トランザクションが1台だけのトランザクションの10倍以上遅かったという2013年の報告を紹介しています。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Real systems decide a long sequence of values, not just one. If every node receives the same messages in
              the same order, the result is called <strong>total order broadcast</strong>, and it is what replication
              needs. Replicas that apply the same writes in the same order stay identical. Most applications don't run
              a consensus algorithm themselves. They use a <strong>coordination service</strong> such as ZooKeeper or
              etcd, which usually runs on 3 or 5 nodes and offers locks and leader election to many clients. Kubernetes
              keeps all its cluster data in etcd. Kafka used ZooKeeper for years, and since version 4.0 in March 2025 it
              runs its own Raft-based controllers instead.
            </>
          }
          ja={
            <>
              実際のシステムが決めるのは、1つの値ではなく、長く続く値の列です。すべてのノードが同じメッセージを同じ順番で受け取るしくみを
              <strong>全順序ブロードキャスト</strong>
              といい、これこそがレプリケーションに必要なものです。同じ書き込みを同じ順番で適用したレプリカは、まったく同じ状態になります。たいていのアプリケーションは、合意アルゴリズムを自分では動かしません。かわりにZooKeeperやetcdのような
              <strong>協調サービス</strong>
              を使います。ふつう3台か5台で動き、たくさんのクライアントにロックやリーダー選出の機能を提供します。Kubernetesは、クラスタのデータをすべてetcdに保存しています。KafkaはZooKeeperを長く使っていましたが、2025年3月のバージョン4.0からは、Raftにもとづく自前のコントローラーで動いています。
            </>
          }
        />
      </p>

      <h2>
        <T en="How to measure it" ja="測り方" />
      </h2>
      <p>
        <T
          en="Three numbers describe a consensus cluster: how many failures it survives, how long each write waits, and how long it goes without a leader after one dies."
          ja="合意を行うクラスタは、3つの数字で表せます。何台の故障に耐えられるか、書き込み1回にどれだけ待つか、そしてリーダーが落ちてから次が決まるまで、どれだけリーダー不在になるかです。"
        />
      </p>
      <Metrics
        rows={[
          {
            name: { en: "Failures tolerated", ja: "耐えられる故障の数" },
            how: {
              en: "With n voting nodes, a majority is n ÷ 2 rounded down, plus 1. The cluster survives f = (n − 1) ÷ 2 rounded down failed or unreachable nodes. A fourth node adds nothing: 4 nodes survive 1 failure, the same as 3.",
              ja: "投票するノードがn台なら、過半数は「n ÷ 2の小数点以下を切り捨てて1を足した数」です。故障したり連絡がとれなかったりしても耐えられる台数は、f =（n − 1）÷ 2の小数点以下を切り捨てた数です。4台目は何も増やしません。4台でも、耐えられる故障は3台と同じ1台です。",
            },
            example: {
              en: "The etcd FAQ lists 3 members surviving 1 failure, 5 surviving 2 and 7 surviving 3. The Kubernetes docs recommend a five-member etcd cluster in production.",
              ja: "etcdのFAQには、3台なら1台、5台なら2台、7台なら3台の故障に耐えると書かれています。Kubernetesのドキュメントは、本番環境では5台のetcdクラスタを勧めています。",
            },
          },
          {
            name: { en: "Commit latency", ja: "コミットのレイテンシ" },
            how: {
              en: (
                <>
                  The time from the leader receiving a write until a majority has it on disk. It is the round trip to the
                  slowest follower the leader needs, plus the time to flush the log to disk, called fsync. etcd reports
                  both parts as <code className="consensus-code">etcd_network_peer_round_trip_time_seconds</code> and{" "}
                  <code className="consensus-code">etcd_disk_wal_fsync_duration_seconds</code>.
                </>
              ),
              ja: (
                <>
                  リーダーが書き込みを受け取ってから、過半数のノードがそれをディスクに保存するまでの時間です。リーダーが必要とするフォロワーのうち、いちばん遅いものとの往復時間に、ログをディスクへ確実に書き出す時間（fsync）を足したものになります。etcdは、この2つを
                  <code className="consensus-code">etcd_network_peer_round_trip_time_seconds</code>と
                  <code className="consensus-code">etcd_disk_wal_fsync_duration_seconds</code>として報告します。
                </>
              ),
            },
            example: {
              en: "The etcd FAQ says the p99 of the log fsync should stay under 10 ms. A slower disk makes heartbeats late and can set off needless elections.",
              ja: "etcdのFAQによると、ログのfsyncのp99は10 ms未満に保つべきです。ディスクが遅いと生存確認のメッセージが遅れ、いらない選挙が起きることがあります。",
            },
          },
          {
            name: { en: "Time without a leader", ja: "リーダー不在の時間" },
            how: {
              en: (
                <>
                  The time from the leader's crash until a new leader is elected. Followers first wait out the election
                  timeout, then vote. Measure it by crashing the leader on purpose and timing the gap, and count leader
                  changes with etcd's <code className="consensus-code">etcd_server_leader_changes_seen_total</code>.
                </>
              ),
              ja: (
                <>
                  リーダーが落ちてから、新しいリーダーが選ばれるまでの時間です。フォロワーはまず選挙のタイムアウトまで待ち、それから投票します。わざとリーダーを落として、その空白を測ります。リーダーが何回交代したかは、etcdの
                  <code className="consensus-code">etcd_server_leader_changes_seen_total</code>で数えられます。
                </>
              ),
            },
            example: {
              en: "The 2014 Raft paper crashed the leader of 5 servers again and again. With identical timeouts, split votes made elections take over 10 s. Adding 5 ms of random spread cut the median to 287 ms. The authors recommend timeouts of 150 to 300 ms, and etcd defaults to 1,000 ms.",
              ja: "2014年のRaftの論文では、5台のサーバーのリーダーを何度も落として測りました。全員のタイムアウトが同じだと票が割れ、選挙に10秒以上かかりました。タイムアウトに5 msのばらつきを加えると、中央値は287 msに縮みました。著者は150〜300 msのタイムアウトを勧めており、etcdの初期値は1,000 msです。",
            },
          },
        ]}
      />
      <Stage
        title={{ en: "Majority math and commit time", ja: "過半数の計算とコミットの時間" }}
        hint={{
          en: "Change the cluster size, then tap followers to crash them. Watch how many failures the cluster survives and how long each write waits.",
          ja: "クラスタの台数を変えてから、フォロワーをタップして故障させてみましょう。何台の故障に耐えられるか、書き込みのたびにどれだけ待つかを見てください。",
        }}
      >
        <CommitTime />
        <p className="consensus-note">
          <T
            en="Times are the floor that physics sets. Each is the straight-line distance from Tokyo and back, at 200 km per millisecond, the speed of light in glass fiber. Real cables are longer and pass through switches, so real round trips take longer. Disk time is left out."
            ja="時間は物理で決まる下限です。東京からの直線距離を往復し、光ファイバーの中の光の速さ、1ミリ秒あたり200 kmで割っています。本物のケーブルはもっと長く、途中に機器もあるので、実際の往復時間はこれより長くなります。ディスクの時間は入れていません。"
          />
        </p>
      </Stage>
      <Callout kind="idea">
        <p>
          <T
            en="A bigger cluster survives more failures, but each write has to wait for more nodes, and the extra ones are often farther away. That is why most consensus clusters have 3 or 5 nodes, and the etcd FAQ advises no more than 7."
            ja="クラスタを大きくすると耐えられる故障は増えますが、書き込みのたびに待つノードも増え、増えた分はたいてい遠くにあります。だから合意のクラスタは3台か5台がほとんどで、etcdのFAQも7台までにするよう勧めています。"
          />
        </p>
      </Callout>

      <h2>
        <T en="In real life" ja="本物を見てみよう" />
      </h2>
      <p>
        <T
          en={
            <>
              <strong>Google Chubby, 2006.</strong> Mike Burrows described Chubby, Google's lock service. A Chubby cell
              is usually 5 replicas in different racks. They elect a master by Paxos, and the master needs votes from a
              majority. The Google File System and Bigtable use Chubby to choose their own masters. A new master was
              usually chosen in a few seconds. Two elections took 6 s and 4 s, and some took up to 30 s. Over 700
              cell-days, Google counted 61 outages, 52 of them under 30 seconds. ZooKeeper copies Chubby's design.
            </>
          }
          ja={
            <>
              <strong>GoogleのChubby（2006年）。</strong>
              マイク・バロウズが、Googleのロックサービス「Chubby」についての論文を発表しました。Chubbyの1つのセルは、ふつう別々のラックに置いた5台のレプリカでできています。レプリカはPaxosでマスターを選び、マスターになるには過半数の票が必要です。Google File SystemやBigtableは、自分たちのマスターを決めるのにChubbyを使っています。新しいマスターはたいてい数秒で決まりました。6秒と4秒かかった選挙が紹介されていて、30秒かかることもありました。セル700日分の記録では61回の停止があり、そのうち52回は30秒未満でした。ZooKeeperは、このChubbyの設計をまねています。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              <strong>Jepsen tests MongoDB, April 2015.</strong> Kyle Kingsbury's Jepsen tool split a five-node MongoDB
              2.6.7 cluster in two while clients read and wrote one document, using the strictest settings. The old
              primary on the minority side kept answering reads for a few seconds after the majority side had elected a
              new one. A checker called Knossos searched for one order of operations that explained every result and
              found none, so the reads weren't linearizable. MongoDB later added a read setting named "linearizable" in
              version 3.4.
            </>
          }
          ja={
            <>
              <strong>JepsenによるMongoDBの検証（2015年4月）。</strong>
              カイル・キングズベリーの検証ツールJepsenは、5台のMongoDB 2.6.7のクラスタを2つに分断し、そのあいだにクライアントが1つのドキュメントを読み書きしました。設定は最も厳しいものです。少数側に残った古いプライマリは、多数側が新しいプライマリを選んだあとも、数秒のあいだ読み取りに答え続けました。Knossosというチェッカーが、すべての結果を説明できる操作の順番を探しましたが、見つかりませんでした。つまり読み取りは線形化可能ではありませんでした。のちにMongoDBは、バージョン3.4で「linearizable」という読み取りの設定を加えました。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              <strong>Cloudflare, 2 November 2020.</strong> One network switch partly failed for about six minutes. In a
              three-node etcd cluster, one node could still reach its peer but couldn't reliably reach the leader. It kept starting elections, the
              votes kept splitting, and while the nodes voted, etcd took no writes. Database clusters that relied on etcd
              failed over, and Cloudflare's API and dashboard were degraded for 6 hours and 33 minutes. The book warns
              about exactly this case. With one unreliable link, Raft can keep holding elections and make no progress.
            </>
          }
          ja={
            <>
              <strong>Cloudflare（2020年11月2日）。</strong>
              ネットワークスイッチ1台が、約6分間、一部だけ故障しました。3台のetcdクラスタで、1台のノードが、もう1台には届くのに、リーダーには安定して届かなくなりました。このノードが選挙を始め続け、票が割れ続け、投票のあいだetcdは書き込みを受けつけませんでした。etcdに頼っていたデータベースのクラスタがフェイルオーバーし、CloudflareのAPIとダッシュボードは6時間33分にわたって不調になりました。本は、まさにこの場合について警告しています。当てにならないリンクが1本あるだけで、Raftは選挙をくり返し、何も進まなくなることがあるのです。
            </>
          }
        />
      </p>
      <RealPhotos ids={["consensus-paxos-island", "consensus-lamport"]} />
    </MotionConfig>
  );
}
