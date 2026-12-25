import type { Diagram } from "../../../components/diagram/types";
import type { Interview } from "../../types";

const usernames: Diagram = {
  kind: "flow",
  caption: {
    en: "Only sign-ups and renames leave their region. Each name hashes to one partition, and that partition's Raft group decides alone, so no claim needs two partitions.",
    ja: "リージョンの外に出るのは、登録と名前の変更だけです。名前はハッシュで1つのパーティションに割り当てられ、そのパーティションのRaftグループが単独で決めます。そのため、1つの申し込みが2つのパーティションにまたがることはありません。",
  },
  nodes: [
    { id: "tokyo", at: [0, 0], kind: "service", label: { en: "Tokyo", ja: "東京" }, detail: { en: "posts stay local", ja: "投稿はローカルのまま" } },
    { id: "fra", at: [0, 1], kind: "service", label: { en: "Frankfurt", ja: "フランクフルト" }, detail: { en: "posts stay local", ja: "投稿はローカルのまま" } },
    { id: "va", at: [0, 2], kind: "service", label: { en: "Virginia", ja: "バージニア" }, detail: { en: "posts stay local", ja: "投稿はローカルのまま" } },
    { id: "names", at: [1, 1], kind: "service", label: { en: "Username service", ja: "ユーザー名 サービス" }, detail: { en: "claims only", ja: "申し込みだけ" } },
    { id: "p1", at: [2, 0], kind: "store", label: { en: "Raft group", ja: "Raftグループ" }, detail: { en: "partition 1", ja: "パーティション1" } },
    { id: "p2", at: [2, 1], kind: "store", label: { en: "Raft group", ja: "Raftグループ" }, detail: { en: "partition 2", ja: "パーティション2" } },
    { id: "pn", at: [2, 2], kind: "store", label: { en: "Raft group", ja: "Raftグループ" }, detail: { en: "partition N", ja: "パーティションN" } },
  ],
  edges: [
    { from: "tokyo", to: "names" },
    { from: "fra", to: "names", label: { en: "claim a name", ja: "名前を申し込む" } },
    { from: "va", to: "names" },
    { from: "names", to: "p1" },
    { from: "names", to: "p2", label: { en: "hash of the name", ja: "名前のハッシュ" } },
    { from: "names", to: "pn" },
  ],
};

const quorum: Diagram = {
  kind: "flow",
  caption: {
    en: "The cluster has 5 voters, with 2 in Tokyo, 2 in Osaka and 1 in Seoul, so losing any one site leaves at least 3. A write from the Tokyo leader waits only on the solid arrows, which go to the other Tokyo node and one Osaka node.",
    ja: "投票するノードは5台で、東京に2台、大阪に2台、ソウルに1台あります。そのため、どの1か所が止まっても3台以上が残ります。東京のリーダーからの書き込みが待つのは、実線の矢印の先にある東京のもう1台と大阪の1台だけです。",
  },
  nodes: [
    { id: "t2", at: [1, 0], kind: "service", label: { en: "Tokyo 2", ja: "東京2" }, detail: { en: "follower", ja: "フォロワー" } },
    { id: "t1", at: [0, 1], kind: "service", label: { en: "Tokyo 1", ja: "東京1" }, detail: { en: "leader", ja: "リーダー" } },
    { id: "o1", at: [1, 2], kind: "service", label: { en: "Osaka 1", ja: "大阪1" }, detail: { en: "follower", ja: "フォロワー" } },
    { id: "o2", at: [2, 1], kind: "service", label: { en: "Osaka 2", ja: "大阪2" }, detail: { en: "follower", ja: "フォロワー" } },
    { id: "s1", at: [3, 2], kind: "service", label: { en: "Seoul", ja: "ソウル" }, detail: { en: "follower", ja: "フォロワー" } },
  ],
  edges: [
    { from: "t1", to: "t2" },
    { from: "t1", to: "o1", label: { en: "4 ms or more", ja: "4 ms以上" } },
    { from: "t1", to: "o2", dashed: true },
    { from: "t1", to: "s1", dashed: true },
  ],
};

