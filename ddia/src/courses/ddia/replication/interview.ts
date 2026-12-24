import type { Diagram } from "../../../components/diagram/types";
import type { Interview } from "../../types";

const payments: Diagram = {
  kind: "flow",
  caption: {
    en: "Each commit waits until either of two synchronous followers has it on disk, so one stalled follower does not block writes. The second region copies asynchronously, and etcd holds the leader lock.",
    ja: "どのコミットも、2台の同期のフォロワーのどちらかがディスクに保存するまで待つので、1台が止まっても書き込みは止まりません。別のリージョンへは非同期でコピーし、リーダーのロックはetcdが持ちます。",
  },
  nodes: [
    { id: "app", at: [0, 1], kind: "client", label: { en: "Payments service", ja: "決済サービス" } },
    { id: "lock", at: [1, 0], kind: "service", label: { en: "Leader lock", ja: "リーダーのロック" }, detail: { en: "in etcd", ja: "etcdに置く" } },
    { id: "leader", at: [1, 1], kind: "store", label: { en: "Leader", ja: "リーダー" }, detail: { en: "waits for either follower", ja: "どちらかのフォロワーを待つ" } },
    { id: "s1", at: [2, 0], kind: "store", label: { en: "Follower s1", ja: "フォロワーs1" }, detail: { en: "synchronous", ja: "同期" } },
    { id: "s2", at: [2, 1], kind: "store", label: { en: "Follower s2", ja: "フォロワーs2" }, detail: { en: "synchronous", ja: "同期" } },
    { id: "region", at: [2, 2], kind: "store", label: { en: "Second region", ja: "別のリージョン" }, detail: { en: "asynchronous", ja: "非同期" } },
  ],
  edges: [
    { from: "app", to: "leader", label: { en: "commit", ja: "コミット" } },
    { from: "leader", to: "lock", dashed: true },
    { from: "leader", to: "s1" },
    { from: "leader", to: "s2" },
    { from: "leader", to: "region", dashed: true },
  ],
};

const readYourWrites: Diagram = {
  kind: "sequence",
  caption: {
    en: "After a write, the server keeps the leader's log position for that user. The next read skips Follower A, which has not replayed that far, and goes to Follower B.",
    ja: "書き込みのあと、サーバーはその利用者について、リーダーのログの位置を覚えます。次の読み取りは、まだそこまで反映していないフォロワーAを避け、フォロワーBに送ります。",
  },
  actors: [
    { en: "App server", ja: "アプリ サーバー" },
    { en: "Leader", ja: "リーダー" },
    { en: "Follower A", ja: "フォロワーA" },
    { en: "Follower B", ja: "フォロワーB" },
  ],
  steps: [
    { kind: "msg", from: 0, to: 1, label: { en: "save profile", ja: "プロフィールを保存" } },
    { kind: "msg", from: 1, to: 0, dashed: true, label: { en: "log position", ja: "ログの位置" } },
    { kind: "note", on: 0, label: { en: "kept on the server", ja: "サーバーに保存" } },
    { kind: "note", on: 2, tone: "bad", label: { en: "behind that position", ja: "その位置より遅れている" } },
    { kind: "msg", from: 0, to: 3, label: { en: "read profile", ja: "プロフィールを読む" } },
    { kind: "msg", from: 3, to: 0, dashed: true, label: { en: "edited profile", ja: "編集後のプロフィール" } },
  ],
};

const quorum: Diagram = {
  kind: "flow",
  caption: {
    en: "With n = 3, a QUORUM write waits for 2 replicas and a QUORUM read asks 2, so the two sets always share at least one replica. Here replica 2 gives the reader the new value.",
    ja: "n = 3のとき、QUORUMの書き込みは2台を待ち、QUORUMの読み取りは2台に聞くので、2つの組は必ず1台以上で重なります。この図では、レプリカ2が新しい値を読む側に返します。",
  },
  nodes: [
    { id: "writer", at: [0, 1], kind: "client", label: { en: "Writer", ja: "書き込む側" }, detail: { en: "w = 2", ja: "w = 2" } },
    { id: "r1", at: [1, 0], kind: "store", label: { en: "Replica 1", ja: "レプリカ1" }, detail: { en: "new value", ja: "新しい値" } },
    { id: "r2", at: [1, 1], kind: "store", label: { en: "Replica 2", ja: "レプリカ2" }, detail: { en: "new value", ja: "新しい値" } },
    { id: "r3", at: [1, 2], kind: "store", label: { en: "Replica 3", ja: "レプリカ3" }, detail: { en: "old value", ja: "古い値" } },
    { id: "reader", at: [2, 1], kind: "client", label: { en: "Reader", ja: "読む側" }, detail: { en: "r = 2", ja: "r = 2" } },
  ],
  edges: [
    { from: "writer", to: "r1" },
    { from: "writer", to: "r2", label: { en: "write", ja: "書き込み" } },
    { from: "reader", to: "r2", label: { en: "read", ja: "読み取り" } },
    { from: "reader", to: "r3" },
  ],
};

