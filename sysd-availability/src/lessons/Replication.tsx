import { MotionConfig } from "motion/react";
import { Callout, Stage } from "../components/ui";
import { RealPhotos } from "../components/RealPhotos";
import { T } from "../i18n";
import { ReplicaSet } from "./replication/ReplicaSet";
import { ZoneMap } from "./replication/ZoneMap";
import "./Replication.css";

export default function ReplicationLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        <T
          en={
            <>
              In lesson 6, a load balancer sent requests to spare servers. That works when any server can answer any request on its own. But
              most services also keep data, such as orders, messages, and photos. A spare server that does not have the data cannot take over.
              So the data itself needs copies, on more than one server and in more than one place.
            </>
          }
          ja={
            <>
              レッスン6では、ロードバランサがリクエストを予備のサーバーに振り分けました。この方法がうまくいくのは、どのサーバーも1台だけでリクエストに答えられるときです。ところが、たいていのサービスは注文やメッセージ、写真といったデータも抱えています。データを持たない予備のサーバーでは、代わりは務まりません。そこで、データそのものもコピーして、複数のサーバー、複数の場所に置いておきます。
            </>
          }
        />
      </p>

      <h2>
        <T en="One primary and its replicas" ja="1台のプライマリと複数のレプリカ" />
      </h2>
      <p>
        <T
          en={
            <>
              A common design gives one server the job of taking writes. That server is the <strong>primary</strong>. It sends a copy of every
              write to the other servers, the <strong>replicas</strong>. Copying data this way is called <strong>replication</strong>. When the
              primary fails, the system <strong>promotes</strong> a replica to be the new primary. This is the failover from lesson 6, and it
              works only if the replica already has the data.
            </>
          }
          ja={
            <>
              よくある設計では、書き込みを受けつける役目を1台のサーバーだけに任せます。このサーバーを<strong>プライマリ</strong>
              と呼びます。プライマリは書き込みを受けるたびに、そのコピーをほかのサーバーへ送ります。コピーを受け取るサーバーが
              <strong>レプリカ</strong>で、このようにデータをコピーすることを<strong>レプリケーション</strong>
              といいます。プライマリが故障すると、レプリカのうち1台が新しいプライマリに<strong>昇格</strong>
              します。これがレッスン6で見たフェイルオーバーです。ただし、うまくいくのはレプリカがすでにデータを持っている場合だけです。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              The primary can tell the client "saved" at two different moments. With <strong>asynchronous</strong> copying, it answers as soon as
              it has stored the write itself, and the copies follow a moment later. With <strong>synchronous</strong> copying, it answers only after
              the replicas confirm that they have the copy. Synchronous copying is safer, but each write takes longer, because the client waits
              for the farthest replica. This demo is simplified. Real databases offer more choices, such as waiting for only one replica.
            </>
          }
          ja={
            <>
              プライマリがクライアントに「保存しました」と返すタイミングは、2通りあります。<strong>非同期</strong>
              でコピーする場合、プライマリは自分のところに書き込みを保存した時点で返事をし、レプリカへのコピーは少し遅れて届きます。
              <strong>同期</strong>
              でコピーする場合は、レプリカから「コピーを受け取った」という確認が届くまで返事をしません。同期のほうが安全ですが、クライアントはいちばん遠いレプリカの確認まで待つことになるので、書き込みのたびに時間がかかります。なお、このデモはしくみを単純にしています。実際のデータベースには、レプリカ1台の確認だけを待つといった、ほかの方式もあります。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "A primary and two replicas", ja: "プライマリ1台とレプリカ2台" }}
        hint={{
          en: "In async mode, write twice in a row and crash the primary before the copies arrive. Then switch to sync and do the same.",
          ja: "非同期のまま2回続けて書き込み、コピーが届く前にプライマリを故障させてみましょう。次に同期に切りかえて、同じ操作をくり返します。",
        }}
      >
        <ReplicaSet />
      </Stage>
      <Callout kind="fact">
        <p>
          <T
            en={
              <>
                PostgreSQL, a widely used free database, copies asynchronously unless you configure it otherwise. Its manual warns that if the
                primary crashes, some writes it had already reported as saved may be missing from the replica. The further the copies lag
                behind, the more data is lost.
              </>
            }
            ja={
              <>
                PostgreSQLは広く使われている無料のデータベースで、設定を変えないかぎり非同期でコピーします。そのマニュアルは、プライマリが故障すると、すでに「保存しました」と返した書き込みの一部がレプリカに届いていないことがある、と注意しています。コピーの遅れが大きいほど、失われるデータも増えます。
              </>
            }
          />
        </p>
      </Callout>

      <h2>
        <T en="Spares that fail together" ja="いっしょに故障する予備" />
      </h2>
      <p>
        <T
          en={
            <>
              Lesson 6's formula, 1 − (1 − a)<sup>n</sup>, assumed that spares fail independently. But two servers in one rack share a power
              supply and a network switch. All the servers in one building share its power, its cooling, and its roof. One fire, flood, or power
              cut can stop them all at once. This is a <strong>correlated failure</strong>, and the formula does not account for it.
            </>
          }
          ja={
            <>
              レッスン6の公式 1 − (1 − a)<sup>n</sup>{" "}
              は、予備がそれぞれ独立に故障すると仮定していました。しかし、同じラックの2台のサーバーは、電源もネットワークのスイッチも共通です。同じ建物にあるサーバーはみな、その建物の電源、冷却設備、屋根を分け合っています。火事、洪水、停電のどれか1つが起きただけで、全部が同時に止まることがあります。これを
              <strong>相関した故障</strong>（同時に起きる故障）と呼びます。公式は、こうした故障を計算に入れていません。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Cloud providers arrange their buildings so that copies do not have to share these things. At Amazon Web Services (AWS), an{" "}
              <strong>availability zone</strong> is one or more data centers with redundant power, networking, and connections. Each{" "}
              <strong>region</strong> has at least three zones. The zones in a region are many kilometers apart, but all within 100 km of each
              other. Copies in different zones survive a fire in one building. Copies in different regions survive a disaster that hits a whole
              area.
            </>
          }
          ja={
            <>
              クラウド事業者は、コピー同士がこうした設備を共有しなくてすむように、建物を配置しています。Amazon Web Services（AWS）の
              <strong>アベイラビリティゾーン</strong>
              は、1つ以上のデータセンターの集まりで、電源、ネットワーク、外部との接続がそれぞれ冗長化されています。1つの
              <strong>リージョン</strong>
              には、ゾーンが3つ以上あります。同じリージョンのゾーン同士は何kmも離れていますが、どれも互いに100 km以内にあります。別々のゾーンにコピーを置けば、1つの建物が火事になってもデータは残ります。別々のリージョンに置けば、地域全体が災害に見舞われても残ります。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Where do the copies live?", ja: "コピーはどこにある？" }}
        hint={{
          en: "Try each event in turn. Which deployments keep at least one copy running?",
          ja: "出来事を1つずつ選んでみましょう。コピーが1つでも動き続けるのは、どの配置でしょうか。",
        }}
      >
        <ZoneMap />
      </Stage>
      <RealPhotos ids={["aws-ashburn", "google-the-dalles"]} />
      <Callout kind="fact">
        <p>
          <T
            en={
              <>
                In March 2021, a fire destroyed one of OVHcloud's data center buildings in Strasbourg, France, and part of the building next to
                it. The company cut power to all four buildings on the site and told its customers to start their disaster recovery plans.
                Customers who kept their backups in that same building lost their data. In 2023, a court ordered OVHcloud to compensate two of
                them.
              </>
            }
            ja={
              <>
                2021年3月、フランスのストラスブールで、OVHcloudのデータセンターの建物1棟が火事で焼け落ち、となりの建物の一部も焼けました。同社は敷地にある4棟すべての電源を切り、顧客に災害復旧計画を実行するよう呼びかけました。バックアップまで同じ建物に置いていた顧客は、データを失いました。2023年には、裁判所がOVHcloudに対し、そのうち2者への賠償を命じています。
              </>
            }
          />
        </p>
      </Callout>

      <h2>
        <T en="Near copies and far copies" ja="近いコピーと遠いコピー" />
      </h2>
      <p>
        <T
          en={
            <>
              Synchronous copying to another region would make every write wait for a message to travel hundreds of kilometers and back. Amazon
              Aurora, a database service on AWS, uses both kinds of copying. It copies each write synchronously to six storage nodes spread
              across the zones of one region. Its global database option then copies the data to other regions asynchronously. AWS says Aurora
              can lose a whole zone without losing data. If a whole region fails, a recent copy still exists in another region.
            </>
          }
          ja={
            <>
              別のリージョンへ同期でコピーすると、書き込みのたびに、何百kmも離れた場所までメッセージが行って帰ってくるのを待つことになります。AWSのデータベースサービスであるAmazon Auroraは、2種類のコピーを使い分けています。書き込みはまず、1つのリージョン内のゾーンに分散した6つのストレージノードへ、同期でコピーされます。さらに、グローバルデータベースという機能を使うと、ほかのリージョンへも非同期でコピーされます。AWSによると、Auroraはゾーンが1つ丸ごと止まってもデータを失いません。リージョン全体が止まった場合も、少し前までのコピーが別のリージョンに残っています。
            </>
          }
        />
      </p>
    </MotionConfig>
  );
}
