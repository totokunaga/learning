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
              In lesson 6, a load balancer sent requests to spare servers. That works when any server can answer any request on its own. Most
              services also keep data, such as orders, messages, and photos. A spare server that does not have the data cannot take over. So the
              data itself needs copies, on more than one server and in more than one place.
            </>
          }
          ja={
            <>
              レッスン6では、ロードバランサがリクエストを予備のサーバーに振り分けました。どのサーバーも1台でリクエストに答えられるなら、これでうまくいきます。しかし、ほとんどのサービスは、注文、メッセージ、写真などのデータも持っています。データを持っていない予備のサーバーは、代わりを務められません。そこで、データそのもののコピーを、複数のサーバーと複数の場所に置きます。
            </>
          }
        />
      </p>

      <h2>
        <T en="One primary and its replicas" ja="1台のプライマリと、そのレプリカ" />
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
              よくある設計では、書き込みを受ける役目を1台のサーバーに任せます。このサーバーが<strong>プライマリ</strong>
              です。プライマリは、すべての書き込みのコピーをほかのサーバーに送ります。受け取る側のサーバーが<strong>レプリカ</strong>
              です。このようにデータをコピーすることを<strong>レプリケーション</strong>
              と呼びます。プライマリが故障すると、レプリカの1台が新しいプライマリに<strong>昇格</strong>
              します。これはレッスン6のフェイルオーバーと同じですが、レプリカがすでにデータを持っていなければ成り立ちません。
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
              プライマリがクライアントに「保存しました」と返すタイミングは2通りあります。<strong>非同期</strong>
              のコピーでは、プライマリが自分で書き込みを保存した時点で返事をし、コピーは少し遅れて届きます。<strong>同期</strong>
              のコピーでは、レプリカから「コピーを受け取った」と確認が来てから返事をします。同期のほうが安全ですが、クライアントはいちばん遠いレプリカを待つので、書き込みのたびに時間がかかります。このデモは単純にしたものです。本物のデータベースには、レプリカ1台だけを待つなど、ほかの選び方もあります。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "A primary and two replicas", ja: "プライマリ1台とレプリカ2台" }}
        hint={{
          en: "In async mode, write twice in a row, then crash the primary before the copies arrive. Then switch to sync and try the same thing.",
          ja: "非同期のまま2回続けて書き込み、コピーが届く前にプライマリを故障させてみましょう。それから同期に切りかえて、同じことをしてみましょう。",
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
                primary crashes, some transactions that were already committed may not have reached the replica. The longer the copies lag
                behind, the more is lost.
              </>
            }
            ja={
              <>
                広く使われている無料のデータベースPostgreSQLは、設定を変えなければ非同期でコピーします。そのマニュアルには、プライマリが故障すると、確定ずみのトランザクションの一部がレプリカに届いていない可能性がある、と書かれています。コピーの遅れが大きいほど、失われるデータも多くなります。
              </>
            }
          />
        </p>
      </Callout>

      <h2>
        <T en="Spares that fail together" ja="いっしょに壊れる予備" />
      </h2>
      <p>
        <T
          en={
            <>
              Lesson 6's formula, 1 − (1 − a)<sup>n</sup>, assumed that spares fail independently. Two servers in one rack share a power supply
              and a network switch. All the servers in one building share its power, its cooling, and its roof. One fire, flood, or power cut
              can stop them all at once. This is a <strong>correlated failure</strong>, and the formula does not account for it.
            </>
          }
          ja={
            <>
              レッスン6の公式 1 − (1 − a)<sup>n</sup>{" "}
              は、予備がそれぞれ独立に故障すると仮定していました。しかし、同じラックにある2台のサーバーは、電源とネットワークのスイッチを共有しています。同じ建物にあるサーバーは、その建物の電源、冷却、屋根を共有しています。火事、洪水、停電が1回起きるだけで、全部が同時に止まることがあります。これを
              <strong>相関した故障</strong>（同時に起きる故障）と呼びます。公式は、この場合を計算に入れていません。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Cloud providers arrange their buildings so that copies do not have to share these things. At Amazon Web Services (AWS), an{" "}
              <strong>availability zone</strong> is one or more data centers with redundant power, networking, and connections. The zones in one{" "}
              <strong>region</strong> are many kilometers apart, but all within 100 km of each other, and each region has at least three. Copies
              in different zones survive a fire in one building. Copies in different regions survive a disaster that hits a whole area.
            </>
          }
          ja={
            <>
              クラウド事業者は、コピー同士がこうしたものを共有しなくてすむように、建物を配置しています。Amazon Web Services（AWS）の
              <strong>アベイラビリティゾーン</strong>
              は、1つ以上のデータセンターの集まりで、電源、ネットワーク、外部との接続がそれぞれ二重化されています。1つの
              <strong>リージョン</strong>
              の中のゾーンは、互いに何kmも離れていますが、どれも100 km以内にあります。1つのリージョンには、ゾーンが3つ以上あります。別々のゾーンにあるコピーは、1つの建物の火事を生きのびます。別々のリージョンにあるコピーは、地域全体をおそう災害を生きのびます。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Where do the copies live?", ja: "コピーはどこにある？" }}
        hint={{
          en: "Try each event in turn. Which deployments keep at least one copy running?",
          ja: "出来事を1つずつ試してみましょう。少なくとも1つのコピーが動き続けるのは、どの配置でしょう。",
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
                Customers who kept their backups in that same building lost their data, and in 2023 a court ordered OVHcloud to pay two of them.
              </>
            }
            ja={
              <>
                2021年3月、フランスのストラスブールで、OVHcloudのデータセンターの建物1棟が火事で焼け落ち、となりの建物の一部も焼けました。同社は敷地にある4棟すべての電源を切り、顧客に災害復旧の計画を始めるよう呼びかけました。バックアップを同じ建物に置いていた顧客は、データを失いました。2023年には、裁判所がOVHcloudにそのうち2社への賠償を命じています。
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
              across the zones of one region. Its global database option then copies the data to other regions asynchronously. AWS says a
              cluster can lose a whole zone without losing data. If a whole region fails, a recent copy still exists in another region.
            </>
          }
          ja={
            <>
              別のリージョンへ同期でコピーすると、書き込みのたびに、何百kmも先との往復を待つことになります。AWSのデータベースサービスAmazon
              Auroraは、2種類のコピーを使い分けています。書き込みはまず、1つのリージョンのゾーンに分散した6つのストレージノードへ、同期でコピーされます。さらに、グローバルデータベースという機能を使うと、データはほかのリージョンへ非同期でコピーされます。AWSによると、ゾーンが1つ丸ごと止まっても、データは失われません。リージョン全体が止まっても、少し前までのコピーが別のリージョンに残ります。
            </>
          }
        />
      </p>
    </MotionConfig>
  );
}