const failover: Diagram = {
  kind: "sequence",
  caption: {
    en: "The promoted follower never saw the old leader's last 30 seconds of inserts, so it hands out id 101 a second time. Reading the cache for 101 then returns the first user's private data.",
    ja: "昇格したフォロワーは、古いリーダーの最後の30秒分の挿入を受け取っていないので、id 101をもう一度出します。そのあとキャッシュで101を読むと、前の利用者の非公開のデータが返ります。",
  },
  actors: [
    { en: "App", ja: "アプリ" },
    { en: "Old leader", ja: "古いリーダー" },
    { en: "Follower", ja: "フォロワー" },
    { en: "Cache", ja: "キャッシュ" },
  ],
  steps: [
    { kind: "msg", from: 0, to: 1, label: { en: "insert, gets id 101", ja: "挿入してid 101を得る" } },
    { kind: "msg", from: 0, to: 3, label: { en: "store data under 101", ja: "101でデータを保存" } },
    { kind: "note", on: 1, tone: "bad", label: { en: "dies", ja: "停止する" } },
    { kind: "note", on: 2, label: { en: "promoted 30 seconds behind", ja: "30秒遅れのまま昇格" } },
    { kind: "msg", from: 0, to: 2, label: { en: "insert another user's row", ja: "別の利用者の行を挿入" } },
    { kind: "msg", from: 2, to: 0, dashed: true, label: { en: "id 101 again", ja: "またid 101" } },
    { kind: "msg", from: 0, to: 3, label: { en: "read data for 101", ja: "101のデータを読む" } },
    { kind: "msg", from: 3, to: 0, dashed: true, label: { en: "the first user's private data", ja: "前の利用者の非公開のデータ" } },
  ],
};