const flapping: Diagram = {
  kind: "sequence",
  caption: {
    en: "Node C can reach B but not the leader, so it keeps starting elections with a higher epoch. The epoch reaches the leader through B and makes it step down. PreVote stops this, because B still hears from the leader and refuses.",
    ja: "ノードCはBとは通信できるのに、リーダーとは通信できません。そのため、より大きいエポックで選挙を何度も始めます。そのエポックがBを経由して届くと、リーダーはその座を降ります。しかしPreVoteを使えば、まだリーダーから連絡を受けているBが断るので、これを防げます。",
  },
  actors: [
    { en: "Leader", ja: "リーダー" },
    { en: "Node C", ja: "ノードC" },
    { en: "Follower B", ja: "フォロワーB" },
  ],
  steps: [
    { kind: "msg", from: 0, to: 1, lost: true, label: { en: "heartbeat", ja: "ハートビート" } },
    { kind: "note", on: 1, label: { en: "election timeout passes", ja: "選出のタイムアウトが過ぎる" } },
    { kind: "msg", from: 1, to: 2, label: { en: "vote for me, higher epoch", ja: "より大きいエポックで投票を頼む" } },
    { kind: "msg", from: 0, to: 2, label: { en: "heartbeat", ja: "ハートビート" } },
    { kind: "msg", from: 2, to: 0, dashed: true, label: { en: "reply, higher epoch", ja: "より大きいエポックで返事" } },
    { kind: "note", on: 0, tone: "bad", label: { en: "steps down, writes stall", ja: "リーダーを降り、書き込みが止まる" } },
    { kind: "note", on: 2, tone: "good", label: { en: "with PreVote, B says no", ja: "PreVoteなら、Bが断る" } },
  ],
};

const twoPhase: Diagram = {
  kind: "sequence",
  caption: {
    en: "The coordinator crashes after both shards vote yes, so both shards stay in doubt. They hold their row locks until the coordinator comes back and sends the decision it wrote to disk.",
    ja: "両方のシャードが「はい」と答えたあとで、コーディネーターが落ちます。そのため2つのシャードは未決のまま行ロックを持ち続け、コーディネーターが復帰して、ディスクに書いておいた決定を送ってくるまで待ちます。",
  },
  actors: [
    { en: "Coordinator", ja: "コーディ ネーター" },
    { en: "Shard A", ja: "シャードA" },
    { en: "Shard B", ja: "シャードB" },
  ],
  steps: [
    { kind: "msg", from: 0, to: 1, label: { en: "prepare", ja: "準備して" } },
    { kind: "msg", from: 0, to: 2, label: { en: "prepare", ja: "準備して" } },
    { kind: "msg", from: 1, to: 0, dashed: true, label: { en: "yes", ja: "はい" } },
    { kind: "msg", from: 2, to: 0, dashed: true, label: { en: "yes", ja: "はい" } },
    { kind: "note", on: 0, label: { en: "writes the decision to disk", ja: "決定をディスクに書く" } },
    { kind: "note", on: 0, tone: "bad", label: { en: "crashes", ja: "落ちる" } },
    { kind: "note", on: 1, tone: "bad", label: { en: "in doubt, holds row locks", ja: "未決のまま行ロックを持つ" } },
    { kind: "note", on: 2, tone: "bad", label: { en: "in doubt, holds row locks", ja: "未決のまま行ロックを持つ" } },
    { kind: "note", on: 0, label: { en: "comes back, reads its decision", ja: "復帰して、決定を読む" } },
    { kind: "msg", from: 0, to: 1, label: { en: "commit", ja: "コミット" } },
    { kind: "msg", from: 0, to: 2, label: { en: "commit", ja: "コミット" } },
  ],
};

