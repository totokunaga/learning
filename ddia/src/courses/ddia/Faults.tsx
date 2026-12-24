import { MotionConfig } from "motion/react";
import { Callout, KeyTerms, Metrics, type KeyTerm, type Metric } from "../../components/ui";
import { RealPhotos } from "../../components/RealPhotos";
import { T } from "../../i18n";
import { RequestStage } from "./faults/RequestStage";
import { LeaseStage } from "./faults/LeaseStage";
import { ClockStage } from "./faults/ClockStage";
import "./Faults.css";

const TERMS: readonly KeyTerm[] = [
  {
    term: { en: "Partial failure", ja: "部分故障" },
    def: {
      en: "Some parts of a system break while the rest keeps running. The parts that still run often can't tell which parts broke.",
      ja: "システムの一部だけが壊れて、残りは動き続けることです。動いている部分には、どこが壊れたのかわからないことがよくあります。",
    },
  },
  {
    term: { en: "Network partition", ja: "ネットワーク分断" },
    def: {
      en: "A network fault that cuts some nodes off from the others while both sides keep running. It has nothing to do with the partitions (shards) of the Partitioning lesson.",
      ja: "ネットワークの障害で、一部のノードがほかのノードから切り離されることです。どちらの側も動き続けます。「パーティショニング」のレッスンのパーティション（シャード）とは関係ありません。",
    },
  },
  {
    term: { en: "Timeout", ja: "タイムアウト" },
    def: {
      en: "A limit on how long a node waits for a reply. When the limit passes, the node gives up and assumes something went wrong, without knowing what.",
      ja: "ノードが返事を待つ時間の上限です。上限をこえると、ノードは待つのをやめて「何かがおかしい」と考えます。何が起きたのかはわかりません。",
    },
  },
  {
    term: { en: "Unbounded delay", ja: "上限のない遅延" },
    def: {
      en: "Ethernet, the usual wired network inside a building, and the internet deliver each message as fast as they can but promise no maximum time. A message can always take longer than any timeout you pick.",
      ja: "建物の中のふつうの有線ネットワークであるイーサネットや、インターネットは、メッセージをできるだけ速く届けますが、最大の時間は約束しません。どんなタイムアウトを選んでも、それより遅れるメッセージがありえます。",
    },
  },
  {
    term: { en: "Time-of-day and monotonic clocks", ja: "時刻時計とモノトニック時計" },
    def: {
      en: "A time-of-day clock tells the date and time and can jump backward when it is corrected. A monotonic clock only moves forward, so it is the one to use for measuring how long something took.",
      ja: "時刻時計は日付と時刻を教えてくれますが、修正されると過去に跳ぶことがあります。モノトニック時計は前にしか進まないので、何かにかかった時間を測るときはこちらを使います。",
    },
  },
  {
    term: { en: "Clock skew and NTP", ja: "時計のずれ（クロックスキュー）とNTP" },
    def: {
      en: "Clock skew is the difference between two machines' clocks. Each computer keeps time with a quartz crystal, which runs a little fast or slow. This is called drift. NTP, the Network Time Protocol, keeps pulling each clock back toward the time that time servers report.",
      ja: "クロックスキューは、2台のマシンの時計の差です。コンピュータは水晶振動子で時間を測りますが、水晶は少し速く進んだり遅れたりします。これをドリフト（ずれ）といいます。NTP（ネットワーク・タイム・プロトコル）は、時刻サーバーが知らせる時刻に向けて、それぞれの時計を引きもどし続けます。",
    },
  },
  {
    term: { en: "Process pause", ja: "プロセスの一時停止" },
    def: {
      en: "A stretch of time when a program stops running without noticing, for example while its garbage collector, the part of the language that frees unused memory, runs. Meanwhile other nodes may decide that it is dead.",
      ja: "プログラムが、自分では気づかないまま止まっている時間です。たとえば、使わなくなったメモリを片づけるガベージコレクタが動いているあいだです。そのあいだに、ほかのノードは「止まった」と判断するかもしれません。",
    },
  },
  {
    term: { en: "Lease and fencing token", ja: "リースとフェンシングトークン" },
    def: {
      en: "A lease is a lock that runs out by itself after a set time. A fencing token is a number that grows each time the lease is handed out, so the storage can reject a write that carries an old number.",
      ja: "リースは、決まった時間がたつと自動で切れるロックです。フェンシングトークンは、リースを渡すたびに大きくなる番号です。ストレージは古い番号のついた書き込みを拒否できます。",
    },
  },
];

