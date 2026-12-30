import { MotionConfig } from "motion/react";
import { Callout, KeyTerms, Stage, Term } from "../../components/ui";
import { RealPhotos } from "../../components/RealPhotos";
import { GLOSSARY } from "../../glossary";
import { T } from "../../i18n";
import { SideBySide } from "./compare/SideBySide";
import { Table } from "./compare/Table";
import { Queue } from "./compare/Queue";
import { Gains } from "./compare/Gains";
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
              とは、人がコードを書き、人がレビューするやり方です。「従来の」といっても、古くて悪いという意味ではありません。従来のチームにもテストや自動チェックはあり、開発者がAIの提案を使うこともよくあります。一方ファクトリーでは、エージェントがコードを書き、判定のほとんどをチェックが行います。現実のチームは、2つを混ぜて使っています。このレッスンでは、違いがよく見えるように、それぞれを純粋な形で比べます。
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
              ja: "みんなで使うコードへの、変更の提案です。加える前に、チェックと仲間が確認します。",
            },
          },
          {
            term: { en: "Review", ja: "レビュー" },
            def: {
              en: "Reading a proposed change to decide whether it is good enough. The person who does it is the reviewer.",
              ja: "提案された変更を読み、十分な出来かどうかを決めることです。レビューする人をレビュアーといいます。",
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
              ja: "エージェントには見せないテストです。知らないテストに合わせてコードを書くことはできません。",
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
              作るのは、前のレッスンに出てきた「1つの部屋で同時に開ける会議は1つだけ」というルールです。各手順で、だれが動き、何が残るかを見てください。どちらの側も、途中で同じ小さな間違いをします。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "A booking rule, side by side", ja: "予約のルールを並べて作る" }}
        hint={{
          en: "Press Next step and compare the two sides. At step 3 both make the same mistake. Who finds it on each side? At the end, compare the two rows at the bottom.",
          ja: "「次の手順」を押しながら、左右を比べましょう。手順3で、どちらも同じ間違いをします。それぞれ、だれが見つけるでしょうか？最後に、下の2本の列を見比べましょう。",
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
              ファクトリーから人がいなくなるわけではありません。働く場所が移るのです。例やチェックを書く、コードより前の仕事と、新しい問題が起きたときの、コードより後の仕事が中心になります。なお、名前だけでは、どちらのやり方かはわかりません。テキサス州オースティンにあるアメリカ陸軍の「ソフトウェアファクトリー」では、兵士がソフトウェアを開発しています。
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
              どちらがすべての面で優れている、ということはありません。下の表では、項目ごとに2つを比べ、それぞれが向いている場合を示します。数字が出てくるところには、それを報告した会社や研究の名前を書きました。なお、表に出てくる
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
                次の4つの場合は、いまでも従来の開発のほうが向いています。何ができたら完成なのか、まだだれにも言えない場合。結果をプログラムで判定できない場合。間違えると損害が大きく、元に戻しにくい場合。そして、ラインを作る手間に見合わないほどプロジェクトが小さい場合です。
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
              エージェントのおかげで、コードを書く速さが2倍になったとします。完成するものも2倍になるでしょうか？そうなるのは、ほかの工程がすべて追いつける場合だけです。人が読むより速く変更が届くと、変更は待ち行列に並びます。するとレビューがボトルネックになり、それ以上速く書いても意味がありません。架空のチームで試してみましょう。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Where does the work pile up?", ja: "仕事はどこにたまる？" }}
        hint={{
          en: "Raise the changes written per day to 12 and watch the shaded gap, which is the queue. How many more changes get merged? Then tick the box and look again. Move over the chart to read any day.",
          ja: "1日に書く変更の数を12まで上げて、色のついたすき間（待ち行列）を見ましょう。マージされる変更は、どれだけ増えたでしょう？次に、チェックボックスを入れてもう一度見ます。グラフの上を動かすと、好きな日の数字を読めます。",
        }}
      >
        <Queue />
      </Stage>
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
              現実の会社でも、ここまで極端ではありませんが、同じ形が見られます。ハーバード大学のChenとStrattonは、655社の720,542人を調べました。会社によってAIツールを使い始めた時期が違うので、早かった会社と遅かった会社を比べることができます。論文は出たばかりで、専門家による査読を受けた様子はまだありません。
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
              完成に近づくほど、増え方は小さくなっています。しかも導入後は、レビューを頼んでからマージされるまでの時間が56.1%延びました。著者たちは「コードレビューがボトルネックになる」（訳）と書いています。だからファクトリーには、速いエージェントだけでは足りません。上で入れたチェックボックスのように、レビュアーの負担を減らすチェックが必要です。そのチェックがラインのどこにあるかは、次のレッスンで見ます。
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
                Microsoftの.NETチームのスティーブン・トーブは、エージェントを使って、数時間で9件のプルリクエストを出したことがあります。本人の見積もりでは、それで仲間に5〜9時間分のレビューの仕事が生まれました。1週間たっても3件は開いたままで、レビューが回ってこなかったことも理由の1つでした。「ボトルネックが移った」（訳）と書いています。
              </>
            }
          />
        </p>
      </Callout>
    </MotionConfig>
  );
}
