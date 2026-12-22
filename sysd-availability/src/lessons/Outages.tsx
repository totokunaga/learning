import { MotionConfig } from "motion/react";
import { Callout, Stage } from "../components/ui";
import { RealPhotos } from "../components/RealPhotos";
import { T } from "../i18n";
import { IncidentTimeline } from "./outages/IncidentTimeline";
import { BlastRadius } from "./outages/BlastRadius";
import "./Outages.css";

export default function OutagesLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        <T
          en={
            <>
              The first three lessons measured downtime in numbers. This lesson looks at three real outages at large
              companies. Each one began with a single small action. And each one stopped the work or plans of many people
              who never used the broken part directly.
            </>
          }
          ja={
            <>
              ここまでの3つのレッスンでは、停止時間を数字で測ってきました。このレッスンでは、大企業で実際に起きた3つの障害を取り上げます。どれも、たった1つの小さな操作から始まりました。そしてどれも、壊れた部品とは直接関わりのない大勢の人の仕事や予定まで止めてしまいました。
            </>
          }
        />
      </p>

      <h2>
        <T en="Three outages, step by step" ja="3つの障害を一歩ずつたどる" />
      </h2>
      <p>
        <T
          en={
            <>
              In 2017 a typo broke Amazon's file storage service, S3, for about four hours. In 2021 a maintenance command
              made Facebook, Instagram, and WhatsApp vanish from the internet for about six hours. In 2024 one bad file
              from the security company CrowdStrike crashed millions of Windows computers.
            </>
          }
          ja={
            <>
              2017年には、1つの入力ミスで、Amazonのファイル保存サービスS3が約4時間止まりました。2021年には、保守作業のコマンドが原因で、Facebook、Instagram、WhatsAppが約6時間インターネットから消えました。2024年には、セキュリティ会社CrowdStrikeが配った不具合のあるファイル1つで、何百万台ものWindowsコンピュータが止まりました。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              After each outage, the company published a report on what went wrong. Engineers call such a report a{" "}
              <strong>postmortem</strong>. The steps below follow those reports, and each step led to the next.
            </>
          }
          ja={
            <>
              障害のあと、どの会社も何が起きたのかをまとめた報告書を公開しました。こうした報告書を
              <strong>ポストモーテム</strong>
              （事後検証）と呼びます。下のステップは、その報告書に沿って並べてあります。どのステップも、1つ前のステップがきっかけで起きています。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Three outages as chains of events", ja: "出来事の連鎖で見る3つの障害" }}
        hint={{
          en: "Pick an outage and press Next, or drag the slider. Before each new step, guess what the current one will cause.",
          ja: "障害を1つ選んで「次へ」を押すか、スライダーを動かしましょう。次へ進む前に、いまの出来事が何を引き起こすのか予想してみましょう。",
        }}
      >
        <IncidentTimeline />
      </Stage>
      <RealPhotos ids={["outage-lga-bsod", "outage-bali-queue"]} />
      <Callout kind="fact">
        <p>
          <T
            en={
              <>
                During the S3 outage, AWS could not mark S3 as down on its own status page. The tool that updates the
                page kept its files in S3. Until 11:37 AM, AWS posted updates on Twitter instead. Afterward, AWS changed
                the tool to run in more than one region.
              </>
            }
            ja={
              <>
                S3の障害のあいだ、AWSは自社の状況ページに「S3が止まっている」と表示できませんでした。ページを更新するツールが、S3にファイルを置いていたからです。午前11時37分まで、AWSは代わりにTwitterで状況を知らせました。その後AWSは、このツールを複数のリージョンで動くように作り変えました。
              </>
            }
          />
        </p>
      </Callout>

      <h2>
        <T en="One broken part, many people affected" ja="壊れたのは部品1つ、困ったのは大勢の人" />
      </h2>
      <p>
        <T
          en={
            <>
              These outages reached so far because many services relied on the same part. Many companies keep their
              files in S3. All of Facebook's apps share one backbone network. Many companies ran the same CrowdStrike
              software on their computers. Engineers call the reach of one failure its <strong>blast radius</strong>. The
              more things depend on a part, the larger its blast radius.
            </>
          }
          ja={
            <>
              これらの障害がここまで広がったのは、たくさんのサービスが同じ部品に頼っていたからです。多くの会社がS3にファイルを置いています。Facebookのアプリは、どれも同じ1つのバックボーンネットワークを使っています。多くの会社が、CrowdStrikeの同じソフトをコンピュータに入れていました。1つの故障が及ぶ範囲を、エンジニアは
              <strong>影響範囲</strong>（ブラストラディウス）と呼びます。その部品に頼るものが多いほど、影響範囲は広がります。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "How far does one failure reach?", ja: "1つの故障はどこまで広がるか" }}
        hint={{
          en: "Break Chat and count the unhappy faces. Fix it, then break Storage. Then try DNS.",
          ja: "「チャット」を壊して、困った顔を数えましょう。直したら、次は「ストレージ」を壊してみましょう。最後は「DNS」です。",
        }}
      >
        <BlastRadius />
      </Stage>
      <RealPhotos ids={["outage-bank-closed", "outage-checkout"]} />
      <Callout kind="idea">
        <p>
          <T
            en={
              <>
                In all three outages, the part that someone changed was hidden from users. People saw only the websites,
                apps, and check-in desks that depended on it. When you design a system, list the parts that many others
                depend on. Those are the parts to change most carefully.
              </>
            }
            ja={
              <>
                3つの障害ではどれも、だれかが変更した部品はユーザーから見えないところにありました。ユーザーの目に入ったのは、その部品に頼っていたウェブサイトやアプリ、空港のチェックインカウンターだけです。システムを設計するときは、ほかの多くの部品が頼っている部品を書き出しておきましょう。いちばん慎重に変更すべきなのは、その部品です。
              </>
            }
          />
        </p>
      </Callout>

      <h2>
        <T en="What it cost" ja="どれだけの損失が出たか" />
      </h2>
      <p>
        <T
          en={
            <>
              Companies rarely publish what an outage cost them, so estimates vary widely. Delta Air Lines reported that
              the CrowdStrike outage cut its revenue by about $380 million and added about $170 million in costs. The
              insurer Parametrix estimated that the 500 largest US companies, not counting Microsoft, lost about $5.4
              billion. These numbers count different things, and neither one counts the hours that travelers spent
              waiting.
            </>
          }
          ja={
            <>
              障害でいくら失ったかを会社が公表することはあまりないので、推計は大きくばらつきます。デルタ航空は、CrowdStrikeの障害で売上が約3億8,000万ドル減り、費用が約1億7,000万ドル増えたと報告しました。保険会社のParametrixは、Microsoftを除くアメリカの大企業上位500社の損失を約54億ドルと推計しました。2つの数字は数えている対象がちがいます。そして、旅行者が待たされた時間は、どちらにも入っていません。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Compare these outages with the allowed downtime from lesson 2. A service that promises 99.9% may be down
              about 8.8 hours in a year. Facebook's outage used about two thirds of that in one day.
            </>
          }
          ja={
            <>
              レッスン2で見た「1年に止まってよい時間」とくらべてみましょう。99.9%を約束するサービスが1年に止まってよいのは約8.8時間です。Facebookの障害は、その約3分の2をたった1日で使ってしまいました。
            </>
          }
        />
      </p>
    </MotionConfig>
  );
}