export const interview: Interview = [
  {
    question: {
      en: "A payments service writes about 3,000 payments a second to PostgreSQL in one data center. It must never lose a confirmed payment when a node dies, and the p99 budget for a write is 20 ms. Design the replication.",
      ja: "決済サービスが、1つのデータセンターにあるPostgreSQLに、毎秒約3,000件の決済を書き込んでいます。ノードが壊れても完了済みの決済を失ってはならず、書き込みのp99は20 ms以内に収める必要があります。レプリケーションを設計してください。",
    },
    diagram: payments,
    points: [
      {
        en: "Asynchronous replication fails the requirement. If the leader dies with 1 second of replication lag, about 3,000 confirmed payments exist only on its disk, and failover throws them away. \\[3{,}000 \\text{/s} \\times 1 \\text{ s} = 3{,}000 \\text{ payments}\\]",
        ja: "非同期レプリケーションでは条件を満たせません。レプリケーションラグが1秒のときにリーダーが壊れると、約3,000件の完了済みの決済がリーダーのディスクにしかなく、フェイルオーバーでそれが捨てられます。\\[3{,}000 \\text{/秒} \\times 1 \\text{ 秒} = 3{,}000 \\text{ 件}\\]",
      },
      {
        en: "Make each commit wait for one follower. Inside one data center, a round trip takes about half a millisecond, plus the follower's write to disk, which fits a 20 ms budget. Every confirmed payment is then on two nodes.",
        ja: "コミットのたびに、フォロワー1台を待つようにします。同じデータセンターの中なら往復は約0.5ミリ秒で、それにフォロワーのディスクへの書き込みが加わっても、20 msに収まります。こうすれば、完了済みの決済は必ず2台のノードにあります。",
      },
      {
        en: "Do not depend on a single synchronous follower, because if it stalls, every commit waits. In PostgreSQL, synchronous_standby_names = 'ANY 1 (s1, s2)' lets either of two followers confirm, so one slow follower does not block writes.",
        ja: "同期のフォロワーを1台だけにはしません。それが止まると、すべてのコミットが待たされるからです。PostgreSQLでsynchronous_standby_names = 'ANY 1 (s1, s2)'とすると、2台のフォロワーのどちらが答えてもよくなり、1台が遅くても書き込みは止まりません。",
      },
      {
        en: "Choose how far the follower must get. With synchronous_commit = on, the leader waits until the follower has the write on disk. With remote_apply, it also waits until the follower has applied it, so reads from that follower see the payment, at some cost in latency.",
        ja: "フォロワーがどこまで進んだら待つのをやめるかを決めます。synchronous_commit = onなら、リーダーはフォロワーが書き込みをディスクに保存するまで待ちます。remote_applyなら、フォロワーが書き込みを反映するまで待つので、そのフォロワーから読んでも決済が見えます。そのぶんレイテンシは増えます。",
      },
      {
        en: "Failover must promote a follower that has every confirmed write, and must stop the old leader first, so two leaders never accept writes at once. Tools such as Patroni keep the leader's lock in a coordination service such as etcd.",
        ja: "フェイルオーバーでは、完了済みの書き込みをすべて持つフォロワーを昇格させ、その前に古いリーダーを止めます。2台のリーダーが同時に書き込みを受けつけないようにするためです。Patroniのような道具は、リーダーのロックを、etcdのような協調サービスに置きます。",
      },
      {
        en: "A second region is a separate decision. A round trip between regions takes tens of milliseconds, beyond this budget, so replicate there asynchronously and state how many seconds of payments a regional outage can lose.",
        ja: "別のリージョンへのコピーは、別に決めます。リージョンのあいだの往復には数十ミリ秒かかり、この予算を超えます。だから、そちらへは非同期でレプリケーションし、リージョン全体が止まったときに何秒分の決済を失いうるかをはっきり示します。",
      },
    ],
  },
  {
    question: {
      en: "A social app sends writes to one leader and reads to 10 asynchronous followers. Users complain that a profile they just edited shows the old version, and that new comments appear, vanish and reappear as they refresh. Fix both without sending every read to the leader.",
      ja: "あるSNSは、書き込みを1台のリーダーに、読み取りを10台の非同期のフォロワーに送っています。利用者から、編集したばかりのプロフィールが古いまま表示される、再読み込みするたびに新しいコメントが出たり消えたりする、という苦情が来ています。すべての読み取りをリーダーに送らずに、両方を直してください。",
    },
    diagram: readYourWrites,
    points: [
      {
        en: "Name the two bugs. The stale profile breaks read-after-write consistency. The flickering comments break monotonic reads, because two refreshes reach followers with different lag.",
        ja: "まず2つの不具合に名前をつけます。古いプロフィールは、書き込み後の読み取り一貫性を破っています。出たり消えたりするコメントは、モノトニックリードを破っています。2回の再読み込みが、遅れの違うフォロワーに届くからです。",
      },
      {
        en: "The simple fix for the profile reads from the leader whatever the user can change, such as their own profile, or reads from the leader for a minute after their last write. Measure the share of reads this sends to the leader.",
        ja: "プロフィールのかんたんな直し方は、自分のプロフィールのように利用者が変えられるものをリーダーから読むか、最後に書き込んでから1分間はリーダーから読むことです。このやり方でリーダーに送られる読み取りの割合も測っておきます。",
      },
      {
        en: "A more exact fix tracks log positions. After a write, return the leader's log position to the client. A later read goes only to a follower that has replayed that far, which PostgreSQL reports with pg_last_wal_replay_lsn(). MySQL's WAIT_FOR_EXECUTED_GTID_SET() and MongoDB's causally consistent sessions do the same job.",
        ja: "もっと正確な直し方は、ログの位置を追うことです。書き込みのあと、リーダーのログの位置をクライアントに返します。次の読み取りは、そこまで反映したフォロワーにだけ送ります。PostgreSQLでは、pg_last_wal_replay_lsn()でその位置がわかります。MySQLのWAIT_FOR_EXECUTED_GTID_SET()や、MongoDBの因果一貫性のあるセッションも、同じ役目を果たします。",
      },
      {
        en: "If a user edits on a phone and then checks on a laptop, the last-write position must live on the server, not in one device's cookie. Chapter 5 calls this cross-device read-after-write consistency.",
        ja: "スマートフォンで編集してノートパソコンで確かめる利用者もいるので、最後の書き込みの位置は、1台の端末のクッキーではなくサーバーに置きます。第5章は、これを端末をまたいだ書き込み後の読み取り一貫性と呼んでいます。",
      },
      {
        en: "For monotonic reads, send each user's reads to one follower chosen by a hash of the user ID. When that follower dies, the user moves to another and can see time go back once, unless the client also carries its last-seen position.",
        ja: "モノトニックリードのためには、利用者ごとの読み取りを、ユーザーIDのハッシュで決めた1台のフォロワーに送ります。そのフォロワーが壊れると利用者は別のフォロワーに移り、一度だけ時間が巻きもどって見えることがあります。クライアントが最後に見た位置も持っていれば、これも防げます。",
      },
      {
        en: "Take a follower out of the read pool when its lag passes a limit, such as a few seconds, so it serves no old data while it catches up.",
        ja: "ラグが数秒のような上限を超えたフォロワーは、読み取りの送り先から外します。追いつくまでのあいだ、古いデータを返さないようにするためです。",
      },
    ],
  },
  {
    question: {
      en: "A Cassandra cluster keeps \\(n = 3\\) replicas in one data center, and the team reads and writes at consistency level ONE for speed. Users sometimes see stale values. Someone proposes QUORUM for both. What does that buy, what does it cost, and what can still go wrong?",
      ja: "あるCassandraのクラスタは、1つのデータセンターで \\(n = 3\\) のレプリカを持ち、チームは速さのために、読み書きとも整合性レベルONEを使っています。利用者はときどき古い値を目にします。読み書きの両方をQUORUMにしようという提案が出ました。それで何が得られ、何を払い、それでも何がうまくいかない可能性がありますか？",
    },
    diagram: quorum,
    points: [
      {
        en: "With \\(n = 3\\), QUORUM means 2 replicas. A quorum is half the replicas rounded down, plus one. \\[\\left\\lfloor \\frac{3}{2} \\right\\rfloor + 1 = 2\\] Since \\(w + r = 4\\) is greater than \\(n = 3\\), every read overlaps every write in at least one replica. \\[w + r - n = 2 + 2 - 3 = 1\\] Each request also still succeeds when \\(n - 2 = 1\\) replica is down.",
        ja: "\\(n = 3\\) なら、QUORUMは2台です。レプリカの数の半分を切り捨て、1を足した数です。\\[\\left\\lfloor \\frac{3}{2} \\right\\rfloor + 1 = 2\\] \\(w + r = 4\\) は \\(n = 3\\) より大きいので、どの読み取りも、どの書き込みと少なくとも1台のレプリカで重なります。\\[w + r - n = 2 + 2 - 3 = 1\\] しかも、\\(n - 2 = 1\\) 台のレプリカが止まっていても、どのリクエストも成功します。",
      },
      {
        en: "The cost is latency. Each request now waits for the second fastest of three replicas instead of the fastest, so p99 rises, most of all when one replica is slow during a compaction or a garbage collection pause.",
        ja: "払うのはレイテンシです。どのリクエストも、3台のうちいちばん速いレプリカではなく、2番目に速いレプリカを待つようになるので、p99が上がります。1台がコンパクションやガベージコレクションの一時停止で遅いときに、とくに目立ちます。",
      },
      {
        en: "Quorums can still return stale or lost data, in edge cases that chapter 5 lists. Cassandra resolves concurrent writes by timestamp with last write wins, so clock skew between the machines that assign timestamps can silently drop a write. A write that reached fewer than w replicas fails but is not rolled back where it landed.",
        ja: "第5章が挙げるとおり、クォーラムでも古いデータや消えたデータが返る場合があります。Cassandraは同時の書き込みをタイムスタンプによる後勝ちで決めるので、タイムスタンプをつけるマシンどうしに時計のずれ（クロックスキュー）があると、書き込みが黙って消えることがあります。w台に届かなかった書き込みは失敗になりますが、届いたレプリカではロールバックされません。",
      },
      {
        en: "Replicas that miss writes must catch up. Read repair fixes the values that reads touch, and anti-entropy repair with nodetool repair fixes the rest. Run repair within every gc_grace_seconds window, or deleted data can come back.",
        ja: "書き込みを受け取りそこねたレプリカは、追いつかなければなりません。読み取り修復は読んだ値だけを直し、nodetool repairによる修復が残りを直します。gc_grace_secondsの期間内に必ず修復を走らせます。そうしないと、削除したデータがよみがえることがあります。",
      },
      {
        en: "Measure before you pay. From delays measured on LinkedIn's Voldemort with \\(n = 3\\) and \\(r = w = 1\\), PBS predicts a 99.9% chance of reading the latest value 1.85 ms after a write on SSDs (Bailis et al., 2012). If a few milliseconds of staleness is fine, ONE may be the right choice.",
        ja: "払う前に測ります。\\(n = 3\\)、\\(r = w = 1\\) で動かしたLinkedInのVoldemortで測った遅れから、PBSは、SSDなら書き込みの1.85ミリ秒後に最新の値を読む確率が99.9%になると予測しています（Bailisら、2012年）。数ミリ秒の古さを許せるなら、ONEのままが正しい選択かもしれません。",
      },
      {
        en: "With replicas in several data centers, use LOCAL_QUORUM, so a request waits only for replicas in its own data center and never for a round trip between regions.",
        ja: "レプリカが複数のデータセンターにあるなら、LOCAL_QUORUMを使います。リクエストは自分のデータセンターのレプリカだけを待ち、リージョンのあいだの往復を待たずに済みます。",
      },
    ],
  },
  {
    question: {
      en: "Your automatic failover promoted a MySQL follower that was 30 seconds behind the dead leader. Afterward, a few users can see other users' private data. How did the failover cause this, and what safeguards would you add?",
      ja: "自動フェイルオーバーが、停止したリーダーから30秒遅れていたMySQLのフォロワーを昇格させました。そのあと、何人かの利用者に、ほかの利用者の非公開のデータが見えるようになりました。フェイルオーバーがどうしてこれを起こしたのか、どんな安全策を足すかを説明してください。",
    },
    diagram: failover,
    points: [
      {
        en: "The follower had not seen the last 30 seconds of inserts, so its auto-increment counter was behind, and it gave new rows ids the old leader had already used. A cache or another database that stored data under those ids now points at the wrong rows. GitHub hit this in September 2012, as chapter 5 describes.",
        ja: "そのフォロワーは最後の30秒分の挿入を受け取っていなかったので、自動採番のカウンターが遅れていました。そのため、古いリーダーがすでに使ったidを新しい行につけました。そのidでデータを保存していたキャッシュや別のデータベースは、ちがう行を指すようになります。第5章にあるとおり、GitHubは2012年9月にこれを経験しました。",
      },
      {
        en: "Those 30 seconds of writes were confirmed to clients and then thrown away. With asynchronous replication, a failover loses about the write rate times the lag. \\[\\text{lost writes} \\approx \\text{writes/s} \\times 30 \\text{ s}\\]",
        ja: "その30秒分の書き込みは、クライアントに完了と伝えたあとで捨てられました。非同期レプリケーションでは、フェイルオーバーで、およそ1秒あたりの書き込み数にラグの秒数をかけた分が失われます。\\[\\text{失う件数} \\approx \\text{件/秒} \\times 30 \\text{ 秒}\\]",
      },
      {
        en: "Refuse to promote a follower whose lag is over a limit, and page a person instead. Use semi-synchronous replication, so at least one follower has received every confirmed write and can be promoted safely.",
        ja: "ラグが上限を超えたフォロワーは昇格させず、かわりに人を呼びます。準同期レプリケーションを使えば、少なくとも1台のフォロワーが完了済みの書き込みをすべて受け取っているので、安全に昇格させられます。",
      },
      {
        en: "Keep ids from colliding even when writes are lost. Generate ids outside the database's counter, or raise the counter on promotion well past anything the old leader could have issued.",
        ja: "書き込みが失われても、idが重ならないようにします。idをデータベースのカウンターの外で作るか、昇格のときに、古いリーダーが出しえたどの値よりも十分大きくカウンターを進めます。",
      },
      {
        en: "Fence the old leader. Cut it off before the new leader takes writes, so it cannot come back still believing it leads and cause split brain.",
        ja: "古いリーダーを締め出します。新しいリーダーが書き込みを受けつける前に切り離し、自分がまだリーダーだと思ったまま戻ってきてスプリットブレインを起こさないようにします。",
      },
      {
        en: "Limit where failover may go. In its analysis of the October 2018 outage, GitHub said it would configure Orchestrator to stop promoting database leaders across regions.",
        ja: "フェイルオーバーの行き先を限ります。2018年10月の障害の分析で、GitHubは、データベースのリーダーをリージョンをまたいで昇格させないようにOrchestratorの設定を変える、と述べています。",
      },
    ],
  },
];
