import { MotionConfig } from "motion/react";
import { Callout, KeyTerms, Stage } from "../../components/ui";
import { RealPhotos } from "../../components/RealPhotos";
import { T } from "../../i18n";
import { Router } from "./people/Router";
import { Trifecta } from "./people/Trifecta";
import "./People.css";

export default function PeopleLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <h2>
        <T en="Four jobs for people" ja="人に残る4つの仕事" />
      </h2>
      <p>
        <T
          en={
            <>
              In a factory, agents build and checks judge. Four jobs stay with people. People <strong>set the goal</strong>,
              such as "a room holds one meeting at a time". They <strong>build the checks</strong>, because an agent that
              misread the goal will write tests with the same misreading. They <strong>settle what the checks cannot</strong>,
              such as whether a new screen is confusing. And a person <strong>owns the result</strong>. When the app books
              two teams into one room, somebody has to tell them what happened and put it right.
            </>
          }
          ja={
            <>
              ファクトリーでは、エージェントが作り、チェックが判定します。それでも、4つの仕事は人に残ります。1つ目は<strong>ゴールを決める</strong>ことです。たとえば「1つの会議室で同時に開ける会議は1つだけ」と決めます。2つ目は<strong>チェックを作る</strong>ことです。ゴールを読みちがえたエージェントは、同じ読みちがいをしたテストを書いてしまうからです。3つ目は、新しい画面がわかりにくくないかなど、<strong>チェックでは決められないことを決める</strong>ことです。4つ目は<strong>結果に責任を持つ</strong>ことです。1つの部屋に2つのチームの予約が入ってしまったら、だれかが事情を説明し、直さなければなりません。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Agents can help with the first three. An agent can draft a spec or a test, and a person then decides whether
              it says the right thing. The fourth job cannot be handed over. The programmer Simon Willison wrote on his
              blog in May 2026: "Claude Code does not have a professional reputation! It can't take accountability for what
              it's done."
            </>
          }
          ja={
            <>
              はじめの3つは、エージェントにも手伝えます。仕様やテストの下書きはエージェントに任せ、それが正しい内容かどうかを人が決めればよいのです。でも、4つ目は任せられません。プログラマーのSimon Willisonは、2026年5月のブログで「Claude Codeには、仕事で築いた評判というものがない。自分のしたことに責任を取れない」と書いています。
            </>
          }
        />
      </p>

      <h2>
        <T en="Which changes need a person" ja="人が見るべき変更はどれか" />
      </h2>
      <p>
        <T
          en={
            <>
              People cannot read everything a factory makes. A Harvard working paper from December 2026 studied 655 firms
              as they adopted coding agents. Merged pull requests rose 26.0%, but the time from asking for a review to
              merging rose 56.1%. The study compares firms that chose when to adopt, so it is weaker evidence than an
              experiment, and we found no sign of peer review yet.
            </>
          }
          ja={
            <>
              ファクトリーが作るものを、人がすべて読むことはできません。ハーバード大学の研究者が2026年12月に公開した論文は、コーディングエージェントを導入した655社を調べています。マージされたプルリクエストは26.0%増えましたが、レビューを頼んでからマージされるまでの時間も56.1%延びました。導入の時期は各社が自分で決めているので、実験ほど強い証拠ではありません。査読（ほかの研究者による審査）を受けた形跡も、まだ見つかっていません。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Companies answer this differently. StrongDM's rule is "Code must not be reviewed by humans". At Stripe, people
              review every change. This lesson shows a way between the two, which is to give each change as much review as its risk needs.
              Ask two questions. If this change is wrong, how much harm does it do before you can undo it? And if it is
              wrong, would a check notice?
            </>
          }
          ja={
            <>
              どうするかは会社によってちがいます。StrongDMは「コードを人がレビューしてはならない」と決めています。Stripeでは、すべての変更を人がレビューします。このレッスンで見るのはその中間で、リスクに見合った分だけレビューするやり方です。考えることは2つあります。その変更がまちがっていたら、元に戻すまでにどれだけの害が出るでしょうか。そして、まちがっていたら、チェックが気づいてくれるでしょうか。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Who looks at this change?", ja: "この変更はだれが見る？" }}
        hint={{
          en: "Every change here has already passed the checks. Pick an example, and see where it goes. Then start from \"Allow back-to-back bookings\" and switch one property at a time. Which single switch sends it to a specialist?",
          ja: "ここに来る変更は、どれもチェックに合格しています。例を選んで、行き先を見てみましょう。次に「連続した予約を許可」に戻し、性質を1つずつ切り替えてみましょう。1つ変えただけで専門の担当者に行くのは、どれでしょうか。",
        }}
      >
        <Router />
      </Stage>
      <p>
        <T
          en={
            <>
              The factory in the "Build a small factory" lesson knows only two risks, low and high. It merges low-risk
              changes and hands every high-risk change to a person. The rules above split that second group in two, because
              a change to the payment code needs a reader who knows payments, and not only a second pair of eyes.
            </>
          }
          ja={
            <>
              「小さなファクトリーを作る」のレッスンのファクトリーは、リスクを低と高の2つにしか分けません。低リスクの変更はマージし、高リスクの変更はすべて人に引き継ぎます。上のルールは、その高リスクをさらに2つに分けたものです。支払いのコードを変えるなら、だれかがもう一度見るだけでは足りず、支払いに詳しい人が読む必要があるからです。
            </>
          }
        />
      </p>
      <Callout kind="idea">
        <p>
          <T
            en={
              <>
                Write the rules as ordinary code that looks at the change itself, such as which folders it edits and how
                many lines. Do not ask the agent whether its own change is risky. An agent that missed a problem will also
                miss that the problem is risky.
              </>
            }
            ja={
              <>
                ルールは、どのフォルダを変えたか、何行変えたかなど、変更そのものを調べるふつうのコードで書きます。「この変更は危険ですか」と、作った本人のエージェントに聞いてはいけません。問題を見落としたエージェントは、その危険も見落とすからです。
              </>
            }
          />
        </p>
      </Callout>
      <RealPhotos ids={["control-room"]} />

      <h2>
        <T en="What an agent must never have all at once" ja="エージェントに同時に持たせてはいけないもの" />
      </h2>
      <p>
        <T
          en={
            <>
              A review looks at finished code. An agent can also do harm while it works, because it reads files and runs
              commands. One danger is <strong>prompt injection</strong>, which is an instruction that a stranger hides in
              text the agent will read. A model receives its orders and its reading as one stream of text, so it cannot
              reliably tell which words come from you. Willison names three powers that are safe apart and dangerous
              together. He calls them the <strong>lethal trifecta</strong>: private data, untrusted content, and a way to
              send data out.
            </>
          }
          ja={
            <>
              レビューで見るのは、できあがったコードです。でもエージェントは、ファイルを読んだりコマンドを動かしたりするので、作業の途中でも害を出すことがあります。その1つが<strong>プロンプトインジェクション</strong>です。エージェントが読む文章の中に、他人が指示を紛れこませる攻撃です。モデルは、あなたの指示も読んだ資料も、ひと続きの文章として受け取ります。だから、どれがあなたの言葉なのかを確実には見分けられません。Willisonは、そろうと危険になる3つの力を挙げ、<strong>「死の三要素」（lethal trifecta）</strong>とよびました。非公開データ、信頼できない内容、外に送る手段の3つです。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "One message, three powers", ja: "1通のメッセージと3つの力" }}
        hint={{
          en: "The agent answers messages from the app's users, and it starts with all three powers. Send the message and watch the list leak. Then remove one power and see where the attack stops. Read what each removal costs you.",
          ja: "このエージェントは、アプリの利用者から届くメッセージに対応します。はじめは3つの力をすべて持っています。メッセージを送って、一覧が漏れる様子を見てみましょう。次に力を1つなくし、攻撃がどこで止まるかを見ます。なくすと何が不便になるかも読んでみましょう。",
        }}
      >
        <Trifecta />
      </Stage>
      <p>
        <T
          en={
            <>
              Removing one power stops this leak, but not every trick. A stranger's message can still talk the agent into
              writing bad code, so the checks and the review rules stay. Two habits from Stripe's description of its own
              factory make the harm smaller. Each run works on its own isolated machine, with no access to{" "}
              <strong>production</strong>, the live system that customers use. And although Stripe has nearly 500 tools, a run gets
              only a small set of them. An agent cannot misuse a tool it does not have.
            </>
          }
          ja={
            <>
              力を1つなくせば、この漏えいは防げます。でも、すべての攻撃を防げるわけではありません。他人のメッセージにだまされて、悪いコードを書くことはまだありえます。だから、チェックもレビューのルールも必要です。Stripeが自社のファクトリーについて書いた記事には、害を小さくする習慣が2つ出てきます。1つ目は、作業ごとに切り離されたマシンを使い、お客さんが実際に使っている<strong>本番環境</strong>にはつながせないことです。2つ目は、道具をしぼることです。Stripeには500近い道具がありますが、1回の作業に渡すのはそのうちのわずかです。持っていない道具は、まちがって使うこともありません。
            </>
          }
        />
      </p>
      <Callout kind="fact">
        <p>
          <T
            en={
              <>
                A way to send data out is easy to miss. Permission to open web pages is enough, because the address can
                carry the data. A request for <code>stranger.example/?guest=aya</code> tells the stranger one guest's name,
                even if the page does not exist.
              </>
            }
            ja={
              <>
                外に送る手段は、見落としやすいものです。Webページを開けるだけでも、データは送れます。アドレスにデータを入れられるからです。
                <code>stranger.example/?guest=aya</code>
                を開こうとするだけで、たとえそのページがなくても、参加者の名前が1つ相手に伝わります。
              </>
            }
          />
        </p>
      </Callout>
      <KeyTerms
        terms={[
          {
            term: { en: "Rollback", ja: "ロールバック" },
            def: {
              en: "Going back to the previous version of the software after a bad change. It brings the old code back, but not data that the bad version deleted.",
              ja: "悪い変更のあとで、ソフトウェアを1つ前の版に戻すことです。コードは元に戻りますが、悪い版が消してしまったデータは戻りません。",
            },
          },
          {
            term: { en: "Production", ja: "本番環境" },
            def: {
              en: "The live system that real users depend on, with their real data.",
              ja: "本物の利用者が、本物のデータで使っているシステムです。",
            },
          },
          {
            term: { en: "Prompt injection", ja: "プロンプトインジェクション" },
            def: {
              en: "An attack that hides an instruction in text an agent will read, such as a customer message or a web page.",
              ja: "お客さんのメッセージやWebページなど、エージェントが読む文章に指示を紛れこませる攻撃です。",
            },
          },
          {
            term: { en: "Lethal trifecta", ja: "死の三要素（lethal trifecta）" },
            def: {
              en: "Private data, untrusted content, and a way to send data out, all in the hands of one agent. Simon Willison named it in June 2025.",
              ja: "1つのエージェントが、非公開データ、信頼できない内容、外に送る手段の3つをすべて持っている状態です。Simon Willisonが2025年6月に名づけました。",
            },
          },
        ]}
      />
    </MotionConfig>
  );
}
