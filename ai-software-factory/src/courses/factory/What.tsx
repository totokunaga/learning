import { MotionConfig } from "motion/react";
import { Callout, KeyTerms, Stage, Term } from "../../components/ui";
import { RealPhotos } from "../../components/RealPhotos";
import { GLOSSARY } from "../../glossary";
import { T } from "../../i18n";
import { Levels } from "./what/Levels";
import { Accounts } from "./what/Accounts";
import "./What.css";

export default function WhatLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <h2>
        <T en="A line that turns a goal into software" ja="ゴールをソフトウェアに変えるライン" />
      </h2>
      <p>
        <T
          en={
            <>
              Imagine an app for booking meeting rooms. Someone asks for one rule, "a room holds one meeting at a time".
              On most teams, a developer writes the code for it, and a teammate reads that code before customers get it.
              In an <strong>AI software factory</strong>, an AI <Term def={GLOSSARY.agent}>agent</Term> writes the code
              and automatic checks test it. People still have work to do. They wrote the rule, they built the checks,
              and they look at the cases that the checks cannot settle.
            </>
          }
          ja={
            <>
              会議室を予約するアプリを思い浮かべてください。だれかが「1つの部屋で同時に開ける会議は1つだけ」というルールを頼みます。ふつうのチームでは、開発者がそのコードを書き、公開する前に仲間が読んで確かめます。
              <strong>AIソフトウェアファクトリー</strong>では、AIの
              <Term def={GLOSSARY.agent}>エージェント</Term>
              がコードを書き、自動チェックが確かめます。人の仕事がなくなるわけではありません。ルールを決めたのも、チェックを作ったのも人です。チェックでは決められないものを判断するのも人です。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Nobody owns the term, and people use it for different things. This course uses a working definition. An AI
              software factory is a repeatable line that turns a written goal into running software. Agents do the
              building. Automatic checks decide whether the work is good enough. People set the goals, build the checks,
              and handle what the checks cannot settle.
            </>
          }
          ja={
            <>
              この言葉に公式の定義はなく、人によって意味が違います。そこでこのコースでは、次の定義を使います。AIソフトウェアファクトリーとは、書かれたゴールを動くソフトウェアに変える、くり返し使えるラインです。作るのはエージェントです。出来が十分かどうかは自動チェックが決めます。人はゴールを決め、チェックを作り、チェックでは決められないことを引き受けます。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              The word "line" is the part that makes it a factory. If you ask a chatbot for some code once, you have
              some code. A factory sends every request through the same steps in the same order. When the team improves a
              step, every later request gets the better step.
            </>
          }
          ja={
            <>
              ファクトリーとよべるかどうかは、「ライン」があるかどうかで決まります。チャットでAIに1回コードを頼んでも、手に入るのはそのコードだけです。ファクトリーでは、どの依頼も同じ工程を同じ順番で通ります。だから1つの工程を良くすれば、そのあとの依頼すべてに効きます。
            </>
          }
        />
      </p>
      <KeyTerms
        terms={[
          {
            term: { en: "Coding agent", ja: "コーディングエージェント" },
            def: {
              en: "An agent whose job is code. It reads files, edits them, runs tests, and tries again when a test fails.",
              ja: "コードを書くエージェントです。ファイルを読み、書きかえ、テストを動かし、失敗したらやり直します。",
            },
          },
          {
            term: { en: "Spec", ja: "仕様" },
            def: {
              en: "Short for specification. A written description of what the software must do, with examples.",
              ja: "ソフトウェアが何をしなければならないかを、例をつけて書いたものです。",
            },
          },
          {
            term: { en: "Automatic check", ja: "自動チェック" },
            def: {
              en: "A program that tests the work and says pass or fail with no person involved, such as a test of the booking rule.",
              ja: "人の手を借りずに出来を調べ、合格か不合格かを答えるプログラムです。予約のルールを確かめるテストがその例です。",
            },
          },
          {
            term: { en: "Harness", ja: "ハーネス" },
            def: {
              en: "Everything around the AI model that lets it do the job. It gives the model tools, instructions, and checks, and starts it again when there is more to do.",
              ja: "AIモデルに仕事をさせるために、モデルのまわりに置くしくみ全体です。道具、指示、チェックを与え、仕事が残っていればモデルをもう一度動かします。",
            },
          },
          {
            term: { en: "Lights-off factory, dark factory", ja: "無人ファクトリー、ダークファクトリー" },
            def: {
              en: "A software factory in which no person reads the code. It is one kind of factory, and the most disputed kind.",
              ja: "コードを人が読まないソフトウェアファクトリーです。ファクトリーの一種で、いちばん意見が分かれるものです。",
            },
          },
        ]}
      />

      <h2>
        <T en="How much of the work do you hand over?" ja="仕事をどこまで任せるか" />
      </h2>
      <p>
        <T
          en={
            <>
              You can hand over a little of the work or almost all of it. In January 2026 Dan Shapiro, who runs a company
              called Glowforge, described six levels, numbered 0 to 5. He took the idea from the levels of driving
              automation, which go from an ordinary car to one that drives itself. The levels are one person's
              description of the companies he has seen. They do not come from a study.
            </>
          }
          ja={
            <>
              AIに任せる量は、少しだけのこともあれば、ほとんど全部のこともあります。2026年1月、Glowforgeという会社を経営するダン・シャピロは、これを0から5までの6つのレベルに分けました。ふつうの車から自動で走る車までを分ける、自動運転のレベルにならったものです。これは、シャピロが自分の見てきた会社をもとに書いたもので、調査や研究の結果ではありません。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Who is still in the building?", ja: "工場に残っているのはだれ？" }}
        hint={{
          en: "Drag the slider from 0 to 5. A room has its light on while a person works in it. Which light goes out first, and which one stays on?",
          ja: "スライダーを0から5まで動かしましょう。人が働いている部屋には明かりがつきます。最初に消える明かりはどれで、最後まで残るのはどれでしょう？",
        }}
      >
        <Levels />
      </Stage>
      <p>
        <T
          en={
            <>
              Shapiro uses the word "factory" only for level 5. The working definition above is wider. It covers levels 4
              and 5. It also covers level 3, if automatic checks do most of the judging and a person takes the last look.
              What it leaves out is a person typing code with an AI beside them. The three rooms and the short names of the
              levels are this course's way of drawing his text.
            </>
          }
          ja={
            <>
              シャピロが「ファクトリー」とよぶのはレベル5だけです。このコースの定義はもう少し広く、レベル4と5が入ります。レベル3も、判定のほとんどを自動チェックが行い、人が最後に目を通すだけなら入ります。人がAIを横に置いて自分でコードを打つやり方は、入りません。なお、3つの部屋の図とレベルの短い名前は、シャピロの文章をもとにこのコースでつけたものです。
            </>
          }
        />
      </p>
      <Callout kind="idea">
        <p>
          <T
            en={
              <>
                In this course, a level describes one kind of work, not a whole company. The same team can fix spelling
                mistakes at level 4 and change its login code at level 2.
              </>
            }
            ja={
              <>
                このコースでは、レベルは会社全体ではなく、仕事の種類ごとに決まると考えます。同じチームが、誤字の修正はレベル4で、ログインのコードはレベル2で進めてもかまいません。
              </>
            }
          />
        </p>
      </Callout>

      <h2>
        <T en="Where the accounts disagree" ja="説明が食いちがうところ" />
      </h2>
      <p>
        <T
          en={
            <>
              Many people wrote about software factories in 2026. Compare four of them. StrongDM and Larson describe
              their own work, and Shapiro describes other teams. HumanLayer tried a factory and then argued against one
              kind of it.
            </>
          }
          ja={
            <>
              2026年には、多くの人がソフトウェアファクトリーについて書きました。そのうち4つを比べてみましょう。StrongDMとラーソンは自分たちの仕事について、シャピロはほかのチームについて書いています。HumanLayerは自分で試したうえで、ある種類のファクトリーに反対しています。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Four accounts of a software factory", ja: "ソフトウェアファクトリーの4つの説明" }}
        hint={{
          en: "Pick each account in turn. Follow its steps and look for the person. Then read down the columns of the table.",
          ja: "4つの説明を順に選び、手順をたどって人がどこにいるかを探しましょう。そのあと、下の表を縦に見比べます。",
        }}
      >
        <Accounts />
      </Stage>
      <p>
        <T
          en={
            <>
              All four let agents write the code. They disagree about whether a person still reads it. StrongDM forbids
              reading. HumanLayer worked without reading from July 2025. In November, after about the third serious
              problem, the team decided to rewrite the code, and a cofounder spent two weeks doing it by hand. Each of
              these is one company's report about itself, and both companies sell software. Neither ran a controlled
              comparison. The studies are in the "Should you build one?" lesson.
            </>
          }
          ja={
            <>
              どの説明でも、コードを書くのはエージェントです。意見が分かれるのは、人がコードを読み続けるかどうかです。StrongDMは読むことを禁じています。HumanLayerは2025年7月から、読まずに進めるやり方を試しました。しかし11月、3回目くらいの深刻な問題のあとで書き直しを決め、共同創業者が2週間かけて手で書き直しました。どちらも会社が自分たちについて報告したもので、どちらの会社もソフトウェアを売っています。条件をそろえた比較実験ではありません。研究の結果は「作るべきかどうか」のレッスンで見ます。
            </>
          }
        />
      </p>

      <h2>
        <T en="An old name with a new meaning" ja="古い名前、新しい意味" />
      </h2>
      <p>
        <T
          en={
            <>
              Software factories are older than AI. Wikipedia names Hitachi as the first company to use the term, for
              Hitachi Software Works in 1969. The American company SDC followed in 1975, then NEC, Toshiba, and Fujitsu.
              HumanLayer's article traces the term to a NATO conference in 1968 instead. The Wikipedia article carries a
              notice about missing citations, so the first use is not settled. In those factories people wrote the
              software and followed a standard process, like workers on a car line. In an AI software factory, agents do
              the building.
            </>
          }
          ja={
            <>
              ソフトウェアファクトリーという言葉は、AIより前からありました。Wikipediaは、最初にこの言葉を使った会社を日立製作所としています。1969年にできた「ソフトウェア工場」です。1975年にはアメリカのSDCが続き、そのあとにNEC、東芝、富士通が続きました。一方HumanLayerの記事は、1968年のNATOの会議が始まりだとしています。Wikipediaの記事には出典が足りないという注意書きがあり、最初の使用例ははっきりしていません。当時のファクトリーでソフトウェアを書いていたのは人です。車の組み立てラインの作業員のように、決まった手順に従って働いていました。AIソフトウェアファクトリーでは、作るのはエージェントです。
            </>
          }
        />
      </p>
      <RealPhotos ids={["ford-1913", "fanuc-welding"]} />
      <Callout kind="fact">
        <p>
          <T
            en={
              <>
                The "dark" in dark factory is about lights. Shapiro took the name from a Fanuc plant that is staffed by
                robots. He writes, "It's dark, because it's a place where humans are neither needed nor welcome."
              </>
            }
            ja={
              <>
                ダークファクトリーの「ダーク」は、明かりがついていないという意味です。シャピロは、ロボットが働くファナックの工場からこの名前を取りました。「暗いのは、人が必要とされず、歓迎もされない場所だからだ」（訳）と書いています。
              </>
            }
          />
        </p>
      </Callout>
    </MotionConfig>
  );
}
