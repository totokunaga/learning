import { MotionConfig } from "motion/react";
import { Callout, KeyTerms, Metrics, Stage, Term } from "../../components/ui";
import { RealPhotos } from "../../components/RealPhotos";
import { GLOSSARY } from "../../glossary";
import { T } from "../../i18n";
import { PlacementStage } from "./partitioning/PlacementStage";
import { RebalanceStage } from "./partitioning/RebalanceStage";
import { FanoutStage } from "./partitioning/FanoutStage";
import "./Partitioning.css";

export default function PartitioningLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        <T
          en={
            <>
              The Replication lesson kept a full copy of the data on several nodes. Copies help when a node fails, but
              every replica still has to store everything. Suppose an app keeps 20 TB of posts and each server has 4 TB of
              disk. However many replicas you add, none of them can hold the whole dataset.
            </>
          }
          ja={
            <>
              「レプリケーション」のレッスンでは、データ全体のコピーを何台かのノードに置きました。コピーはノードが故障したときに役立ちますが、どのレプリカもすべてのデータを保存しなければなりません。たとえば、アプリが20
              TBの投稿を持っていて、サーバー1台のディスクが4 TBだとします。レプリカを何台増やしても、データ全体を入れられるレプリカは1台もありません。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Partitioning splits the data into pieces called <strong>partitions</strong>, also known as shards. Each record
              has a key, such as a user ID or a username, and the key decides which partition the record belongs to. Each
              record belongs to exactly one partition, and each partition acts like a small database of its own. With the
              partitions on different nodes, 10 nodes can in theory store 10 times as much data and handle 10 times as many
              reads and writes as one node. In practice, each partition is also replicated. Its leader sits on one node and
              its followers on others, so one node can be the leader for some partitions and a follower for others.
            </>
          }
          ja={
            <>
              パーティショニング（分割）は、データを<strong>パーティション</strong>
              （シャードとも呼びます）という部分に分けます。どのレコードにも、ユーザーIDやユーザー名のようなキーがあり、キーによって、レコードがどのパーティションに入るかが決まります。どのレコードも、ちょうど1つのパーティションに属します。それぞれのパーティションは、小さな独立したデータベースのようにふるまいます。パーティションを別々のノードに置けば、理屈の上では10台のノードで、1台の10倍のデータを保存し、10倍の読み書きをさばけます。実際には、それぞれのパーティションもレプリケーションします。リーダーを1台のノードに、フォロワーを別のノードに置くので、1台のノードが、あるパーティションではリーダー、別のパーティションではフォロワーになります。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Splitting data raises four questions, and this lesson takes them in order. Which partition gets each key? How
              do you keep one node from doing most of the work? What moves when a node joins or leaves? How does a request
              find the node that holds its key? The word partition here has nothing to do with a{" "}
              <Term def={GLOSSARY.partitioning_networkPartition}>network partition</Term>, which is a kind of fault.
            </>
          }
          ja={
            <>
              データを分けると、4つの問いが出てきます。このレッスンでは、順番に答えていきます。それぞれのキーを、どのパーティションに入れるか。1台のノードに仕事が集中しないようにするには、どうするか。ノードが増えたり減ったりしたとき、何が動くか。リクエストは、自分のキーを持つノードをどうやって見つけるか。なお、ここでいうパーティションは、障害の一種である
              <Term def={GLOSSARY.partitioning_networkPartition}>ネットワーク分断</Term>とは関係ありません。
            </>
          }
        />
      </p>
      <KeyTerms
        terms={[
          {
            term: { en: "Partition (shard)", ja: "パーティション（シャード）" },
            def: {
              en: "One piece of a dataset that has been split up. Each record lives in exactly one partition, and a node usually holds several partitions.",
              ja: "分けたデータの1つ。どのレコードもちょうど1つのパーティションに入り、1台のノードはふつう、いくつものパーティションを持ちます。",
            },
          },
          {
            term: { en: "Key-range partitioning", ja: "キー範囲によるパーティショニング" },
            def: {
              en: "Each partition owns one continuous range of keys, such as every key from a to f. The keys stay in sorted order.",
              ja: "それぞれのパーティションが、aからfまでのような連続したキーの範囲を1つ受け持つ方式。キーは並べた順に保存されます。",
            },
          },
          {
            term: { en: "Hash partitioning", ja: "ハッシュによるパーティショニング" },
            def: {
              en: "A hash function turns each key into a number that looks random, and each partition owns a range of those numbers. Similar keys land far apart.",
              ja: "ハッシュ関数で各キーをでたらめに見える数に変え、その数の範囲をパーティションごとに受け持つ方式。似たキーどうしも、離れた場所に入ります。",
            },
          },
          {
            term: { en: "Skew", ja: "偏り" },
            def: {
              en: "An uneven split, where some partitions get more data or more requests than others.",
              ja: "分け方が不公平で、一部のパーティションにデータやリクエストが多く集まる状態。",
            },
          },
          {
            term: { en: "Hot spot", ja: "ホットスポット" },
            def: {
              en: "A partition, or a single key, that gets far more load than the rest. Its node slows everything down while the other nodes have little to do.",
              ja: "ほかよりはるかに多い負荷を受けるパーティションや、1つのキー。そのノードが全体の足を引っぱり、ほかのノードにはあまり仕事がありません。",
            },
          },
          {
            term: { en: "Rebalancing", ja: "リバランシング" },
            def: {
              en: "Moving partitions from one node to another when a node is added, removed or fails, so that the load is even again.",
              ja: "ノードを足したり外したり、ノードが故障したりしたときに、パーティションをノードからノードへ移して、負荷をまた均等にすること。",
            },
          },
          {
            term: { en: "Secondary index, local and global", ja: "セカンダリインデックス（ローカルとグローバル）" },
            def: {
              en: "An index on something other than the key, such as a car's color. A local index covers only the records in its own partition. A global index covers every partition, and is itself split by the value it indexes.",
              ja: "キー以外のもの、たとえば車の色で引くためのインデックス。ローカルインデックスは、自分のパーティションのレコードだけを受け持ちます。グローバルインデックスはすべてのパーティションを受け持ち、それ自体も、インデックスする値で分けられます。",
            },
          },
          {
            term: { en: "Request routing", ja: "リクエストのルーティング" },
            def: {
              en: "Deciding which node gets a request, from its key and the current table of which node holds which partition.",
              ja: "キーと、どのパーティションがどのノードにあるかという今の表をもとに、リクエストをどのノードへ送るか決めること。",
            },
          },
        ]}
      />
      <Callout kind="fact">
        <p>
          <T
            en="The same idea goes by many names. A partition is a shard in MongoDB and Elasticsearch, a region in HBase, a tablet in Bigtable, a vnode in Cassandra and Riak, and a vBucket in Couchbase."
            ja="同じものに、たくさんの名前があります。パーティションは、MongoDBやElasticsearchではシャード、HBaseではリージョン、Bigtableではタブレット、CassandraやRiakではvnode、CouchbaseではvBucketと呼ばれます。"
          />
        </p>
      </Callout>

      <h2>
        <T en="Which partition holds a key" ja="キーをどのパーティションに入れるか" />
      </h2>
      <p>
        <T
          en={
            <>
              The goal is to spread the data and the requests evenly. A skewed split helps much less, and in the worst case
              all the load lands on one partition while 9 of 10 nodes sit idle. Putting each record on a random node would
              spread the data evenly, but then every read would have to ask every node, because nobody knows where a key
              went.
            </>
          }
          ja={
            <>
              目標は、データとリクエストを均等にばらまくことです。分け方に偏りがあると、分けた効果はぐっと小さくなります。最悪の場合、負荷がすべて1つのパーティションに集まり、10台のうち9台は何もしません。レコードをでたらめなノードに置けばデータは均等になりますが、どのキーがどこへ行ったのかだれにもわからないので、読むたびにすべてのノードに聞くことになります。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              One method is <strong>key-range partitioning</strong>, which works like the volumes of a printed encyclopedia.
              Each partition owns a continuous range of keys, so anyone who knows the boundaries knows which partition to
              ask. Keys stay sorted inside each partition, so a range read such as every user from m to r touches few
              partitions. The boundaries follow the data, not the alphabet, because some letters start far more keys than
              others. Bigtable, HBase and MongoDB's ranged sharding use this method.
            </>
          }
          ja={
            <>
              1つめの方法は<strong>キー範囲によるパーティショニング</strong>
              で、紙の百科事典の巻の分け方と同じです。それぞれのパーティションが連続したキーの範囲を受け持つので、境目さえ知っていれば、どのパーティションに聞けばよいかわかります。パーティションの中ではキーが並べた順に入っているので、「mからrまでのユーザー全員」のような範囲読み取りは、少しのパーティションですみます。キーの頭文字には、多いものと少ないものがあるので、境目はアルファベットで均等にではなく、データに合わせて決めます。Bigtable、HBase、それにMongoDBの範囲シャーディングが、この方法を使っています。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              The weak spot is keys that arrive in order. If a sensor database uses the time of each reading as its key,
              every new reading falls in today's range, so one partition takes all the writes while the others wait.
              Putting the sensor name in front of the time spreads the writes across the sensors' partitions. The price is
              that a read for one stretch of time now has to ask each sensor's partition separately.
            </>
          }
          ja={
            <>
              弱点は、順番どおりにやって来るキーです。センサーのデータベースが測定の時刻をキーにすると、新しい測定はどれも「今日」の範囲に入ります。すると1つのパーティションがすべての書き込みを受け、ほかは待つだけになります。時刻の前にセンサー名を付けると、書き込みはセンサーごとのパーティションに散らばります。そのかわり、ある時間帯を読むときは、センサーごとのパーティションに1つずつ聞かなければなりません。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              The other method is <strong>hash partitioning</strong>. A hash function turns a key into a number that looks
              random, and the same key always gets the same number. Each partition owns a range of those numbers. Keys that
              sit next to each other in sorted order get unrelated numbers. In the first demo below, maya hashes to 51,561,
              olga to 23,203 and priya to 860, so three names in a row land on three different partitions. MongoDB uses
              a hash function called MD5, Cassandra uses MurmurHash3 (versions before 1.2 used MD5), and Voldemort uses the
              Fowler–Noll–Vo (FNV) hash. This lesson's demos
              use FNV-1a, which gives a number from 0 to about 4.3 billion. The first demo keeps only its top 16 bits, a
              number from 0 to 65,535. A hash spreads keys well but throws away their order, so in MongoDB's hashed mode a
              range read goes to every partition.
            </>
          }
          ja={
            <>
              もう1つの方法は<strong>ハッシュによるパーティショニング</strong>
              です。ハッシュ関数は、キーをでたらめに見える数に変えます。同じキーなら、いつも同じ数になります。それぞれのパーティションは、この数（ハッシュ値）の範囲を受け持ちます。並べたときにとなりどうしのキーでも、ハッシュ値はばらばらです。下の1つめのデモでは、mayaのハッシュ値は51,561、olgaは23,203、priyaは860です。並んだ3つの名前が、3つの別々のパーティションに入ります。MongoDBはMD5というハッシュ関数を、CassandraはMurmurHash3を、VoldemortはFowler–Noll–Vo（FNV）ハッシュを使います。Cassandraも、バージョン1.2より前はMD5を使っていました。このレッスンのデモはFNV-1aを使います。FNV-1aは0から約43億までの数を返し、1つめのデモではその上位16ビット、つまり0から65,535までの数だけを使います。ハッシュはキーをよく散らしますが、キーの順番は失われます。そのためMongoDBのハッシュ方式では、範囲読み取りがすべてのパーティションに送られます。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              A hash cannot fix one key that everyone wants. When a celebrity posts, thousands of fans may comment on the
              same post at once. The same key always has the same hash, so every write for that key goes to the same
              partition. The app has to split the key itself. A random two-digit number at the start or end of the key
              turns it into 100 keys on different partitions. Reads then have to fetch all 100 and combine them, so apps do
              this only for the few keys they know are hot.
            </>
          }
          ja={
            <>
              1つのキーにみんなが集まるときは、ハッシュでも防げません。有名人が投稿すると、何千人ものファンが同じ投稿に一斉にコメントすることがあります。同じキーのハッシュはいつも同じなので、そのキーへの書き込みは全部同じパーティションに行きます。そこでアプリが自分でキーを分けます。キーの先頭か末尾にランダムな2桁の数を付けると、1つのキーが、別々のパーティションに入る100個のキーになります。そのかわり、読むときは100個全部を取ってきてまとめる必要があります。だからこの工夫は、混むとわかっている少数のキーにだけ使います。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Key range or hash", ja: "キーの範囲か、ハッシュか" }}
        hint={{
          en: "The demo starts with sensor readings split by key range. All 24 writes land on node D, a hot spot, but the range read asks only 1 node. Switch to Hash of key and watch the writes spread while the range read now asks all 4 nodes, because hashing loses the order of the keys. Then go back to Key range and press Put the sensor name first. Try the other kinds of writes too.",
          ja: "最初は、センサーの測定値をキーの範囲で分けています。24件の書き込みがすべてノードDに入り、ノードDがホットスポットになります。でも、範囲読み取りが聞くのは1台だけです。「キーのハッシュ」に切り替えると、書き込みは散らばりますが、範囲読み取りは4台すべてに聞くことになります。ハッシュでキーの順番が失われるからです。次に「キーの範囲」に戻して、「センサー名を先頭に付ける」を押しましょう。ほかの種類の書き込みも試してみましょう。",
        }}
      >
        <PlacementStage />
      </Stage>
      <RealPhotos ids={["partitioning-micropaedia"]} />

      <h2>
        <T en="Adding a node" ja="ノードを増やす" />
      </h2>
      <p>
        <T
          en={
            <>
              Data grows, traffic grows, and machines fail. Each time, some partitions have to move to another node. That is{" "}
              <strong>rebalancing</strong>. Afterward the load should be even again. The database should keep serving
              reads and writes while data moves. And no more data should move than necessary, because every moved byte
              crosses the network.
            </>
          }
          ja={
            <>
              データは増え、アクセスも増え、マシンは故障します。そのたびに、いくつかのパーティションを別のノードへ移す必要があります。これが
              <strong>リバランシング</strong>
              です。終わったあとは、負荷がまた均等になっていなければなりません。移している最中も、データベースは読み書きを受けつけ続ける必要があります。そして、動かすデータは必要な分だけにします。動かすバイトは、どれもネットワークを通るからです。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              The obvious rule, node = hash(key) mod N, fails the last test. Here N is the number of nodes, and mod gives
              the remainder after division. Take a key whose hash is 123456. With 10 nodes it lives on node 6, because
              123456 ÷ 10 leaves a remainder of 6. Add an eleventh node and it moves to node 3, because 123456 mod 11 = 3.
              Most other keys move too, so nearly the whole dataset crosses the network.
            </>
          }
          ja={
            <>
              すぐ思いつく規則「ノード = hash(key) mod N」は、最後の条件を満たせません。Nはノードの台数で、modは割り算の余りを求める計算です。ハッシュが123456のキーを考えます。ノードが10台なら、123456
              ÷ 10 の余りは6なので、ノード6に入ります。11台目を足すと、123456 mod 11 = 3
              なので、ノード3へ移ります。ほかのキーもほとんどが移るので、データのほぼ全体がネットワークを渡ります。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              The usual fix is to create many more partitions than nodes at the start, for example 1,000 partitions for 10
              nodes, about 100 on each. A key's partition never changes. When a node joins, it takes a few whole partitions
              from the other nodes until the split is even again, and only those partitions move. Riak, Elasticsearch,
              Couchbase and Voldemort work this way. Databases that split by key range usually create partitions as the
              data grows instead. HBase splits a partition in two when it grows past 10 GB.
            </>
          }
          ja={
            <>
              よく使われる解決策は、最初からノードよりずっと多いパーティションを作っておくことです。たとえば10台のノードに1,000個のパーティションを作り、1台に約100個ずつ置きます。キーがどのパーティションに入るかは、ずっと変わりません。ノードが加わると、新しいノードはほかのノードからパーティションをいくつか丸ごともらい、また均等になったところで止めます。動くのは、そのパーティションだけです。Riak、Elasticsearch、Couchbase、Voldemortがこの方式です。キー範囲で分けるデータベースは、かわりに、データが増えるたびにパーティションを作ることが多いです。HBaseは、パーティションが10
              GBを超えると2つに分けます。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Add a node", ja: "ノードを足してみる" }}
        hint={{
          en: "Press Add a node while hash(key) mod N is on. The orange keys moved, and the line under the buttons counts them. Then switch to Fixed partitions and add a node again. Compare how many keys move each time.",
          ja: "「hash(key) mod Nで決める」のまま「ノードを1台増やす」を押しましょう。オレンジ色のキーが移動したキーで、ボタンの下の文がその数を数えます。次に「パーティション数を固定」に切り替えて、もう一度ノードを増やします。動いたキーの数を比べましょう。",
        }}
      >
        <RebalanceStage />
      </Stage>
      <RealPhotos ids={["partitioning-servers-16"]} />
      <p>
        <T
          en={
            <>
              After a move, requests have to find the partition's new home. That is <strong>request routing</strong>, and
              there are three common designs. A client can ask any node, and that node forwards the request if it does not
              hold the key. A client can go through a routing tier, a set of servers that only forward requests. Or the
              client can keep the table itself and connect straight to the right node. Many systems keep the official table
              in ZooKeeper, a separate service that stores small shared facts for a cluster, the group of nodes that run one database. It tells the routing tier
              whenever a partition moves to another node. HBase and
              SolrCloud work this way, and so did Kafka until version 4.0 replaced ZooKeeper in 2025. Cassandra and Riak
              spread changes by gossip instead, where each node passes what it hears on to a few other nodes.
            </>
          }
          ja={
            <>
              移したあとは、リクエストがパーティションの新しい置き場所を見つけなければなりません。これが
              <strong>リクエストのルーティング</strong>
              で、よく使われる作り方が3つあります。1つめは、クライアントがどのノードにでも聞き、そのノードがキーを持っていなければ転送する方法です。2つめは、転送だけをするサーバーの集まり、つまりルーティング層を通す方法です。3つめは、クライアント自身が表を持っていて、正しいノードに直接つなぐ方法です。多くのシステムは、正式な表をZooKeeperに置きます。ZooKeeperは、クラスタ（1つのデータベースを動かすノードの集まり）で共有する小さな情報を保存する、独立した協調サービスです。パーティションが別のノードへ移るたびに、ルーティング層へ知らせます。HBaseとSolrCloudはこの方式で、Kafkaも、2025年のバージョン4.0でZooKeeperをやめるまではそうでした。CassandraとRiakはかわりに、ゴシップという方法で変更を広めます。各ノードが、聞いた知らせを何台かのノードに伝えていく方法です。
            </>
          }
        />
      </p>
      <Callout kind="idea">
        <p>
          <T
            en="Automatic rebalancing can make an outage worse. Suppose one node is overloaded and answers slowly. The other nodes decide it is dead and start moving its partitions away. The copying adds load to that node, to the others and to the network. That can cause a cascading failure, where each failure causes the next. For this reason Couchbase, Riak and Voldemort propose a new assignment and wait for an administrator to approve it."
            ja="自動のリバランシングは、障害を悪化させることがあります。1台のノードが混みすぎて、返事が遅くなったとします。ほかのノードはそのノードが死んだと判断し、パーティションをよそへ移し始めます。するとコピーの作業が、そのノードにも、ほかのノードにも、ネットワークにも負荷をかけます。その結果、1つの故障が次の故障を呼ぶ、連鎖的な故障になることがあります。そのためCouchbase、Riak、Voldemortは、新しい割り当てを提案するだけにして、管理者が承認するまで待ちます。"
          />
        </p>
      </Callout>

      <h2>
        <T en="How to measure it" ja="測り方" />
      </h2>
      <p>
        <T
          en="Four numbers tell you whether a partitioning scheme works. They measure how uneven the load is, how much data moves when the cluster changes, how many partitions one request waits for, and how big each partition is."
          ja="パーティショニングがうまくいっているかは、4つの数でわかります。負荷がどれだけ偏っているか、クラスタを変えたときにどれだけのデータが動くか、1つのリクエストがいくつのパーティションを待つか、そして1つのパーティションがどれだけ大きいかです。"
        />
      </p>
      <Metrics
        rows={[
          {
            name: { en: "Skew: busiest ÷ average", ja: "偏り：いちばん忙しいノード ÷ 平均" },
            how: {
              en: (
                <>
                  Count the requests or bytes on each node over a minute, then divide the largest count by the average. 1.0
                  is perfectly even, and 2.0 means one node does twice its share. Cassandra's <code>nodetool toppartitions</code>{" "}
                  and DynamoDB's CloudWatch Contributor Insights list the busiest keys.
                </>
              ),
              ja: (
                <>
                  ノードごとのリクエスト数かバイト数を1分間数え、いちばん大きい数を平均で割ります。1.0なら完全に均等で、2.0なら1台が割り当ての2倍の仕事をしています。Cassandraの
                  <code>nodetool toppartitions</code>や、DynamoDBのCloudWatch Contributor Insightsが、いちばん忙しいキーを一覧にします。
                </>
              ),
            },
            example: {
              en: "DynamoDB gives each partition at most 3,000 read units and 1,000 write units per second. One write unit is one write of up to 1 KB per second, so DynamoDB slows down or refuses writes to one key written more than 1,000 times a second, however idle the rest of the table is (AWS DynamoDB Developer Guide).",
              ja: "DynamoDBは、1つのパーティションに1秒あたり最大3,000読み取りユニットと1,000書き込みユニットを割り当てます。1書き込みユニットで、1 KBまでの書き込みを1秒に1回できます。だから1秒に1,000回より多く書かれるキーへの書き込みは、テーブルのほかの部分がどれだけ空いていても、遅らされたり断られたりします（AWS DynamoDB開発者ガイド）。",
            },
          },
          {
            name: { en: "Data moved per change", ja: "変更1回で動くデータの割合" },
            how: {
              en: "Keys that changed node ÷ all keys, after nodes are added or removed. Going from N to N + 1 nodes, the least possible is 1 / (N + 1), the new node's fair share. hash mod N moves about N / (N + 1) of the keys.",
              ja: "ノードを足したり外したりしたあと、別のノードへ移ったキーの数 ÷ キー全体の数。N台からN + 1台にするとき、最小は新しいノードの取り分の 1 / (N + 1) です。hash mod N では、キーのおよそ N / (N + 1) が動きます。",
            },
            example: {
              en: "From 10 to 11 nodes, hash mod N moves about 10 of every 11 keys (91%), and fixed partitions move about 1 in 11 (9%). In 2023 Notion moved all 480 shards from 32 machines onto 96 new, smaller ones, 5 per machine. If Notion had kept its 32 old machines and added 64 new ones, at least 2 of every 3 shards would still have had to move, because the new machines' fair share is 64 of 96 (Notion engineering blog, July 2023).",
              ja: "10台から11台にすると、hash mod N ではキーの約11個に10個（91%）が動き、パーティション数を固定した方式では約11個に1個（9%）です。Notionは2023年に、480のシャードすべてを32台のマシンから、新しく用意した小さめのマシン96台へ、1台に5つずつ移しました。もし古い32台を残して新しいマシンを64台足していたとしても、96台のうち64台分が新しいマシンの取り分なので、少なくともシャードの3つに2つは動かす必要がありました（Notionのエンジニアリングブログ、2023年7月）。",
            },
          },
          {
            name: { en: "Fan-out: partitions per request", ja: "ファンアウト：1つのリクエストが待つパーティションの数" },
            how: {
              en: "Count the partitions a request has to hear from before it can answer. If each partition is slow with chance p, a request that waits for k partitions is slow with chance 1 − (1 − p)^k.",
              ja: "リクエストが答えを返すまでに、返事を待たなければならないパーティションの数を数えます。どのパーティションも確率pで遅いなら、k個を待つリクエストが遅くなる確率は 1 − (1 − p)^k です。",
            },
            example: {
              en: (
                <>
                  If each server is slow 1 time in 100 and one request needs answers from 100 servers, 63% of requests are
                  slow (Dean and Barroso, <cite>The Tail at Scale</cite>, Communications of the ACM, February 2013).
                </>
              ),
              ja: (
                <>
                  どのサーバーも100回に1回遅く、1つのリクエストが100台のサーバーの答えを必要とするなら、リクエストの63%が遅くなります（Dean、Barroso「<cite>The Tail at Scale</cite>」、Communications of the ACM、2013年2月）。
                </>
              ),
            },
          },
          {
            name: { en: "Partition size", ja: "パーティションの大きさ" },
            how: {
              en: "Bytes of data ÷ number of partitions. Big partitions take long to move or to rebuild after a failure. Tiny ones cost bookkeeping on every node.",
              ja: "データのバイト数 ÷ パーティションの数。大きすぎると、移したり故障のあと作り直したりするのに時間がかかります。小さすぎると、どのノードでも管理の手間がふえます。",
            },
            example: {
              en: "HBase splits a region at 10 GB by default (hbase.hregion.max.filesize = 10737418240 bytes). Discord kept each Cassandra partition under 100 MB by putting about 10 days of one channel's messages in it (Discord engineering blog, January 2017).",
              ja: "HBaseは、初期設定でリージョンが10 GBになると分けます（hbase.hregion.max.filesize = 10737418240バイト）。Discordは、1つのチャンネルのメッセージ約10日分を1つのパーティションに入れて、Cassandraのパーティションを100 MB未満に保ちました（Discordのエンジニアリングブログ、2017年1月）。",
            },
          },
        ]}
      />
      <p>
        <T
          en={
            <>
              Fan-out matters most when you search by something other than the key. On a used-car site partitioned by
              listing ID, a search for red cars needs a <strong>secondary index</strong> on color. With a local index, each
              partition indexes only its own cars. A new listing touches one partition, but a search has to ask every
              partition and merge the answers, which is called scatter/gather. With a global index, the index itself is
              split by term, such as color:red, so a search asks one partition. A new listing then has to update the car's
              partition plus the partitions for its color and its make, the company that built it, such as Honda.
            </>
          }
          ja={
            <>
              ファンアウトがいちばん効いてくるのは、キー以外のもので探すときです。出品IDでパーティションを分けた中古車サイトで赤い車を探すには、色の
              <strong>セカンダリインデックス</strong>
              が必要です。ローカルインデックスでは、それぞれのパーティションが自分の車だけをインデックスします。新しい出品は1つのパーティションですみますが、検索はすべてのパーティションに聞いて答えをまとめなければなりません。これをスキャッター・ギャザーと呼びます。グローバルインデックスでは、インデックス自体が「color:red」のような語（term）ごとに分けられるので、検索は1つのパーティションに聞くだけですみます。そのかわり新しい出品では、車のパーティションに加えて、色とメーカー（Hondaなど）のパーティションも更新しなければなりません。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Keeping a global index exactly up to date would need all those partitions to change together as one unit,
              so most databases update it a moment later, asynchronously. DynamoDB says its global secondary indexes catch up
              within a fraction of a second in normal conditions. MongoDB, Cassandra, Elasticsearch and SolrCloud use local
              indexes.
            </>
          }
          ja={
            <>
              グローバルインデックスをいつもぴったり最新にするには、それらのパーティションをひとまとまりで同時に変える必要があります。そこで多くのデータベースは、少し遅れて非同期に更新します。DynamoDBは、ふだんならグローバルセカンダリインデックスは1秒もかからずに追いつくとしています。MongoDB、Cassandra、Elasticsearch、SolrCloudは、ローカルインデックスを使っています。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Find the red cars", ja: "赤い車を探す" }}
        hint={{
          en: "With Local index and Search for red cars, drag the Partitions slider to the right. Watch the chance of a slow answer climb, because the search asks every partition. Then switch to Global index. The search now asks one partition, but List a red Honda asks up to three.",
          ja: "「ローカルインデックス」と「赤い車を検索する」のまま、パーティション数のスライダーを右へ動かしましょう。検索がすべてのパーティションに聞くので、答えが遅くなる確率が上がっていきます。次に「グローバルインデックス」に切り替えます。検索が聞くのは1つのパーティションだけになりますが、「赤いHondaを出品する」は最大3つに聞きます。",
        }}
      >
        <FanoutStage />
      </Stage>

      <h2>
        <T en="In real life" ja="本物を見てみよう" />
      </h2>
      <p>
        <T
          en={
            <>
              <strong>Twitter, 2010.</strong> In September 2010, the news site Mashable reported that 3% of Twitter's
              servers were set aside for Justin Bieber. Martin Kleppmann's book Designing Data-Intensive Applications uses the
              report as its example of a hot key. One celebrity's tweet sends
              a burst of reads and writes to one user ID, and hashing that ID always picks the same partition.
            </>
          }
          ja={
            <>
              <strong>Twitter（2010年）。</strong>
              2010年9月、ニュースサイトのMashableは、Twitterのサーバーの3%がジャスティン・ビーバーのために使われていると報じました。マーティン・クレップマン（Martin Kleppmann）の本『データ指向アプリケーションデザイン』は、この記事をホットなキーの例として挙げています。有名人の1回のツイートが、1つのユーザーIDに読み書きを集中させます。そのIDをハッシュしても、選ばれるパーティションはいつも同じです。
            </>
          }
        />
      </p>
      <RealPhotos ids={["partitioning-bieber"]} />
      <p>
        <T
          en={
            <>
              <strong>Discord, 2017 to 2023.</strong> Discord picks each message's partition by a key made of two parts,
              the channel and a bucket. A bucket is a fixed window of about 10 days. Inside a partition, messages are sorted by ID, which grows with
              time, so loading a channel's recent history reads one partition. This is a compound key. One part of the key
              picks the partition, and the rest sets the order inside it. Busy channels in large Discord communities, which Discord calls servers, still
              became hot partitions. By early 2022 the cluster had grown to 177 Cassandra nodes. Discord moved the messages to 72
              nodes of ScyllaDB, a database compatible with Cassandra, in May 2022 and put a service in front that merges identical requests for the same rows into
              one query. Reading old messages went from a p99 between 40 and 125 ms to 15 ms.
            </>
          }
          ja={
            <>
              <strong>Discord（2017〜2023年）。</strong>
              Discordは、チャンネルとバケットの2つを組み合わせたキーで、メッセージのパーティションを決めています。バケットは約10日間という決まった期間です。パーティションの中では、時間とともに大きくなるIDの順にメッセージが並ぶので、あるチャンネルの最近の履歴は1つのパーティションを読むだけで取れます。これが複合キーです。キーの一部がパーティションを決め、残りがその中の順番を決めます。それでも、大きなコミュニティ（Discordでは「サーバー」と呼びます）のにぎやかなチャンネルは、ホットなパーティションになりました。2022年のはじめには、クラスタはCassandraのノード177台にまで増えていました。Discordは2022年5月に、Cassandra互換のデータベースScyllaDBのノード72台へメッセージを移し、同じ行への同じリクエストを1回の問い合わせにまとめるサービスを手前に置きました。古いメッセージを読むときのp99は、40〜125
              msから15 msになりました。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              <strong>Notion, 2021 and 2023.</strong> In 2021 Notion split its PostgreSQL database into 480 shards, 15
              on each of 32 machines. It partitioned by workspace ID, so the pages of one workspace stay together. The team
              chose 480 because it divides evenly by many numbers, so the cluster can grow in small steps, such as from 32
              to 40 to 48 machines. In 2023 Notion moved every shard from the 32 machines onto 96 new, smaller ones. The number of shards stayed at
              480, and each machine went from 15 shards to 5. That is the fixed-partition strategy from the Add a node stage.
            </>
          }
          ja={
            <>
              <strong>Notion（2021年と2023年）。</strong>
              2021年、NotionはPostgreSQLのデータベースを480個のシャードに分け、32台のマシンに15個ずつ置きました。ワークスペースIDで分けたので、1つのワークスペースのページはまとまったままです。480を選んだのは、多くの数で割り切れるからです。32台、40台、48台のように、少しずつ増やせます。2023年には、すべてのシャードを32台のマシンから、新しく用意した小さめのマシン96台へ移しました。シャードの数は480のままで、1台あたり15個から5個になりました。「ノードを足してみる」のステージで試した、パーティション数を固定する方式そのものです。
            </>
          }
        />
      </p>
    </MotionConfig>
  );
}