const METRICS: readonly Metric[] = [
  {
    name: { en: "Round-trip time, and the timeout set from it", ja: "往復時間と、そこから決めるタイムアウト" },
    how: {
      en: (
        <>
          The round-trip time is how long a message takes to reach another node and come back. <code>ping</code> prints
          each round trip in ms. Collect round trips for days on many machines, read the p99 and p99.9 as in the
          Reliable, scalable, maintainable lesson, and set the timeout well above those slowest round trips.
        </>
      ),
      ja: (
        <>
          往復時間は、メッセージがほかのノードに届いて戻ってくるまでの時間です。<code>ping</code>は1回ごとの往復時間をmsで表示します。何日分も、たくさんのマシンで集めて、「信頼性・スケーラビリティ・保守性」のレッスンのようにp99やp99.9を読み、タイムアウトはそのいちばん遅い往復より十分長くします。
        </>
      ),
    },
    example: {
      en: "Kubernetes is a system that runs programs across a cluster. It keeps the cluster's state in a store called etcd. By default, etcd waits 1,000 ms before it starts electing a new leader. Its tuning guide says this timeout must be at least 10 times the round-trip time between nodes.",
      ja: "Kubernetesは、クラスタ全体でプログラムを動かすシステムです。クラスタの状態は、etcdという保存先に置きます。etcdは標準で、新しいリーダーを選び始めるまで1,000 ms待ちます。etcdのチューニングガイドには、このタイムアウトはノード間の往復時間の10倍以上にすること、とあります。",
    },
  },
  {
    name: { en: "Network faults per month", ja: "1か月あたりのネットワーク障害の数" },
    how: {
      en: "Count the times a link or a switch stopped carrying traffic, from switch logs and outage reports.",
      ja: "リンクやスイッチが通信を運ばなくなった回数を、スイッチのログや障害の報告から数えます。",
    },
    example: {
      en: "About 12 a month in one medium-sized data center. Half cut off a single machine and half cut off a whole rack (Leners and others, EuroSys 2015).",
      ja: "ある中規模のデータセンターで、1か月に約12回。半分は1台のマシンを、残りの半分はラック1つをまるごと切り離しました（Lenersら、EuroSys 2015）。",
    },
  },
  {
    name: { en: "Pause length", ja: "一時停止の長さ" },
    how: {
      en: (
        <>
          A Java program started with <code>-Xlog:gc</code> logs every garbage collection pause in ms. On a virtual
          machine, <code>top</code> shows steal time as <code>st</code>, the share of time the host ran other machines
          instead of yours.
        </>
      ),
      ja: (
        <>
          Javaのプログラムを<code>-Xlog:gc</code>
          をつけて起動すると、ガベージコレクションで止まった時間を1回ごとにmsで記録します。仮想マシンでは、<code>top</code>
          の<code>st</code>（スチール時間）が、ホストがあなたのマシンのかわりにほかのマシンを動かしていた時間の割合を示します。
        </>
      ),
    },
    example: {
      en: "Garbage collection pauses that stop the whole program have been known to last several minutes. A virtual machine that shares a CPU core is often paused for tens of ms while another one runs (Kleppmann, Designing Data-Intensive Applications, chapter 8).",
      ja: "プログラム全体を止めるガベージコレクションが、数分続いた例があります。CPUコアを共有する仮想マシンは、ほかのマシンが動くあいだ、数十 ms止まることがよくあります（Kleppmann『データ指向アプリケーションデザイン』第8章）。",
    },
  },
  {
    name: { en: "Clock offset", ja: "時計のずれの大きさ" },
    how: {
      en: (
        <>
          <code>chronyc tracking</code> or <code>ntpq -p</code> shows how far the machine's clock is from its NTP servers.
          The worst skew is about the drift rate times the time since the last sync.
        </>
      ),
      ja: (
        <>
          <code>chronyc tracking</code>や<code>ntpq -p</code>
          で、そのマシンの時計がNTPサーバーからどれだけずれているかがわかります。最大のずれは、だいたい「ずれる速さ×最後に同期してからの時間」です。
        </>
      ),
    },
    example: {
      en: "Google assumes its server clocks drift by up to 200 ppm, parts per million. That is 0.2 ms of error every second, which adds up to 6 ms in 30 s and 17 s in a day. Over the internet, NTP gets within about 35 ms at best, with spikes near 1 s (Kleppmann, Designing Data-Intensive Applications, chapter 8).",
      ja: "Googleは、サーバーの時計が最大200 ppm（ppmは100万分の1）ずれると考えています。1秒ごとに0.2 msの誤差で、30秒で6 ms、1日で17秒になります。インターネット越しのNTPでは、うまくいっても約35 msまでしか合わず、ときどき1秒近くずれます（Kleppmann『データ指向アプリケーションデザイン』第8章）。",
    },
  },
];

