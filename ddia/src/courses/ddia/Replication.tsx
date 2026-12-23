import { MotionConfig } from "motion/react";
import { Callout, KeyTerms, Metrics, Stage, Term } from "../../components/ui";
import { RealPhotos } from "../../components/RealPhotos";
import { GLOSSARY } from "../../glossary";
import { T } from "../../i18n";
import { LeaderStage } from "./replication/LeaderStage";
import { QuorumStage } from "./replication/QuorumStage";
import { LagStage } from "./replication/LagStage";
import "./Replication.css";

export default function ReplicationLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <h2>
        <T en="Why keep copies" ja="なぜコピーを置くのか" />
      </h2>
      <p>
        <T
          en="Picture a photo-sharing app whose whole database sits on one server. If that server's disk dies, every photo is gone. While the server restarts to install a security update, nobody can log in. Users on the other side of the world wait while each request crosses an ocean and back. And one machine can answer only a limited number of requests per second."
          ja="写真を共有するアプリがあって、そのデータベースがまるごと1台のサーバーに入っているとします。サーバーのディスクが壊れたら、写真はすべて消えます。セキュリティの更新のためにサーバーを再起動しているあいだは、だれもログインできません。地球の反対側にいるユーザーは、リクエストが海を越えて往復するのを毎回待つことになります。それに、1台のマシンが1秒間に答えられるリクエストの数には限りがあります。"
        />
      </p>
      <p>
        <T
          en={
            <>
              <strong>Replication</strong> solves these problems by keeping a copy of the same data on several machines
              connected by a network. Each machine in such a system is a <strong>node</strong>. If one node dies, the
              others still have the data. A copy near the users answers them faster, and more copies can answer more
              reads at the same time.
            </>
          }
          ja={
            <>
              <strong>レプリケーション</strong>
              は、同じデータのコピーを、ネットワークでつながった何台ものマシンに置いて、これらの問題を解決します。こうしたシステムの中の1台1台のマシンを
              <strong>ノード</strong>
              と呼びます。1台のノードが壊れても、ほかのノードにデータが残ります。ユーザーの近くにコピーがあれば速く答えられますし、コピーが多ければ、同時にたくさんの読み取りに答えられます。
            </>
          }
        />
      </p>
      <p>
        <T
          en="Copying data that never changes is easy. You copy it once and you are done. The hard part is that users keep writing, and every write has to reach every copy. This lesson shows two ways databases do it, with a leader and without one."
          ja="変わらないデータなら、コピーは簡単です。一度コピーすれば終わりです。難しいのは、ユーザーが書き込みを続けることです。書き込みは、1つ残らずすべてのコピーに届けなければなりません。このレッスンでは、データベースがこれを行う2つの方法を見ます。リーダーがいる方法と、いない方法です。"
        />
      </p>
      <KeyTerms
        terms={[
          {
            term: { en: "Replica", ja: "レプリカ" },
            def: { en: "A node that keeps a full copy of the database.", ja: "データベースのコピーを丸ごと持っているノード。" },
          },
          {
            term: { en: "Leader", ja: "リーダー" },
            def: {
              en: "The one replica that accepts writes. It applies each write, then sends it to the other replicas. Also called the primary.",
              ja: "書き込みを受け付ける、ただ1つのレプリカ。書き込みを自分に反映してから、ほかのレプリカに送ります。プライマリとも呼ばれます。",
            },
          },
          {
            term: { en: "Follower", ja: "フォロワー" },
            def: {
              en: "A replica that receives the leader's writes and applies them in the same order. Clients can read from it but not write to it.",
              ja: "リーダーから書き込みを受け取り、同じ順番で反映するレプリカ。クライアントはフォロワーから読めますが、書き込めません。",
            },
          },
          {
            term: { en: "Synchronous replication", ja: "同期レプリケーション" },
            def: {
              en: "The leader waits until a follower confirms it has the write, and only then tells the client the write is done.",
              ja: "リーダーが、フォロワーから「受け取った」という返事が来るまで待ち、それからクライアントに「完了」と伝えるやり方。",
            },
          },
          {
            term: { en: "Asynchronous replication", ja: "非同期レプリケーション" },
            def: {
              en: "The leader tells the client the write is done right away, and sends it to the follower without waiting for an answer.",
              ja: "リーダーがすぐにクライアントに「完了」と伝え、フォロワーへは返事を待たずに送るやり方。",
            },
          },
          {
            term: { en: "Replication lag", ja: "レプリケーションラグ" },
            def: {
              en: "How far a follower is behind the leader, counted in writes or in seconds.",
              ja: "フォロワーがリーダーからどれだけ遅れているか。書き込みの件数や秒数で数えます。",
            },
          },
          {
            term: { en: "Failover", ja: "フェイルオーバー" },
            def: {
              en: "When the leader fails, the system promotes a follower to be the new leader. Clients and the other followers then switch to it.",
              ja: "リーダーが故障したとき、フォロワーの1台を新しいリーダーに昇格させ、クライアントとほかのフォロワーをそちらに切り替えること。",
            },
          },
          {
            term: { en: "Quorum", ja: "クォーラム" },
            def: {
              en: "How many replicas must answer before a read or write counts. With n replicas, writes wait for w answers and reads for r. If w + r is greater than n, every read reaches a replica that has the latest write.",
              ja: "定足数のこと。読み取りや書き込みが成立するのに必要な、返事をするレプリカの数です。レプリカがn台なら、書き込みはw台、読み取りはr台の返事を待ちます。w + rがnより大きければ、どの読み取りも、最新の書き込みを持つレプリカに必ずたどり着きます。",
            },
          },
        ]}
      />

      <h2>
        <T en="Leaders, followers and quorums" ja="リーダー、フォロワー、クォーラム" />
      </h2>
      <p>
        <T
          en="Most databases pick one replica as the leader. Clients send every write to it. The leader applies the write and sends it to each follower, and each follower applies the writes in the order the leader sent them. A moment later, every replica holds the same data. Reads can go to any replica. PostgreSQL, MySQL and MongoDB replicate this way, and so does Kafka, a system that passes messages between programs."
          ja="多くのデータベースは、レプリカの1台をリーダーに決めます。クライアントは、書き込みをすべてリーダーに送ります。リーダーは書き込みを反映して、それを各フォロワーに送ります。フォロワーは、リーダーが送った順番どおりに書き込みを反映します。少したつと、すべてのレプリカが同じデータを持ちます。読み取りは、どのレプリカに送ってもかまいません。PostgreSQL、MySQL、MongoDBはこの方法でレプリケーションしています。プログラムどうしでメッセージを受け渡すシステムのKafkaも同じです。"
        />
      </p>
      <p>
        <T
          en={`The leader has to decide when to tell the client "done". Once the client hears "done", the write is confirmed. With synchronous replication, the leader waits for the follower's answer first, so every confirmed write exists on at least two nodes. The cost is that if that follower stops answering, the leader cannot confirm any write until it answers again. With asynchronous replication, the leader answers at once. Writes stay fast, but if the leader dies before a write leaves it, the write is gone even though the client was told it succeeded. Many databases make one follower synchronous and the rest asynchronous, a setup called semi-synchronous.`}
          ja="リーダーは、クライアントにいつ「完了」と伝えるかを決めなければなりません。クライアントが「完了」を受け取った書き込みを、完了済みの書き込みと呼びます。同期レプリケーションでは、リーダーは先にフォロワーの返事を待ちます。だから、完了済みの書き込みは必ず2台以上のノードにあります。そのかわり、そのフォロワーが返事をしなくなると、また返事をするまで、リーダーは書き込みを1件も完了できません。非同期レプリケーションでは、リーダーはすぐに答えます。書き込みは速いままですが、書き込みを送り出す前にリーダーが壊れると、クライアントには「成功」と伝えたのに、その書き込みは消えてしまいます。多くのデータベースは、フォロワーの1台だけを同期にして、残りを非同期にします。これを準同期（セミシンクロナス）と呼びます。"
        />
      </p>
      <p>
        <T
          en={
            <>
              When the leader crashes, the system needs a failover. The followers cannot tell a crashed leader from a
              slow one, so they wait until a set time passes with no reply, such as 30 seconds. This time limit is
              called a timeout. Then they choose the follower with the most writes as the new leader, because
              choosing it loses the fewest writes. Getting every node to agree on one new leader is a problem called{" "}
              <Term def={GLOSSARY.replication_consensus}>consensus</Term>. Clients then send their writes to the new
              leader. Any write the old leader never sent out is lost.
            </>
          }
          ja={
            <>
              リーダーが停止したら、システムはフェイルオーバーを行います。フォロワーには、リーダーが停止したのか、遅いだけなのか、区別がつきません。そこで、返事がないまま決まった時間（たとえば30秒）が過ぎるのを待ちます。この待ち時間の上限をタイムアウトといいます。それから、書き込みをいちばん多く持っているフォロワーを新しいリーダーに選びます。失う書き込みがいちばん少ないからです。どのノードを新しいリーダーにするかで、すべてのノードの意見をそろえる問題を
              <Term def={GLOSSARY.replication_consensus}>合意</Term>
              といいます。そのあと、クライアントは新しいリーダーに書き込みを送ります。古いリーダーが送り出さなかった書き込みは失われます。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "A leader and two followers", ja: "1台のリーダーと2台のフォロワー" }}
        hint={{
          en: `Press Write while B is on Sync. Then switch B to Async and press Write again. Watch "Last write took" drop from 1.8 s to 0.8 s. Next, cut a follower's link, write, and reconnect it. Watch its log catch up. To lose data, set B to Async, cut both links, write twice, wait until "Confirmed writes" has gone up by 2, crash the leader, and reconnect B. Watch "Confirmed writes lost" go up.`,
          ja: "Bが「同期」のまま「書き込む」を押しましょう。次にBを「非同期」にして、もう一度押します。「最後の書き込みにかかった時間」が1.8 sから0.8 sに減ります。続いて、フォロワーの回線を切って書き込み、回線をつなぎ直しましょう。ログが追いつくようすが見えます。データが消える場面を見るには、Bを「非同期」にして両方の回線を切り、2回書き込みます。「完了済みの書き込み」が2つ増えるのを待ってから、リーダーを止めてBの回線をつなぎます。「消えた完了済みの書き込み」が増えます。",
        }}
      >
        <LeaderStage />
        <p className="repl-note">
          <T
            en="The demo runs the network thousands of times slower than a real one so you can follow each message. Between two machines in one data center, a message there and back takes about half a millisecond."
            ja="このデモでは、メッセージを1つずつ目で追えるように、ネットワークを本物の何千倍も遅くしています。同じデータセンターの中の2台のマシンなら、メッセージの往復にかかる時間は約0.5ミリ秒です。"
          />
        </p>
      </Stage>
      <RealPhotos ids={["replication-server-room"]} />
      <Callout kind="fact">
        <p>
          <T
            en={
              <>
                If the old leader comes back and still believes it is the leader, two nodes accept writes at once. This
                is called <strong>split brain</strong>. With no way to merge the two sets of writes, data gets lost or
                corrupted. Some systems shut one node down when they detect two leaders. If that check is badly
                designed, both nodes can end up shut down.
              </>
            }
            ja={
              <>
                古いリーダーが復帰して、まだ自分がリーダーだと思いこんでいると、2台が同時に書き込みを受け付けてしまいます。これを
                <strong>スプリットブレイン</strong>
                といいます。2組の書き込みをまとめる方法がなければ、データは失われたり壊れたりします。リーダーが2台いるのを見つけたら片方を止める、というしくみを持つシステムもあります。ただし、このしくみの作りが悪いと、2台とも止まってしまうことがあります。
              </>
            }
          />
        </p>
      </Callout>
      <p>
        <T
          en="Amazon's Dynamo database, described in a 2007 paper, has no leader at all. The client sends each write to all n replicas at once, and the write counts once w of them have stored it. A read also goes to all n replicas, waits for r answers, and keeps the newest version among them. Each value carries a version number, so the client can tell which answer is newest."
          ja="2007年の論文で発表されたAmazonのデータベース、Dynamoには、リーダーがいません。クライアントは、書き込みをn台のレプリカすべてに同時に送り、そのうちw台が保存したら、書き込みは成立です。読み取りもn台すべてに送り、r台の返事を待って、その中でいちばん新しい版を選びます。値にはそれぞれ版の番号がついているので、どの返事が新しいかがわかります。"
        />
      </p>
      <p>
        <T
          en="Take n = 5 and w = r = 3. A write reaches at least 3 replicas, so at most 2 missed it. A read hears from 3 replicas. At most 2 of them can be ones that missed the write, so at least 1 has the new version. In general, if w + r is greater than n, the replicas that stored the write and the replicas that answered the read share at least one replica, and the read sees the newest version. A common choice is n = 3 or n = 5, with w and r each more than half of n."
          ja="n = 5、w = r = 3で考えてみましょう。書き込みは3台以上に保存されるので、受け取りそこねたレプリカは多くても2台です。読み取りは3台から返事をもらいます。そのうち、書き込みを受け取りそこねたものは多くても2台なので、少なくとも1台は新しい版を持っています。一般に、w + rがnより大きければ、書き込みを保存したレプリカと、読み取りに答えたレプリカは、少なくとも1台が重なります。だから、読み取りは最新版を受け取れます。よく使われるのは、nを3か5にして、wとrをそれぞれnの半分より多くする設定です。"
        />
      </p>
      <p>
        <T
          en="A replica that missed a write is stale, which means its copy is out of date. When a read finds a stale replica, the client writes the newest version back to it. This is called read repair. Riak, Cassandra and Voldemort copied Dynamo's design, so databases without a leader are also called Dynamo-style."
          ja="書き込みを受け取りそこねたレプリカのコピーは、古いままです。読み取りでこうした古い版を持つレプリカが見つかったら、クライアントは最新版をそのレプリカに書き戻します。これを読み取り修復（リードリペア）といいます。Riak、Cassandra、VoldemortはDynamoの設計をまねたので、リーダーのないデータベースはDynamo型とも呼ばれます。"
        />
      </p>
      <Stage
        title={{ en: "Quorums on a ring of five replicas", ja: "5台のレプリカの輪でクォーラムを試す" }}
        hint={{
          en: "Press Write a new version, then Read, and see which replicas answer. Click a replica to stop it or start it again. Then set w = 2 and r = 2, so w + r = 4 is not greater than 5. Write and read in turns until a read returns an old version.",
          ja: "「新しい版を書き込む」を押してから「読み取る」を押し、どのレプリカが答えるかを見ましょう。レプリカをクリックすると、止めたり動かしたりできます。次にw = 2、r = 2にしましょう。w + r = 4で、5を超えません。書き込みと読み取りを交互にくり返して、古い版が返ってくるのを待ちましょう。",
        }}
      >
        <QuorumStage />
        <p className="repl-note">
          <T
            en="The demo leaves the slower replicas stale until a read repairs them. Real replicas also catch up through a process that runs in the background."
            ja="このデモでは、遅いレプリカは読み取り修復されるまで古いままです。本物のレプリカは、裏で動く処理によっても追いつきます。"
          />
        </p>
      </Stage>

      <h2>
        <T en="How to measure it" ja="測り方" />
      </h2>
      <p>
        <T
          en={
            <>
              Replication lag is the first number to watch. Each replica keeps its writes in order in a log, the file
              from the Storage and retrieval lesson that only ever grows. A follower applies the leader's log in the same
              order, so its lag is the leader's position in the log minus the follower's. If the leader has 1,000
              writes and a follower has applied 990, the follower lags by 10 writes. Normally the lag is under a
              second. When a node is overloaded or the network has trouble, it can grow to minutes. While a follower
              lags, it returns old data. If writes stop, the followers catch up after a while. This is called{" "}
              <strong>eventual consistency</strong>, and "eventually" comes with no time limit.
            </>
          }
          ja={
            <>
              まず見るべき数字は、レプリケーションラグです。どのレプリカも、書き込みを順番どおりにログに記録します。ログは「ストレージと検索」のレッスンで見た、伸びるだけのファイルです。フォロワーはリーダーのログを同じ順番で反映するので、ラグは、リーダーのログの位置からフォロワーの位置を引いた値になります。リーダーに書き込みが1,000件あり、フォロワーが990件まで反映したなら、ラグは10件です。ラグはふだん1秒もありません。でも、ノードが過負荷になったり、ネットワークに問題があったりすると、何分にも伸びることがあります。遅れているあいだ、フォロワーは古いデータを返します。書き込みが止まれば、しばらくしてフォロワーは追いつきます。これを
              <strong>結果整合性</strong>
              といいます。「しばらく」が何秒なのかは決まっていません。
            </>
          }
        />
      </p>
      <Metrics
        rows={[
          {
            name: { en: "Replication lag", ja: "レプリケーションラグ" },
            how: {
              en: (
                <>
                  The leader's log position minus the follower's, in bytes or writes, or the same gap in seconds. On a
                  PostgreSQL leader, <code>SELECT application_name, replay_lag FROM pg_stat_replication;</code> lists
                  each follower's lag. MySQL reports <code>Seconds_Behind_Source</code> in{" "}
                  <code>SHOW REPLICA STATUS</code>.
                </>
              ),
              ja: (
                <>
                  リーダーのログの位置からフォロワーの位置を引いた値（バイト数や書き込みの件数）。同じ差を秒数で表すこともあります。PostgreSQLのリーダーで
                  <code>SELECT application_name, replay_lag FROM pg_stat_replication;</code>
                  を実行すると、フォロワーごとのラグがわかります。MySQLでは<code>SHOW REPLICA STATUS</code>の
                  <code>Seconds_Behind_Source</code>に出ます。
                </>
              ),
            },
            example: {
              en: "Most databases apply a write on their followers in under a second, but under heavy load or network trouble the lag can reach several minutes (Kleppmann, Designing Data-Intensive Applications, 2017).",
              ja: "多くのデータベースは、1秒もかからずにフォロワーに書き込みを反映します。でも、負荷が高いときやネットワークに問題があるときは、ラグが数分に達することもあります（Kleppmann『データ指向アプリケーションデザイン』、2017年）。",
            },
          },
          {
            name: { en: "Failover time", ja: "フェイルオーバーにかかる時間" },
            how: {
              en: "Seconds from the leader's crash to the first write the new leader accepts. It adds up the timeout, the choice of a new leader, and the time clients take to switch. No write succeeds in between.",
              ja: "リーダーが停止してから、新しいリーダーが最初の書き込みを受け付けるまでの秒数。タイムアウト、新しいリーダーを選ぶ時間、クライアントが切り替える時間を足したものです。そのあいだ、書き込みは1件も成功しません。",
            },
            example: {
              en: "MongoDB followers call an election after 10 seconds without hearing from the leader, by default. MongoDB's documentation says the median time to elect a new leader should not typically exceed 12 seconds.",
              ja: "MongoDBのフォロワーは、初期設定では、リーダーから10秒間連絡がないと選挙を始めます。MongoDBの資料によれば、新しいリーダーが選ばれるまでの時間の中央値は、ふつう12秒を超えません。",
            },
          },
          {
            name: { en: "Writes at risk in a failover", ja: "フェイルオーバーで失われうる書き込み" },
            how: {
              en: `Writes the client was told succeeded that no follower has yet. With asynchronous replication, that is about the write rate times the lag. At 500 writes per second and 2 seconds of lag, about 1,000 writes are at risk. The first stage counts them as "Confirmed writes lost".`,
              ja: "クライアントには「成功」と伝えたのに、まだどのフォロワーにも届いていない書き込み。非同期レプリケーションなら、だいたい「1秒あたりの書き込み数 × ラグの秒数」です。1秒に500件書き込み、ラグが2秒なら、約1,000件が失われるおそれがあります。1つめのステージでは「消えた完了済みの書き込み」として数えています。",
            },
            example: {
              en: "In GitHub's October 2018 failover, one of its busiest databases had 954 writes in the window that its two data centers disagreed about, and GitHub had to compare and merge them by hand.",
              ja: "2018年10月のGitHubのフェイルオーバーでは、いちばん忙しいデータベースの1つで、2つのデータセンターの中身が食いちがった時間帯に954件の書き込みがあり、GitHubはそれを手作業で突き合わせてまとめる必要がありました。",
            },
          },
          {
            name: { en: "Chance of a stale read", ja: "古いデータを読む確率" },
            how: {
              en: "The share of reads that return an older version than the latest write, for each amount of time since the write. A method by Bailis and colleagues, Probabilistically Bounded Staleness (PBS), predicts it from n, r, w and measured network delays.",
              ja: "最新の書き込みより古い版を返す読み取りの割合を、書き込みからの時間ごとに表したもの。Bailisらが考えたPBS（確率的に上限のある古さ）という方法では、n、r、wと、実際に測ったネットワークの遅れから予測します。",
            },
            example: {
              en: "From delays measured on LinkedIn's Voldemort with n = 3, r = 1, w = 1, PBS predicts a 99.9% chance of reading the latest value 1.85 ms after a write on SSDs, and 45.5 ms after it on hard disks (Bailis et al., 2012).",
              ja: "n = 3、r = 1、w = 1で動かしたLinkedInのVoldemortで測った遅れから、PBSで計算すると、SSDなら書き込みの1.85ミリ秒後に、最新の値を読む確率が99.9%になります。ハードディスクでは45.5ミリ秒後です（Bailisら、2012年）。",
            },
          },
        ]}
      />
      <p>
        <T
          en={
            <>
              Lag causes bugs that users notice. A user posts a comment and reloads the page. The reload reads from a
              follower that does not have the comment yet, and the comment seems lost. The guarantee that users always
              see their own writes is called <strong>read-after-write consistency</strong>, or read-your-writes.
              Another bug comes from reading twice from different followers. The first read reaches a fresh follower
              and shows a new comment. The second reaches a lagging one, and the comment disappears.{" "}
              <strong>Monotonic reads</strong> promise that one user never sees time go backward like this. One way to
              keep that promise is to send all of a user's reads to the same replica. The system can pick that
              replica from a hash of the user ID. A hash is a number computed from the ID, and the same user always
              gets the same number.
            </>
          }
          ja={
            <>
              ラグは、ユーザーが気づく不具合を起こします。ユーザーがコメントを投稿して、ページを再読み込みしたとします。再読み込みが、まだそのコメントを受け取っていないフォロワーから読むと、コメントは消えたように見えます。自分が書いたものは必ず自分に見える、という保証を
              <strong>書き込み後の読み取り一貫性</strong>
              （read-your-writes）といいます。別々のフォロワーから2回読むことで起きる不具合もあります。1回目は新しいフォロワーから読んで新しいコメントが見え、2回目は遅れているフォロワーから読んで、そのコメントが消えます。
              <strong>モノトニックリード</strong>
              （単調な読み取り）は、1人のユーザーにとって、このように時間が巻きもどることはない、という保証です。守る方法の1つは、そのユーザーの読み取りをいつも同じレプリカに送ることです。レプリカは、ユーザーIDのハッシュで決められます。ハッシュとは、IDから計算した数のことで、同じユーザーならいつも同じ数になります。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Reload after posting a comment", ja: "コメントを投稿して再読み込みする" }}
        hint={{
          en: "Drag across the chart to change when the user reloads. Each red square is a user who misses their own comment. Then move the lag slider and watch the curve shift. Last, tick the box to read each user's own comments from the leader, and watch the red squares disappear.",
          ja: "グラフの上をドラッグして、ユーザーが再読み込みするまでの時間を変えましょう。赤い四角は、自分のコメントが見えなかったユーザーです。次に、ラグのスライダーを動かして、曲線がずれるのを見ましょう。最後に、「自分のコメントはリーダーから読む」にチェックを入れると、赤い四角が消えます。",
        }}
      >
        <LagStage />
        <p className="repl-note">
          <T
            en="The demo picks each reload's lag at random. Most lags are short and a few are long, a pattern called an exponential distribution."
            ja="このデモでは、再読み込みごとのラグをランダムに選んでいます。ほとんどのラグは短く、ごく一部が長くなります。このような散らばり方を指数分布といいます。"
          />
        </p>
      </Stage>
      <Callout kind="idea">
        <p>
          <T
            en="A simple way to give read-after-write consistency is to read anything the user may have changed from the leader. A social network can read your own profile from the leader and everyone else's from followers. Another rule reads from the leader for one minute after the user's last write."
            ja="書き込み後の読み取り一貫性を守るかんたんな方法は、ユーザーが変更したかもしれないものをリーダーから読むことです。たとえばSNSなら、自分のプロフィールはリーダーから、ほかの人のプロフィールはフォロワーから読みます。ユーザーが最後に書き込んでから1分間はリーダーから読む、というルールもあります。"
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
              <strong>GitHub, 11 September 2012.</strong> GitHub's automatic failover promoted a MySQL follower to leader,
              but that follower was out of date. MySQL gives each new row the
              next number from a counter as its ID. The new leader's counter was behind, so it gave new rows IDs that
              the old leader had already used. GitHub also kept data in Redis, a second database, under those IDs, so
              that data now pointed at the wrong rows. For seven minutes, 16 private repositories were visible to
              people who were not their collaborators. The IDs repeated because the failover chose a lagging
              follower.
            </>
          }
          ja={
            <>
              <strong>GitHub、2012年9月11日。</strong>
              GitHubの自動フェイルオーバーが、MySQLのあるフォロワーをリーダーに昇格させました。ところが、そのフォロワーは遅れていました。MySQLは、新しい行にカウンターの次の番号をIDとしてつけます。新しいリーダーのカウンターは遅れていたので、古いリーダーがすでに使ったIDを、新しい行にもう一度つけてしまいました。GitHubは、もう1つのデータベースRedisにも、このIDを使ってデータを置いていました。そのデータが、ちがう行を指すようになったのです。7分間、16個の非公開リポジトリが、共同作業者ではない人から見える状態になりました。IDが重なったのは、フェイルオーバーが遅れたフォロワーを選んだからです。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              <strong>GitHub, 21 October 2018.</strong> During maintenance to replace failing optical network
              equipment, the link between GitHub's US East Coast network hub and its main East Coast data center went
              down for 43 seconds. This was a{" "}
              <Term def={GLOSSARY.replication_networkPartition}>network partition</Term>. GitHub's failover tool,
              Orchestrator, promoted database replicas on the West Coast. When the link came back, the East Coast
              databases held several seconds of writes that never reached the West Coast, and the West Coast had
              nearly 40 minutes of writes that the East Coast lacked. Each side had writes the other lacked, so GitHub
              could not simply switch back. Service stayed degraded for 24 hours and 11 minutes. GitHub reports that
              no user data was lost, but it had to reconcile some writes by hand.
            </>
          }
          ja={
            <>
              <strong>GitHub、2018年10月21日。</strong>
              故障しかけた光通信機器を交換する作業中に、アメリカ東海岸にあるGitHubのネットワーク拠点と、東海岸のメインのデータセンターをつなぐ回線が43秒間切れました。これは
              <Term def={GLOSSARY.replication_networkPartition}>ネットワーク分断</Term>
              です。GitHubのフェイルオーバーの道具Orchestratorは、西海岸にあるデータベースのレプリカをリーダーに昇格させました。回線がもどったとき、東海岸のデータベースには西海岸に届いていない数秒分の書き込みがあり、西海岸には東海岸にない40分近い書き込みがありました。どちらにも相手にない書き込みがあったので、GitHubは単純に元にもどせませんでした。サービスの低下は24時間11分続きました。GitHubによれば、ユーザーのデータは失われていません。ただし、一部の書き込みは手作業で突き合わせる必要がありました。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              <strong>Amazon Dynamo, 2007.</strong> Amazon's shopping cart had to accept writes even while servers or
              network links failed. The Dynamo paper, presented in October 2007 at SOSP, the Symposium on Operating
              Systems Principles, describes a store without a leader. A common setting was n = 3, r = 2, w = 2, so
              w + r is greater than n. When two clients change the same cart at the same moment, Dynamo can keep both
              versions and let the app merge them. Over 24 hours, 99.94% of shopping cart requests saw exactly one
              version of the cart. The names are confusing. Amazon's later cloud product DynamoDB uses a single leader.
            </>
          }
          ja={
            <>
              <strong>Amazon Dynamo、2007年。</strong>
              Amazonのショッピングカートは、サーバーや回線が故障しているあいだも、書き込みを受け付ける必要がありました。2007年10月に学会SOSP（オペレーティングシステムの原理に関するシンポジウム）で発表されたDynamoの論文は、リーダーのないデータストアを説明しています。よく使われた設定はn = 3、r = 2、w = 2で、w + rがnより大きくなっています。2つのクライアントが同じカートを同時に変えると、Dynamoは両方の版を残し、アプリにまとめさせることがあります。24時間の計測では、ショッピングカートへのリクエストの99.94%が、カートのただ1つの版だけを見ました。名前がまぎらわしいので注意しましょう。のちにAmazonが出したクラウドの製品DynamoDBは、リーダーが1台の方式を使っています。
            </>
          }
        />
      </p>
      <RealPhotos ids={["replication-datacenter", "replication-vogels"]} />
    </MotionConfig>
  );
}