export const interview: Interview = [
  {
    question: {
      en: "Your user service runs in Tokyo, Frankfurt and Virginia. Each region has its own leader that accepts writes, and the leaders replicate to each other asynchronously. The product team now wants usernames to be unique worldwide, and about 10 million people sign up each day. How do you enforce it?",
      ja: "あなたのユーザーサービスは、東京、フランクフルト、バージニアで動いています。各リージョンには書き込みを受けつけるリーダーがあり、リーダーどうしは非同期にレプリケーションしています。そこへプロダクトチームから、ユーザー名を世界中で一意にしたいという要望が来ました。登録は1日に約1,000万人です。どう実現しますか？",
    },
    diagram: usernames,
    points: [
      {
        en: "Asynchronous replication between leaders cannot do it. Tokyo and Virginia can both accept alice before either hears of the other, and the conflict shows up only after both users have been told yes. A uniqueness check instead needs one decision that every region accepts, which takes linearizability, or consensus (chapter 9).",
        ja: "リーダーどうしの非同期レプリケーションでは実現できません。東京とバージニアが、互いのことを知る前にどちらもaliceを受けつけてしまい、両方の利用者に「登録できました」と答えたあとで、ようやく衝突がわかるからです。一意性を確かめるには、すべてのリージョンが従う1つの決定が要り、そのためには線形化可能性か合意が必要です（第9章）。",
      },
      {
        en: "The load is small, since 10 million sign-ups a day come to about 116 a second. \\[\\frac{10{,}000{,}000 \\text{ sign-ups}}{86{,}400 \\text{ s}} \\approx 116 \\text{/s}\\] So one leader for the username table, or one consensus group, can take every claim. Only sign-ups and renames go through it, and profiles, posts and logins stay in the local region.",
        ja: "負荷は大きくありません。1日1,000万件の登録は、毎秒にすると約116件です。\\[\\frac{10{,}000{,}000 \\text{ 件}}{86{,}400 \\text{ 秒}} \\approx 116 \\text{ 件/秒}\\]そのため、ユーザー名のテーブルを受け持つリーダー1つ、あるいは合意のグループ1つで、すべての申し込みをさばけます。そこを通るのは登録と名前の変更だけで、プロフィール、投稿、ログインはこれまでどおり各リージョンの中で処理します。",
      },
      {
        en: "Estimate the latency. A user in Tokyo claiming a name from a leader in Virginia waits at least one round trip. Light in fiber covers about 200 km a millisecond, and Virginia is about 10,900 km from Tokyo, so the round trip takes about 109 ms, and real cables take longer. \\[\\frac{2 \\times 10{,}900 \\text{ km}}{200 \\text{ km/ms}} \\approx 109 \\text{ ms}\\] That is acceptable once per sign-up. A consensus group with members in all three regions also waits for a second region on every write.",
        ja: "レイテンシを見積もります。東京の利用者がバージニアのリーダーに名前を申し込むと、少なくとも1往復分待ちます。光ファイバーの中の光は1 msに約200 km進み、東京からバージニアまでは約10,900 kmなので、往復には約109 msかかります。実際のケーブルでは、さらに長くなります。\\[\\frac{2 \\times 10{,}900 \\text{ km}}{200 \\text{ km/ms}} \\approx 109 \\text{ ms}\\]とはいえ、登録のときに1回だけなら許容できます。なお、3つのリージョンにメンバーを置いた合意のグループでも、書き込みのたびに2つ目のリージョンを待つことになります。",
      },
      {
        en: "To scale it, partition by the username itself. Each name hashes to one partition, and each partition has one leader or one Raft group that decides alone, so no claim needs two partitions. Kleppmann describes this approach in chapter 12.",
        ja: "さらに規模を大きくするなら、ユーザー名そのものでパーティショニングします。名前はハッシュで1つのパーティションに割り当てられ、パーティションごとに1つのリーダーかRaftグループが単独で決めます。そのため、1つの申し込みが2つのパーティションにまたがることはありません。これはクレップマンが第12章で説明している方法です。",
      },
      {
        en: "Say what happens in a network partition. If the region with the leader is cut off, sign-ups elsewhere must wait or fail, which is the CAP trade-off. So choose consistency for this one table, and keep everything else available.",
        ja: "ネットワーク分断が起きたらどうなるかも説明します。リーダーのいるリージョンが切り離されると、ほかのリージョンでの登録は、待つか失敗するしかありません。これがCAPのトレードオフです。そこで、このテーブルだけは一貫性を選び、それ以外の機能は使えるままにします。",
      },
      {
        en: "Make the final check on the leader, not on a follower, because a follower that lags can report a name as free after someone took it. A follower is still fine for the hint shown while the user types, as long as the leader has the last word.",
        ja: "最後の確認は、フォロワーではなくリーダーで実行します。遅れているフォロワーは、すでにだれかが取った名前を「空いている」と答えることがあるからです。ただし、入力中に出す「使えます」の表示なら、フォロワーでもかまいません。最後に決めるのがリーダーであればよいのです。",
      },
    ],
  },
  {
    question: {
      en: "Your coordination service must keep accepting writes if any one of three data centers, in Tokyo, Osaka and Seoul, goes down. How many voting nodes do you run, where do you put them, and what does each write cost?",
      ja: "あなたの協調サービスは、東京、大阪、ソウルにある3つのデータセンターのうち、どれか1つが止まっても、書き込みを受けつけ続けなければなりません。投票するノードを何台動かし、どこに置きますか？また、書き込み1回にはどれだけのコストがかかりますか？",
    },
    diagram: quorum,
    points: [
      {
        en: "A cluster of \\(n\\) voting nodes needs a majority \\(m\\), which is half of \\(n\\) rounded down, plus 1. \\[m = \\left\\lfloor \\frac{n}{2} \\right\\rfloor + 1\\] It survives \\(n - m\\) failures, so 3 nodes survive 1, 4 nodes still survive only 1, and 5 survive 2. The etcd FAQ lists the same table. \\[\\begin{array}{c|ccc} n & 3 & 4 & 5 \\\\ \\hline m & 2 & 3 & 3 \\\\ n - m & 1 & 1 & 2 \\end{array}\\]",
        ja: "投票するノードが \\(n\\) 台なら、過半数 \\(m\\) は、\\(n\\) を2で割って小数点以下を切り捨て、1を足した台数です。\\[m = \\left\\lfloor \\frac{n}{2} \\right\\rfloor + 1\\]耐えられる故障は \\(n - m\\) 台なので、3台なら1台、4台でもやはり1台、5台なら2台です。etcdのFAQにも同じ表があります。\\[\\begin{array}{c|ccc} n & 3 & 4 & 5 \\\\ \\hline m & 2 & 3 & 3 \\\\ n - m & 1 & 1 & 2 \\end{array}\\]",
      },
      {
        en: "Spread the nodes so no data center holds a majority. With 5 nodes, 2 in Tokyo, 2 in Osaka and 1 in Seoul, losing any one site leaves at least \\(5 - 2 = 3\\), still a majority. With 4 nodes, though, losing the site that holds 2 leaves \\(4 - 2 = 2\\), short of the majority of 3, so the fourth node adds cost but no safety.",
        ja: "どのデータセンターも過半数を持たないように、ノードを分散して置きます。5台を東京に2台、大阪に2台、ソウルに1台置けば、どこが止まっても \\(5 - 2 = 3\\) 台以上が残り、過半数を保てます。一方、4台では、2台を置いた場所が止まると \\(4 - 2 = 2\\) 台しか残らず、過半数の3台に届きません。つまり、4台目は費用を増やすだけで、安全性は高まりません。",
      },
      {
        en: "Estimate the cost of each write. The leader waits for its own disk write and for enough followers to make a majority, so a leader in Tokyo waits for the other Tokyo node and one in Osaka. Tokyo and Osaka are about 400 km apart, which means light in fiber needs at least 4 ms for the round trip. \\[\\frac{2 \\times 400 \\text{ km}}{200 \\text{ km/ms}} = 4 \\text{ ms}\\] Each node's fsync adds to that, and the etcd FAQ says it should stay under 10 ms at p99.",
        ja: "書き込み1回にかかる時間を見積もります。リーダーは、自分のディスクへの書き込みと、過半数をそろえるのに足りるフォロワーの返事を待ちます。そのため、リーダーが東京なら、東京のもう1台と大阪の1台を待つことになります。東京と大阪は約400 km離れているので、光ファイバーの中の光でも、往復に少なくとも4 msかかります。\\[\\frac{2 \\times 400 \\text{ km}}{200 \\text{ km/ms}} = 4 \\text{ ms}\\]これにノードごとのfsyncが加わります。etcdのFAQによれば、fsyncのp99は10 ms未満に保つべきです。",
      },
      {
        en: "Say what happens after a site fails. If Tokyo goes down, the remaining 3 elect a new leader. Writes then wait for a round trip between Osaka and Seoul, about 830 km apart, which takes at least 8 ms. \\[\\frac{2 \\times 830 \\text{ km}}{200 \\text{ km/ms}} \\approx 8 \\text{ ms}\\] With only 2 data centers, one of them always holds at least half the nodes, so losing it stops writes. That is why a third site matters, even a small one.",
        ja: "1か所が止まったあとどうなるかも説明します。東京が止まると、残りの3台が新しいリーダーを選びます。それ以降の書き込みは、約830 km離れた大阪とソウルの往復を待つので、少なくとも8 msかかります。\\[\\frac{2 \\times 830 \\text{ km}}{200 \\text{ km/ms}} \\approx 8 \\text{ ms}\\]もしデータセンターが2つしかなければ、どちらか一方が必ずノードの半分以上を持つので、そこが止まると書き込みも止まります。だからこそ、小さくても3つ目の場所が大事なのです。",
      },
      {
        en: "Do not add voting nodes for read capacity. Each extra voter makes the leader send to more nodes and can put a farther node in the majority, and the etcd FAQ advises no more than 7. To serve reads, add members that do not vote instead, such as ZooKeeper observers.",
        ja: "読み取りの処理能力を上げるために、投票するノードを増やしてはいけません。投票するノードが1台増えるたびにリーダーの送り先が増え、遠いノードが過半数に入ることもあるからです。etcdのFAQも7台までにするようすすめています。読み取りをさばくには、代わりにZooKeeperのオブザーバーのような、投票しないメンバーを足します。",
      },
      {
        en: "Match the timeouts to the links. etcd's tuning guide asks for an election timeout of at least 10 times the round trip. A cluster over 8 ms links needs at least \\(10 \\times 8 \\text{ ms} = 80 \\text{ ms}\\), so it can keep the 1,000 ms default. A cluster across continents, though, needs a longer timeout and then takes longer to replace a dead leader.",
        ja: "タイムアウトを回線に合わせます。etcdのチューニングガイドは、選出のタイムアウトを往復時間の10倍以上にするよう求めています。8 msの回線でつながるクラスタなら、必要なのは \\(10 \\times 8 \\text{ ms} = 80 \\text{ ms}\\) 以上なので、初期設定の1,000 msのままでかまいません。一方、大陸をまたぐクラスタではもっと長いタイムアウトが要り、そのぶん死んだリーダーの代わりを選ぶのも遅くなります。",
      },
    ],
  },
  {
    question: {
      en: "Your 3-node etcd cluster changed leader 40 times in the last hour, and writes stalled for a second or more each time. Yet no node crashed. What could cause it, what do you check, and how do you fix it?",
      ja: "3台のetcdクラスタで、この1時間にリーダーが40回変わり、そのたびに書き込みが1秒以上止まりました。ただし、落ちたノードは1台もありません。どんな原因が考えられますか？何を調べ、どう直しますか？",
    },
    diagram: flapping,
    points: [
      {
        en: "Writes stop while the cluster has no leader, and a follower waits a full election timeout, 1,000 ms by default, before it starts an election. So each leader change can stop writes for a second or more. Confirm the pattern with the etcd_server_leader_changes_seen_total metric and with each member's logs.",
        ja: "リーダーがいないあいだは書き込みが止まり、フォロワーは選出のタイムアウト（初期設定で1,000 ms）をまるごと待ってから選挙を始めます。そのため、リーダーが替わるたびに、書き込みが1秒以上止まることがあります。このパターンは、etcd_server_leader_changes_seen_totalというメトリクスと、メンバーごとのログで確かめます。",
      },
      {
        en: "Check the disks first. The leader must fsync each entry to its log, and the etcd FAQ says the p99 of etcd_disk_wal_fsync_duration_seconds should stay under 10 ms. A slow or shared disk delays heartbeats, and etcd then logs a warning that it failed to send out a heartbeat on time.",
        ja: "まずディスクを調べます。リーダーはエントリごとにfsyncしてログに書かなければなりません。etcdのFAQによれば、etcd_disk_wal_fsync_duration_secondsのp99は10 ms未満に保つべきです。遅いディスクや、ほかと共有しているディスクはハートビートを遅らせ、そのときetcdは、ハートビートを時間どおりに送れなかったという警告をログに出します。",
      },
      {
        en: "Then check the network between every pair of members. In Cloudflare's outage of 2 November 2020, a failing switch let one etcd node reach the other follower but not the leader. That node kept starting elections with higher epochs, and each higher epoch made the working leader step down.",
        ja: "次に、メンバーどうしのすべての組み合わせでネットワークを調べます。2020年11月2日のCloudflareの障害では、故障しかけたスイッチのせいで、etcdの1台がもう1台のフォロワーとは通信できるのに、リーダーとは通信できませんでした。そのノードはより大きいエポックで選挙を始め続け、そのたびに、正常に動いていたリーダーがその座を降りました。",
      },
      {
        en: "Turn on Raft's PreVote. PreVote, from Ongaro's 2014 dissertation, makes a node ask whether it could win before it raises its epoch, and a follower that still hears from the leader says no. etcd's Raft library also offers CheckQuorum, which makes a leader that cannot reach a majority step down by itself.",
        ja: "RaftのPreVoteを有効にします。オンガロの2014年の博士論文で説明されているPreVoteでは、ノードはエポックを上げる前に、選挙に勝てそうかどうかをまず問い合わせます。このとき、まだリーダーから連絡を受けているフォロワーは「いいえ」と答えます。また、etcdのRaftライブラリにはCheckQuorumもあり、過半数に届かないリーダーは自分から退きます。",
      },
      {
        en: "Compare the timeouts with the measured round trips. etcd's tuning guide asks for a heartbeat interval near the round-trip time and an election timeout of at least 10 times it. Longer timeouts hide short stalls, but a real leader crash then leaves the cluster without writes for longer.",
        ja: "タイムアウトを、実測した往復時間と比べます。etcdのチューニングガイドは、ハートビートの間隔を往復時間と同じくらいに、選出のタイムアウトをその10倍以上にするよう求めています。タイムアウトを長くすれば短い停止は表に出なくなります。しかしその代わり、本当にリーダーが落ちたときに書き込めない時間が長くなります。",
      },
      {
        en: "Look for starved processes too. An etcd member that shares its CPU with busy neighbors, swaps memory to disk or answers large range reads can miss heartbeats while every machine looks healthy.",
        ja: "リソースが足りないプロセスも探します。忙しいほかのプロセスとCPUを分け合っていたり、メモリをディスクにスワップしていたり、大きな範囲の読み取りに答えていたりするetcdのメンバーは、どのマシンも正常に見えるのに、ハートビートを取りこぼすことがあります。",
      },
    ],
  },
  {
    question: {
      en: "Accounts are sharded across 16 PostgreSQL databases, and about 5% of transfers move money between accounts on two different shards. How do you make those transfers all or nothing? Discuss two-phase commit and at least one alternative.",
      ja: "口座を16台のPostgreSQLにシャーディングしており、振り込みの約5%は、別々のシャードにある口座のあいだでお金を動かします。そうした振り込みを「すべて起きるか、何も起きないか」のどちらかにするにはどうしますか？2相コミットと、ほかの方法を少なくとも1つ論じてください。",
    },
    diagram: twoPhase,
    points: [
      {
        en: "Two-phase commit makes the transfer atomic across shards. The coordinator first asks both shards to prepare, with PostgreSQL's PREPARE TRANSACTION. It then writes its decision to its own disk and tells both to commit. A shard that voted yes must commit when told, even after a crash.",
        ja: "2相コミットを使えば、シャードをまたぐ振り込みを原子的にできます。まずコーディネーターが両方のシャードに準備（PostgreSQLのPREPARE TRANSACTION）を頼み、次に決定を自分のディスクに書いてから、両方にコミットを指示します。「はい」と答えたシャードは、たとえクラッシュしたあとでも、指示されたらコミットしなければなりません。",
      },
      {
        en: "Explain the blocking problem. If the coordinator dies after the votes, both shards are in doubt and hold their row locks until it comes back. A prepared transaction left behind in PostgreSQL also holds back VACUUM, and someone must find it and finish it by hand.",
        ja: "処理が止まってしまう問題を説明します。投票のあとでコーディネーターが落ちると、両方のシャードが未決になり、コーディネーターが復帰するまで行ロックを持ち続けます。さらに、PostgreSQLに取り残された準備済みのトランザクションはVACUUMも妨げます。だれかが見つけて、手作業で終わらせなければなりません。",
      },
      {
        en: "Two-phase commit is also slow. Each transfer pays two round trips and several forced disk writes while it holds its locks. The book cites a report that distributed transactions in MySQL ran over 10 times slower than local ones. And PostgreSQL ships with max_prepared_transactions set to 0, so 2PC is off until you turn it on.",
        ja: "2相コミットは遅いことも伝えます。振り込みのたびに、ロックを持ったまま2往復と、何回かのディスクへの強制書き込みが発生します。本では、MySQLの分散トランザクションがローカルなトランザクションより10倍以上遅かったという報告を紹介しています。また、PostgreSQLは初期設定でmax_prepared_transactionsが0なので、設定を変えるまで2相コミットは使えません。",
      },
      {
        en: "Remove the single point of failure by replicating the coordinator and each shard with consensus. Spanner runs 2PC between Paxos groups, so an election replaces a failed machine instead of leaving shards in doubt (Corbett and others, OSDI 2012). The latency stays, though, because every step now waits for a majority.",
        ja: "コーディネーターと各シャードを合意によって複製し、単一障害点をなくします。SpannerはPaxosグループどうしで2相コミットを実行するので、マシンが落ちても、シャードが未決のまま残らずに、選挙で代わりが決まります（Corbettら、OSDI 2012）。ただし、どの段階でも過半数を待つことになるので、レイテンシは減りません。",
      },
      {
        en: "The alternative is a chain of local transactions. Shard A debits the account and writes the transfer and an outgoing message in one local transaction. A worker then delivers the message to shard B, which credits the account once per transfer ID. That makes the step idempotent, so a repeated delivery does nothing.",
        ja: "もう1つの方法は、ローカルなトランザクションを順につなぐことです。シャードAは、口座からの引き落とし、振り込みの記録、送信するメッセージを、1つのローカルなトランザクションで書きます。次にワーカーがそのメッセージをシャードBに届け、Bは振り込みIDごとに1回だけ入金します。そのため、この手順は冪等（べきとう）になり、同じメッセージが2回届いても何も起きません。",
      },
      {
        en: "State what that costs. Money is in flight for a moment, and readers can see it. A rejected credit also needs a compensating refund on shard A. In exchange, no shard ever holds a lock while it waits for another.",
        ja: "その代償も説明します。お金が一時的に移動中の状態になり、それが読み手にも見えます。また、Bが入金を拒んだら、シャードAで返金を書いて打ち消さなければなりません。その代わり、どのシャードも、ほかのシャードを待つあいだロックを持ち続けることはありません。",
      },
    ],
  },
];