export default function FaultsLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        <T
          en="An online shop runs its checkout on several servers. When a customer pays, the web server sends a request to the payment server and waits. Usually the reply comes back in a few milliseconds. Sometimes nothing comes back. The web server can't look inside the payment server. All it knows is that no reply arrived. Was the card charged or not?"
          ja="あるネットショップは、会計の処理を何台かのサーバーで動かしています。客が支払うと、Webサーバーは決済サーバーにリクエストを送って待ちます。ふつうは数ミリ秒で返事が来ます。でもときどき、何も返ってきません。Webサーバーは決済サーバーの中をのぞけません。わかるのは「返事が来ない」ことだけです。カードの代金は引き落とされたのでしょうか、それとも、まだでしょうか？"
        />
      </p>

      <h2>
        <T en="Why many computers fail differently from one" ja="たくさんのコンピュータは、1台とはちがう壊れ方をする" />
      </h2>
      <p>
        <T
          en="On one computer, a fault usually stops everything at once. The program crashes or the machine freezes, and you restart it. Computers are built this way on purpose, because a crash is easier to handle than a wrong answer. Computers connected by a network don't fail that way. One machine can be down while the others run. A cable can drop some messages and pass others. A clock can be off by seconds while everything else looks fine. This is called a partial failure. Computers that work together over a network as one system form a distributed system, and partial failure is what makes distributed systems hard."
          ja="1台のコンピュータでは、障害が起きるとたいてい全部がいっしょに止まります。プログラムが落ちるか、マシンが固まるかして、再起動します。コンピュータはわざとこう作られています。まちがった答えを返すより、止まるほうが扱いやすいからです。ネットワークでつながったコンピュータは、こういう壊れ方をしません。1台が止まっても、ほかは動いています。ケーブルが、一部のメッセージだけを落とすこともあります。ほかは全部正常に見えるのに、時計だけが何秒もずれていることもあります。これを部分故障といいます。ネットワークでつながり、1つのシステムとしていっしょに働くコンピュータの集まりを、分散システムと呼びます。分散システムが難しいのは、この部分故障があるからです。"
        />
      </p>
      <p>
        <T
          en="With thousands of machines, something is always broken. One study of a medium-sized data center counted about 12 network faults a month. Once, a driver crashed a pickup truck into a data center's air conditioning. Software can't stop these things from happening, so it has to expect them. This lesson looks at the trouble that networks, clocks and paused programs cause, and at what one node can know about another."
          ja="マシンが何千台もあれば、どこかが必ず壊れています。ある中規模のデータセンターを調べた研究では、ネットワークの障害が1か月に約12回ありました。データセンターの空調設備に、ピックアップトラックが突っこんだこともあります。こうしたことは、ソフトウェアでは防げません。だから、起きるものとして作る必要があります。このレッスンでは、ネットワーク、時計、止まるプログラムが起こす問題と、あるノードがほかのノードについて何を知りうるのかを見ていきます。"
        />
      </p>
      <KeyTerms terms={TERMS} />

      <h2>
        <T en="A request, a timeout and a guess" ja="リクエストとタイムアウトと推測" />
      </h2>
      <p>
        <T
          en={
            <>
              A node can learn about another node only by sending it messages, which travel as <b>packets</b>, small chunks
              of data. Between two servers, the packets pass through <b>switches</b>, boxes that forward each packet toward
              its destination. When node A sends a request to node B and no reply comes, at least six different things
              may have happened. The request may be lost, or stuck in a switch's queue. B may have crashed. B may have
              paused, for example while its <b>garbage collector</b>, the part of the language that frees unused memory,
              stops the program. Or B did the work, and its reply got lost or stuck. Every time, A sees the same
              thing. Nothing comes back.
            </>
          }
          ja={
            <>
              ノードがほかのノードについて知る方法は、メッセージを送ることだけです。メッセージは<b>パケット</b>
              という小さなデータのかたまりになって運ばれます。2台のサーバーのあいだでは、パケットは<b>スイッチ</b>
              を通ります。スイッチは、パケットを行き先へ向けて転送する機械です。ノードAがノードBにリクエストを送って返事が来ないとき、少なくとも6通りのことが考えられます。リクエストが消えたか、スイッチの列で止まっているのかもしれません。Bが落ちたのかもしれません。Bが一時停止しているのかもしれません。たとえば<b>ガベージコレクタ</b>
              （使わなくなったメモリを片づける、言語の仕組み）がプログラムを止めているときです。あるいは、Bは処理を終えたのに、返事が消えたか、止まっているのかもしれません。どの場合も、Aに見えるのは同じです。何も来ないのです。
            </>
          }
        />
      </p>
      <p>
        <T
          en="So A uses a timeout. After a set time it stops waiting and assumes that B is dead. A short timeout gives up on nodes that were only slow. A long timeout makes users wait longer before a crashed node is replaced. No timeout is always right, because the delay has no upper limit. Most of the delay is time spent waiting in line. A switch has many ports, the sockets that cables plug into. When several machines send through the same port at once, the switch puts their packets in a line, called a queue. A packet can wait in that queue far longer than it spends on the wire."
          ja="そこでAはタイムアウトを使います。決まった時間がたったら待つのをやめて、「Bは止まった」とみなします。タイムアウトが短いと、遅かっただけのノードまで見限ってしまいます。長いと、落ちたノードを入れかえるまで、利用者を長く待たせます。遅れには上限がないので、いつでも正しいタイムアウトはありません。遅れのほとんどは、列に並んで待つ時間です。スイッチには、ケーブルを差しこむ口であるポートがたくさんあります。何台ものマシンが同じポートを通して同時に送ると、スイッチはパケットを列（キュー）に並べます。パケットがこの列で待つ時間は、ケーブルの上を進む時間よりずっと長くなることがあります。"
        />
      </p>
      <RequestStage />
      <RealPhotos ids={["faults-switch-rack"]} />
      <Callout kind="fact">
        <p>
          <T
            en="A network link can work in one direction only. One network card dropped every packet coming in while it kept sending packets out. The node behind it never heard a single request, so it never answered one. The other nodes decided it was dead, even though it was running and still sending its own messages."
            ja="ネットワークの回線は、片方向だけ動くことがあります。あるネットワークカードは、入ってくるパケットをすべて落としながら、出ていくパケットは送り続けました。このカードを持つノードには、リクエストが1つも届かないので、1つも答えられません。ほかのノードはそのノードを「止まった」と判断しました。実際には動いていて、自分のメッセージを送り続けていたのにです。"
          />
        </p>
      </Callout>
      <p>
        <T
          en={
            <>
              Timeouts need a clock, and every computer has two. The time-of-day clock gives the date and time as the
              number of seconds since midnight on 1 January 1970 in UTC, Coordinated Universal Time, the world's standard
              time. NTP corrects it, and a correction can make it jump backward. The monotonic clock counts from some fixed
              point, such as when the machine started, and never goes backward. NTP can only make it run up to 0.05% faster or slower. To measure a timeout, read the
              monotonic clock twice and subtract.
            </>
          }
          ja={
            <>
              タイムアウトには時計が必要です。どのコンピュータにも時計が2つあります。時刻時計は、日付と時刻を「UTC（世界の標準時）の1970年1月1日0時からの秒数」で表します。NTPが修正するので、修正のときに過去へ跳ぶことがあります。モノトニック時計は、マシンが起動したときのような、ある時点から数えていて、けっして戻りません。モノトニック時計に対してNTPができるのは、進み方を最大0.05%速めたり遅めたりすることだけです。タイムアウトを測るときは、モノトニック時計を2回読んで引き算します。
            </>
          }
        />
      </p>
      <p>
        <T
          en="A program can also stop without warning. The Java garbage collector sometimes stops the whole program at once, and such pauses have lasted minutes. A virtual machine, a simulated computer that shares a real machine with others, can be suspended and moved to another real machine. A laptop sleeps when you close its lid. The paused program doesn't notice. When it resumes, it carries on from the line where it stopped, while the rest of the system may have decided that it is dead."
          ja="プログラムは、前ぶれなく止まることもあります。Javaのガベージコレクタは、ときどきプログラム全体をいっせいに止めます。それが数分続いたこともあります。仮想マシン（1台の本物のマシンをほかと分けあう、ソフトウェアで作ったコンピュータ）は、一時停止させて別の本物のマシンへ移せます。ノートパソコンはふたを閉じると眠ります。止まったプログラムは、止まったことに気づきません。動きだすと、止まった行の続きから実行します。そのあいだに、システムのほかの部分は「止まった」と判断しているかもしれません。"
        />
      </p>
      <p>
        <T
          en="Pauses break leases. Say only one client may write a file at a time. A client first gets a lease from a lock service, a server that hands out locks, and the lease runs out after 10 seconds. Client 1 checks that its lease is still valid, then freezes for 15 seconds. Its lease runs out, and client 2 gets the lease. Then client 1 wakes up and writes, sure that it still holds the lease. The database HBase once had this bug. The fix is a fencing token. With each lease, the lock service hands out a number that is one bigger than the last, such as 33 and then 34. The storage remembers the biggest token it has seen and rejects any write with a smaller one."
          ja="一時停止は、リースのしくみを壊します。ファイルに書き込めるクライアントは一度に1つだけ、とします。クライアントはまず、ロックを配るサーバーであるロックサービスから、リースをもらいます。リースは10秒で切れます。クライアント1は、リースがまだ有効なことを確かめたあと、15秒止まります。そのあいだにリースが切れ、クライアント2がリースをもらいます。そこでクライアント1が動きだし、まだリースを持っていると信じて書き込みます。データベースのHBaseには、実際にこのバグがありました。解決策はフェンシングトークンです。ロックサービスはリースを渡すたびに、前より1大きい番号を渡します。たとえば33の次は34です。ストレージは、それまでに見たいちばん大きいトークンを覚えておき、それより小さいトークンの書き込みを拒否します。"
        />
      </p>
      <LeaseStage />
      <p>
        <T
          en={
            <>
              Fencing works only if clients are honest. A client that wants to cheat can send a made-up token. A node
              that lies, by sending false or corrupted messages, has a <b>Byzantine fault</b>. Most algorithms that
              survive liars need more than two-thirds of the nodes to work correctly, so 4 nodes can survive 1 liar.
              Flight control computers need this, because radiation can corrupt their memory. So do blockchains such as
              Bitcoin. A blockchain is a record of payments that many strangers keep copies of, and nobody trusts anybody. A data center where one company runs every node usually doesn't need this protection.
            </>
          }
          ja={
            <>
              フェンシングが役に立つのは、クライアントが正直なときだけです。ずるをしたいクライアントは、でたらめなトークンを送れます。うその内容や壊れた内容のメッセージを送るノードの障害を、<b>ビザンチン障害</b>
              といいます。うそつきがいても動くアルゴリズムのほとんどは、ノードの3分の2より多くが正しく動いている必要があります。4台なら、うそつきは1台までです。放射線でメモリが壊れることのある航空機の制御コンピュータには、これが必要です。Bitcoinのようなブロックチェーンも同じです。ブロックチェーンは、たくさんの知らない人どうしがコピーを持ち合う支払いの記録で、だれもほかの人を信用していません。1つの会社がすべてのノードを動かすデータセンターでは、ふつう必要ありません。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              To reason about all this, designers write down a <b>system model</b>, a list of what an algorithm may assume.
              The model that fits most real systems says three things. Delays, pauses and clock errors usually stay under
              some limit, but sometimes they don't. A node can crash at any moment. When it comes back, it has lost its
              memory but kept what it saved on disk.
            </>
          }
          ja={
            <>
              こうしたことを考えるために、設計者は<b>システムモデル</b>
              を書き出します。アルゴリズムが前提にしてよいことの一覧です。現実のシステムの多くに合うモデルは、次の3つを前提にします。1つめに、遅れ、一時停止、時計の誤差は、ふだんはある上限におさまりますが、ときどきこえます。2つめに、ノードはいつでも落ちる可能性があります。3つめに、もどってきたノードはメモリの中身を失っていますが、ディスクに保存したものは残っています。
            </>
          }
        />
      </p>

      <h2>
        <T en="Measuring delays, pauses and clocks" ja="遅れ、一時停止、時計を測る" />
      </h2>
      <p>
        <T
          en="These problems don't go away, but you can measure how big they are and choose timeouts and alarms from the numbers. Measure round-trip times over a long period and on many machines, and pick a timeout from how widely they spread. Watch how far each clock is from the others, and remove a node whose clock drifts too far before it does damage."
          ja="こうした問題はなくなりませんが、どれくらい大きいかは測れます。そして、その数字からタイムアウトや警報の値を決められます。往復時間は、長い期間にわたって、たくさんのマシンで測り、そのばらつきからタイムアウトを選びます。それぞれの時計がほかとどれだけずれているかも見張り、ずれすぎたノードは、問題を起こす前にクラスタから外します。"
        />
      </p>
      <Metrics rows={METRICS} />
      <p>
        <T
          en={
            <>
              Clock skew matters most when a database orders writes by their timestamps. A timestamp is the time on the
              node's own clock when the write arrived. <b>Last write wins</b> keeps the write with the biggest timestamp
              and throws the others away. Cassandra and Riak use it. In Kleppmann's example, client A writes x = 1 on node 1. Client B reads x = 1, adds 1 and writes x = 2 on node 3. The two clocks
              differ by less than 3 ms, yet x = 1 gets the timestamp 42.004 s and x = 2 gets 42.003 s. B wrote after A, but node 3's clock was behind
              by more than the time between the two writes. The database keeps x = 1, and B's write disappears with no
              error. Last write wins drops a later write whenever the clock of the node that takes it is behind the first
              node's clock by more than the time between the two writes. Two writes can come very close together, so
              no amount of skew is always safe.
            </>
          }
          ja={
            <>
              時計のずれがいちばん問題になるのは、データベースが書き込みの順番をタイムスタンプで決めるときです。タイムスタンプとは、書き込みが届いたときにノード自身の時計が示していた時刻です。<b>後勝ち（last write wins）</b>
              は、タイムスタンプがいちばん大きい書き込みを残し、ほかを捨てます。CassandraやRiakが使っています。クレップマンの例では、クライアントAがノード1でx = 1を書きます。次にクライアントBがx = 1を読み、1を足して、ノード3でx = 2を書きます。2つの時計の差は3 msもないのに、x = 1のタイムスタンプは42.004秒、x = 2は42.003秒になります。BはAよりあとに書きましたが、ノード3の時計は、2つの書き込みの間隔よりも大きく遅れていました。データベースはx = 1を残し、Bの書き込みはエラーも出さずに消えます。後勝ちでは、あとの書き込みを受けたノードの時計の遅れが、最初のノードと比べて2つの書き込みの間隔より大きいと、あとの書き込みが消えます。書き込みの間隔はいくらでも短くなりうるので、いつでも安全なずれの大きさはありません。
            </>
          }
        />
      </p>
      <ClockStage />
      <RealPhotos ids={["faults-quartz"]} />
      <Callout kind="idea">
        <p>
          <T
            en="Even with good NTP, a packet can seem to arrive before it was sent. The sender stamps it 100 ms by its clock, and the receiver stamps its arrival 99 ms by its own clock. To order events by time, the clocks would need to be far more precise than the network delay. Counters that only go up, called logical clocks, order events more safely. The Consistency and consensus lesson comes back to them."
            ja="NTPがうまく動いていても、パケットが送る前に届いたように見えることがあります。送る側は自分の時計で100 ms、受け取る側は自分の時計で99 msと記録するのです。時刻で出来事の順番を決めるには、時計がネットワークの遅れよりずっと正確でないといけません。増えるだけのカウンタ、つまり論理時計のほうが、安全に順番を決められます。「一貫性と合意」のレッスンで、もう一度取り上げます。"
          />
        </p>
      </Callout>

      <h2>
        <T en="Real outages and real clocks" ja="実際の障害と、本物の時計" />
      </h2>
      <div className="flt-cases">
        <article className="flt-case">
          <h3>
            <T en="GitHub, 22 December 2012" ja="GitHub、2012年12月22日" />
          </h3>
          <p>
            <T
              en="Ninety seconds of network silence took GitHub more than 5 hours to repair. During a planned software upgrade of a pair of its main network switches, one switch stopped hearing from its partner and took over in a way that blocked traffic for about 90 seconds. GitHub's file servers ran in pairs, and each server watched for its partner's heartbeat, a small message that says it is alive. When the network froze, many servers timed out and tried to power off their partners. When the network came back, in several pairs both servers tried to be the active one, and they shut each other down."
              ja="90秒のネットワークの沈黙から復旧するのに、GitHubは5時間以上かかりました。2台1組の主要なネットワークスイッチのソフトウェアを計画どおり更新している最中に、1台のスイッチが相手のスイッチからの連絡を受け取れなくなり、切りかえを行いました。その切りかえ方が、約90秒のあいだ通信を止めてしまいました。GitHubのファイルサーバーは2台1組で動き、それぞれが相手のハートビート（「生きているよ」と知らせる小さなメッセージ）を見張っていました。ネットワークが止まると、多くのサーバーがタイムアウトして、相手の電源を切ろうとしました。ネットワークがもどると、いくつかの組では2台とも自分が動く側になろうとして、たがいを止めてしまいました。"
            />
          </p>
          <p className="flt-case-idea">
            <T
              en={`A timeout can't tell a frozen network from a dead partner. From Mark Imbriaco, "Downtime last Saturday", GitHub blog, 26 December 2012.`}
              ja="タイムアウトでは、止まったネットワークと、落ちた相手を区別できません。出典は、Mark ImbriacoによるGitHubブログの障害報告（2012年12月26日）です。"
            />
          </p>
        </article>
        <article className="flt-case">
          <h3>
            <T en="Cloudflare, 1 January 2017" ja="Cloudflare、2017年1月1日" />
          </h3>
          <p>
            <T
              en="A leap second made time run backward on Cloudflare's servers. A leap second is an extra second added to UTC to keep it in step with the Earth's rotation, so the last minute of 2016 had 61 seconds. Cloudflare's DNS (Domain Name System) servers, which turn names like example.com into addresses, timed other servers' answers with time.Now() from the Go programming language, a reading of the time-of-day clock. When the clock stepped back for the leap second, one duration came out negative, and the code that picks a server at random failed on the negative number. At the peak, about 0.2% of the DNS queries to Cloudflare were affected, until a fix reached every server at 06:45 UTC."
              ja="うるう秒のせいで、Cloudflareのサーバーでは時間が逆に流れました。うるう秒は、UTCを地球の自転に合わせるために足される1秒です。そのため2016年の最後の1分は61秒ありました。CloudflareのDNSサーバーは、example.comのような名前をアドレスに変えるサーバーです。DNSは「ドメインネームシステム」の略です。このDNSサーバーは、ほかのサーバーが答えるまでの時間を、プログラミング言語Goのtime.Now()で測っていました。これは時刻時計の読みです。うるう秒で時計が1秒戻ったとき、ある所要時間がマイナスになり、サーバーをランダムに選ぶコードがそのマイナスの数で失敗しました。いちばん多いときで、CloudflareへのDNS問い合わせの約0.2%が影響を受け、06:45 UTCに修正が全サーバーに行きわたるまで続きました。"
            />
          </p>
          <p className="flt-case-idea">
            <T
              en={`Measure durations with the monotonic clock. Go 1.9, released later that year, made time.Now() carry a monotonic reading so that subtracting two times is safe. From John Graham-Cumming, "How and why the leap second affected Cloudflare DNS", Cloudflare blog, 1 January 2017.`}
              ja="所要時間はモノトニック時計で測ります。同じ年のうちに出たGo 1.9では、time.Now()がモノトニック時計の読みもいっしょに持つようになり、2つの時刻の引き算が安全になりました。出典は、John Graham-CummingによるCloudflareブログの記事（2017年1月1日）です。"
            />
          </p>
          <RealPhotos ids={["faults-leap-second"]} />
        </article>
        <article className="flt-case">
          <h3>
            <T en="Google Spanner, 2012" ja="Google Spanner、2012年" />
          </h3>
          <p>
            <T
              en="Spanner's clock reports how wrong it might be. Spanner is Google's database spread over data centers around the world. Its TrueTime clock doesn't return one time. It returns the earliest and the latest the true time can be. Every data center has time servers with GPS receivers or atomic clocks, and each machine checks in with them every 30 seconds. Spanner assumes 200 ppm of drift, so the uncertainty grows from about 1 ms to 7 ms between checks and averages 4 ms. Before a write commits, Spanner waits until the uncertainty has passed, so any later transaction gets a timestamp that is clearly later."
              ja="Spannerの時計は、自分の誤差がどれくらいありうるかを教えてくれます。Spannerは、世界中のデータセンターに広がるGoogleのデータベースです。TrueTimeという時計は、1つの時刻を返しません。本当の時刻としてありうる、いちばん早い時刻といちばん遅い時刻を返します。どのデータセンターにも、GPS受信機か原子時計を持つ時刻サーバーがあり、各マシンは30秒ごとにそこへ問い合わせます。Spannerはずれる速さを200 ppmと見積もるので、不確かさは問い合わせのあいだに約1 msから7 msへ広がり、平均は4 msです。書き込みをコミットする前に、Spannerはその不確かさの分だけ待ちます。そのため、あとのトランザクションには、はっきりあとのタイムスタンプがつきます。"
            />
          </p>
          <p className="flt-case-idea">
            <T
              en={`Clock skew can't be removed, but it can be measured and waited out. From James C. Corbett and others, "Spanner: Google's Globally-Distributed Database", OSDI 2012.`}
              ja="時計のずれはなくせませんが、測って、その分だけ待つことはできます。出典は、James C. CorbettらのSpannerの論文（OSDI 2012）です。"
            />
          </p>
          <RealPhotos ids={["faults-atomic-clock"]} />
        </article>
      </div>
    </MotionConfig>
  );
}
