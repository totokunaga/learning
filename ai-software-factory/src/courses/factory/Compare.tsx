import { MotionConfig } from "motion/react";
import { SceneFigure } from "../../components/scene/SceneFigure";
import { Callout, KeyTerms, Stage, Term } from "../../components/ui";
import { RealPhotos } from "../../components/RealPhotos";
import { GLOSSARY } from "../../glossary";
import { T } from "../../i18n";
import { SideBySide } from "./compare/SideBySide";
import { Table } from "./compare/Table";
import { Queue } from "./compare/Queue";
import { Gains } from "./compare/Gains";
import { PILEUP } from "./compare/pileup.scene";
import "./Compare.css";

export default function CompareLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <h2>
        <T en="One feature, built both ways" ja="1つの機能を2通りの方法で作る" />
      </h2>
      <p>
        <T
          en={
            <>
              In this course, <strong>traditional software engineering</strong> means that people write the code and
              people review it. The word does not mean old or bad. A traditional team has tests and automatic checks
              too, and its developers often use AI suggestions. In a factory, agents write the code, and checks do most
              of the judging. Real teams mix the two. This lesson shows each one in its plain form so that you can see
              the difference.
            </>
          }
          ja={
            <>
              このコースでいう<strong>従来のソフトウェア開発</strong>
              とは、人がコードを書き、人がレビューするやり方です。「従来の」といっても、古いとか悪いという意味ではありません。実際、従来のチームにもテストや自動チェックはありますし、開発者がAIの提案を使うこともよくあります。一方、ファクトリーでは、エージェントがコードを書き、判定のほとんどをチェックが行います。現実のチームは2つを混ぜて使っていますが、このレッスンでは違いがよく見えるように、それぞれを純粋な形で比べます。
            </>
          }
        />
      </p>
      <KeyTerms
        terms={[
          {
            term: { en: "Pull request", ja: "プルリクエスト" },
            def: {
              en: "A proposed change to the shared code. Checks and teammates look at it before it joins the rest.",
              ja: "みんなで使うコードを変更したいときに出す提案です。実際に加える前に、チェックと仲間が確認します。",
            },
          },
          {
            term: { en: "Review", ja: "レビュー" },
            def: {
              en: "Reading a proposed change to decide whether it is good enough. The person who does it is the reviewer.",
              ja: "提案された変更を読み、十分な出来かどうかを決めることです。これを行う人をレビュアーといいます。",
            },
          },
          {
            term: { en: "Merge", ja: "マージ" },
            def: {
              en: "To add an approved change to the shared code.",
              ja: "承認された変更を、みんなで使うコードに加えることです。",
            },
          },
          {
            term: { en: "Hidden scenario, holdout", ja: "隠しシナリオ" },
            def: {
              en: "A test that the agent never sees. The agent cannot shape its code to fit a test that it does not know about.",
              ja: "エージェントには見せないテストです。知らないテストなので、それに合わせたコードをエージェントが書くことはできません。",
            },
          },
          {
            term: { en: "Bottleneck", ja: "ボトルネック" },
            def: {
              en: "The slowest step on a line. It sets the speed of the whole line.",
              ja: "ラインの中でいちばん遅い工程です。ライン全体の速さは、ここで決まります。",
            },
          },
        ]}
      />
      <p>
        <T
          en={
            <>
              The feature is the rule from the last lesson, "a room holds one meeting at a time". Watch who acts at each
              step and what they leave behind. Both sides make the same small mistake on the way.
            </>
          }
          ja={
            <>
              作るのは、前のレッスンに出てきた「1つの部屋で同時に開ける会議は1つだけ」というルールです。各手順で、だれが動き、何が残るかを見てください。なお、途中でどちらの側も同じ小さな間違いをします。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "A booking rule, side by side", ja: "予約のルールを並べて作る" }}
        hint={{
          en: "Press Next step and compare the two sides. At step 3 both make the same mistake. Who finds it on each side? At the end, compare the two rows at the bottom.",
          ja: "「次の手順」を押しながら、2つのやり方を比べましょう。手順3では、どちらも同じ間違いをします。それを見つけるのは、それぞれだれでしょうか？最後まで進んだら、下にある2つの行も見比べましょう。",
        }}
      >
        <SideBySide />
      </Stage>
      <p>
        <T
          en={
            <>
              People do not disappear from the factory. They move. Most of their work comes before the code, when they
              write examples and checks, and after it, when something new goes wrong. The name alone does not tell you
              which way a team works. In the US Army Software Factory in Austin, Texas, soldiers develop the software.
            </>
          }
          ja={
            <>
              ファクトリーになっても、人がいなくなるわけではありません。ただ、働く場所が移ります。コードを書く前に例やチェックを用意することと、コードができたあと、新しい問題が起きたときに対応することが、人の仕事の中心になるのです。ところで、名前だけでは、そのチームがどちらのやり方で働いているかはわかりません。たとえば、テキサス州オースティンにあるアメリカ陸軍の「ソフトウェアファクトリー」では、兵士がソフトウェアを開発しています。
            </>
          }
        />
      </p>
      <RealPhotos ids={["army-software-factory"]} />

      <h2>
        <T en="Eight differences" ja="8つの違い" />
      </h2>
      <p>
        <T
          en={
            <>
              Neither way is better for everything. Each row below compares one thing and then says when each way fits
              better. Where a row has a number, it names the company or study that reported it. One word in it may be new.
              AI companies charge by the <Term def={GLOSSARY.token}>token</Term>.
            </>
          }
          ja={
            <>
              どちらか一方が、すべての面で優れているわけではありません。そこで下の表では、2つのやり方を項目ごとに比べ、それぞれがどんな場合に向いているかを示します。数字が出てくるところには、それを報告した会社や研究の名前も書きました。なお、表に出てくる
              <Term def={GLOSSARY.token}>トークン</Term>
              は、AIの料金を計算する単位です。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Traditional or factory?", ja: "従来の開発か、ファクトリーか" }}
        hint={{
          en: "Tap a row to open it. Think of some software you know, and decide row by row which way fits it better.",
          ja: "行をタップすると開きます。知っているソフトウェアを1つ思い浮かべて、行ごとにどちらが向いているかを考えてみましょう。",
        }}
      >
        <Table />
      </Stage>
      <Callout kind="idea">
        <p>
          <T
            en={
              <>
                The traditional way is still the better choice in four situations. Nobody can yet say what "done" means.
                No program can judge the result. A mistake is expensive and hard to undo. Or the project is too small to
                repay the work of building a line.
              </>
            }
            ja={
              <>
                次の4つの場合は、いまでも従来の開発のほうが向いています。1つ目は、何ができたら完成なのか、まだだれにも言えない場合です。2つ目は、結果をプログラムで判定できない場合、3つ目は、間違えると損害が大きく、元に戻しにくい場合です。そして4つ目は、プロジェクトが小さすぎて、ラインを作る手間に見合わない場合です。
              </>
            }
          />
        </p>
      </Callout>

      <h2>
        <T en="The waiting moves to review" ja="待ち時間はレビューへ移る" />
      </h2>
      <p>
        <T
          en={
            <>
              Suppose that agents double the speed of writing. Does the team finish twice as much? Only if every other
              step can keep up. When changes arrive at review faster than people can read them, they wait in a queue.
              Then review is the bottleneck, and writing even faster does not help. Try it with a made-up team.
            </>
          }
          ja={
            <>
              エージェントのおかげで、コードを書く速さが2倍になったとします。では、完成するものも2倍になるでしょうか？そうなるのは、ほかの工程もすべて追いつける場合だけです。人が読むより速く変更が届くと、読みきれない変更は待ち行列に並びます。するとレビューがボトルネックになり、それ以上速く書いても効果はありません。架空のチームで試してみましょう。
            </>
          }
        />
      </p>
      <SceneFigure scene={PILEUP} />
      <Stage
        title={{ en: "Where does the work pile up?", ja: "仕事はどこにたまる？" }}
        hint={{
          en: "Raise the changes written per day to 12 and watch the shaded gap, which is the queue. How many more changes get merged? Then tick the box and look again. Move over the chart to read any day.",
          ja: "1日に書く変更の数を12まで上げて、色のついたすき間（待ち行列）を見ましょう。マージされる変更は、どれだけ増えたでしょう？次に、チェックボックスをオンにして、もう一度見てみましょう。グラフの上をなぞると、好きな日の数字を読めます。",
        }}
      >
        <Queue />
      </Stage>
      <p>
        <T
          en={
            <>
              With 5 reviews a day, writing three times as many changes raises the merged total on day 20 only from 80 to 100.
              The other 140 changes are still waiting. Once checks settle half of the changes, the same reviewers get 220 merged.
            </>
          }
          ja={
            <>
              1日に5件しかレビューできないままだと、書く変更を3倍にしても、20日目までにマージされる数は80件から100件にしか増えません。残りの140件は、まだ待ったままです。ところが、変更の半分をチェックだけで決められるようにすると、レビューする人が同じでも220件をマージできます。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Real companies show the same pattern in smaller numbers. Chen and Stratton at Harvard studied 720,542
              workers at 655 firms. Firms adopted AI tools at different times, so the authors could compare early
              adopters with late ones. Their paper is recent and shows no sign of peer review yet.
            </>
          }
          ja={
            <>
              現実の会社でも、ここまで極端ではありませんが、同じ傾向が見られます。ハーバード大学のChenとStrattonは、655社の720,542人を調べました。会社によってAIツールを使い始めた時期が違うので、早かった会社と遅かった会社を比べることができたのです。ただし、論文は出たばかりで、専門家による査読を受けた様子はまだありません。
            </>
          }
        />
      </p>
      <Gains />
      <p>
        <T
          en={
            <>
              The gain gets smaller at each step toward a finished task. After adoption, the time from asking for a review
              to merging also grew by 56.1%. The authors write, "Code review becomes the bottleneck." So a factory
              needs more than fast agents. It needs checks that take work off the reviewers, like the box you ticked
              above. The next lesson shows where those checks stand on the line.
            </>
          }
          ja={
            <>
              増え方は、課題の完了に近づくほど小さくなっています。しかも導入後は、レビューを頼んでからマージされるまでの時間が56.1%延びました。著者たちも「コードレビューがボトルネックになる」（訳）と書いています。つまり、ファクトリーには、速いエージェントだけでは足りません。先ほどのチェックボックスで試したように、レビュアーの負担を減らすチェックも必要です。そうしたチェックがラインのどこにあるかは、次のレッスンで見ます。
            </>
          }
        />
      </p>
      <Callout kind="fact">
        <p>
          <T
            en={
              <>
                Stephen Toub of Microsoft's .NET team once had an agent open nine pull requests in a few hours. He
                estimated that he had created 5 to 9 hours of review work for his teammates. A week later three were
                still open, partly because reviewers had not reached them. He wrote, "The bottleneck has moved."
              </>
            }
            ja={
              <>
                Microsoftの.NETチームのStephen Toubは、エージェントに、数時間で9件のプルリクエストを出させたことがあります。本人の見積もりでは、その結果、仲間に5〜9時間分のレビューの仕事が生まれました。1週間たっても3件は開いたままで、その理由の1つは、レビュアーの手がまだ回っていなかったことでした。Toubは「ボトルネックが移った」（訳）と書いています。
              </>
            }
          />
        </p>
      </Callout>
    </MotionConfig>
  );
}
