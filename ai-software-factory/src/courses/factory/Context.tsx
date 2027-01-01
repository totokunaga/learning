import { MotionConfig } from "motion/react";
import { RealPhotos } from "../../components/RealPhotos";
import { SceneFigure } from "../../components/scene/SceneFigure";
import { Callout, KeyTerms, Stage, Term } from "../../components/ui";
import { GLOSSARY } from "../../glossary";
import { T } from "../../i18n";
import { ContextWindow } from "./context/ContextWindow";
import { SpecSharpener } from "./context/SpecSharpener";
import { GUIDES } from "./context/guides.scene";
import { SESSIONS } from "./context/sessions.scene";
import "./Context.css";

export default function ContextLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <h2>
        <T en="The agent knows only what you give it" ja="エージェントは、渡されたことしか知らない" />
      </h2>
      <p>
        <T
          en={
            <>
              A new teammate picks up a lot without being told. They hear old arguments at lunch, and they ask when
              something is unclear. An agent starts every session with none of that. It has the{" "}
              <strong>spec</strong>, the files it can open, and what it learned in training. OpenAI's team built a
              product with agents for five months, and they write that what an agent cannot reach "effectively doesn't
              exist". A decision that lives only in a chat thread is a decision the agent does not know about.
            </>
          }
          ja={
            <>
              新しくチームに入った人は、教わらなくても多くのことを自然に覚えていきます。昼休みには昔の議論が耳に入りますし、わからないことがあれば質問もします。しかし、エージェントは毎回、そうした積み重ねが何もない状態から作業を始めます。手元にあるのは、
              <strong>仕様</strong>
              と、開けるファイルと、学習で身につけた知識だけです。5か月にわたってエージェントで製品を作ったOpenAIのチームも、エージェントの手が届かないものは存在しないのと同じだと書いています。つまり、チャットの中だけで決まったことを、エージェントは知らないままなのです。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              In a factory nobody sits beside the agent to answer questions. When the spec leaves something open, the
              agent picks an answer and keeps going. The answer may be sensible and still be wrong for you. A good
              spec closes those gaps before the work starts. It gives the rule in sentences that a test can check, it
              covers the edge cases, and it says what not to build. That last part matters in practice. Spotify runs
              an automatic judge on its agents' changes, and the judge most often objects to work that nobody asked
              for.
            </>
          }
          ja={
            <>
              ファクトリーには、エージェントの横で質問に答えてくれる人がいません。そのため、仕様に書かれていないことがあると、エージェントは自分で答えを1つ選んで先へ進みます。その答えは、もっともらしく見えても、あなたの望むものとは違うかもしれません。そこで、よい仕様では、作業を始める前にこうしたすき間を埋めておきます。テストで確かめられる文でルールを書き、境目のケースの扱いを決め、さらに、何を作らないかも書いておくのです。この最後の点は、実際の開発でも大切です。Spotifyはエージェントの変更を自動の審査にかけていますが、そこでいちばん多く止められるのは、頼まれていない作業です。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Sharpen the spec", ja: "仕様をはっきりさせる" }}
        hint={{
          en: "The spec has one sentence. Look at the behaviors marked as a guess, and then press a dashed sentence to add it. Which guess does each sentence remove? Add all four and watch the number of programs that fit.",
          ja: "仕様はまだ1文だけです。まず、「推測まかせ」になっている動作を見ましょう。次に、点線で囲まれた文を押して仕様に加えます。どの文を加えると、どの推測がなくなるでしょうか？最後は4つとも加えて、当てはまるプログラムの数がどう変わるかを見ましょう。",
        }}
      >
        <SpecSharpener />
      </Stage>
      <p>
        <T
          en={
            <>
              Each open question here has two possible answers, so each one doubles the number of programs that fit.
              Four open questions make 2 × 2 × 2 × 2 = 16 programs. All 16 obey the sentence you wrote, and only one is
              the program you want. The finished spec is the one that the factory in the "Build a small factory"
              lesson reads.
            </>
          }
          ja={
            <>
              ここで決まっていない点には、どれも答えが2通りあります。そのため、こうした点が1つ増えるたびに、当てはまるプログラムの数は2倍になり、4つあれば2 × 2 × 2 × 2 = 16通りになります。16通りはどれも、あなたの書いた1文を守っていますが、あなたがほしいのはそのうちの1つだけです。なお、完成した仕様は、「小さなファクトリーを作る」のレッスンで、ファクトリーが実際に読む仕様と同じものです。
            </>
          }
        />
      </p>

      <h2>
        <T en="Give the agent a short map" ja="エージェントには短い地図を渡す" />
      </h2>
      <p>
        <T
          en={
            <>
              Coding agents read a standing instruction file, often named <code>AGENTS.md</code>, at the start of every
              session. It is tempting to put everything the team knows in it. But a model can hold only a limited amount
              of text at once, counted in <Term def={GLOSSARY.token}>tokens</Term>. That limit is its{" "}
              <strong>context window</strong>. The instructions, every file the agent opens, and every test result share
              the same window. OpenAI's team advises giving the agent "a map, not a 1,000-page instruction manual". Their{" "}
              <code>AGENTS.md</code> is about 100 lines long, and it points into a <code>docs/</code> folder.
            </>
          }
          ja={
            <>
              コーディングエージェントは、作業を始めるたびに、
              <code>AGENTS.md</code>
              などの名前がついた指示ファイルを読みます。それなら、チームの知識を全部ここに書いておきたくなるでしょう。しかし、モデルが一度に持てる文章の量には限りがあります。この量は
              <Term def={GLOSSARY.token}>トークン</Term>
              という単位で数え、その上限を
              <strong>コンテキストウィンドウ</strong>
              と呼びます。指示も、開いたファイルも、テストの結果も、すべて同じウィンドウを分け合います。そこでOpenAIのチームは、エージェントには1,000ページの説明書ではなく、地図を渡すように勧めています。実際、このチームの
              <code>AGENTS.md</code>は約100行で、詳しい内容については<code>docs/</code>
              フォルダの文書を案内するだけになっています。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "What fills the context", ja: "コンテキストを埋めるもの" }}
        hint={{
          en: "Press Next step eight times with the huge file loaded, and watch what happens to the first steps. Then switch to the short map and compare. Try another task too.",
          ja: "まずは巨大なファイルのままで、「次のステップ」を8回押しましょう。最初のほうのステップはどうなるでしょうか？次に、「短い地図」に切り替えて結果を比べます。ほかの作業でも試してみましょう。",
        }}
      >
        <ContextWindow />
      </Stage>
      <RealPhotos ids={["hamilton-listing"]} />
      <Callout kind="idea">
        <p>
          <T
            en={
              <>
                A check can carry instructions too. OpenAI's team wrote its own linters, which are programs that scan code
                for broken rules, and each error message says how to fix the problem. The agent reads that advice only
                when it breaks the rule, so the advice takes no room the rest of the time.
              </>
            }
            ja={
              <>
                チェックに指示を持たせることもできます。たとえばOpenAIのチームは、コードのルール違反を探すプログラム（リンター）を自分たちで作り、どのエラーメッセージにも直し方を書きました。エージェントがその説明を読むのはルールを破ったときだけなので、それ以外のときはコンテキストの場所を取りません。
              </>
            }
          />
        </p>
      </Callout>

      <h2>
        <T en="Guides before, sensors after" ja="前にガイド、後にセンサー" />
      </h2>
      <p>
        <T
          en={
            <>
              Birgitta Boeckeler, writing on Martin Fowler's site in 2026, sorts the tools around an agent into two
              groups. <strong>Guides</strong> steer it before it acts. The spec and <code>AGENTS.md</code> are guides.{" "}
              <strong>Sensors</strong> check what it did afterward. Tests, linters, and reviewers are sensors. With guides
              alone, nobody finds out whether the agent followed them. With sensors alone, the agent has to fail a check
              to learn each rule, and every failure costs another attempt. The next lesson, "Proving the code works", is
              about sensors.
            </>
          }
          ja={
            <>
              Birgitta Boeckelerは2026年に、マーティン・ファウラーのサイトに載せた記事で、エージェントのまわりの道具を2つに分けました。1つ目の
              <strong>ガイド</strong>
              は、エージェントが動く前に進む方向を示すもので、仕様や<code>AGENTS.md</code>がこれにあたります。2つ目の
              <strong>センサー</strong>
              は、エージェントが動いた後に結果を調べるもので、テスト、リンター、レビュアーがあてはまります。ガイドだけでは、エージェントが本当に守ったかどうかがわかりません。一方、センサーだけでは、エージェントはチェックに落ちるまでルールを知ることができず、しかも落ちるたびに試行が1回増えます。次の「コードが動くことを確かめる」のレッスンでは、このうちセンサーを詳しく見ていきます。
            </>
          }
        />
      </p>
      <SceneFigure scene={GUIDES} />
      <KeyTerms
        terms={[
          {
            term: { en: "Spec", ja: "仕様" },
            def: {
              en: "A written description of what the software must do, how to tell that it does, and what is left out.",
              ja: "ソフトウェアが何をするのか、それができているかをどう確かめるのか、そして何を作らないのかを書いた文書です。",
            },
          },
          {
            term: { en: "Context", ja: "コンテキスト" },
            def: {
              en: "All the text the model can see right now, including the instructions, opened files, and results. The context window is the most it can hold.",
              ja: "指示、開いたファイル、実行結果など、モデルがいま見ている文章のすべてです。また、その量の上限をコンテキストウィンドウと呼びます。",
            },
          },
          {
            term: { en: "Guide", ja: "ガイド" },
            def: {
              en: "Anything that steers the agent before it acts, such as a spec, an AGENTS.md file, or a how-to document.",
              ja: "仕様、AGENTS.md、手順書のように、エージェントが動く前に進む方向を示すものです。",
            },
          },
          {
            term: { en: "Sensor", ja: "センサー" },
            def: {
              en: "Anything that checks the result after the agent acts. A test or a linter gives the same answer every time and costs little. A sensor that asks a model costs more, and its answers can vary.",
              ja: "エージェントが動いた後に結果を調べるものです。テストやリンターは毎回同じ答えを出し、費用もわずかです。一方、モデルに判断させるセンサーは費用が高くなり、答えも毎回同じとは限りません。",
            },
          },
        ]}
      />

      <h2>
        <T en="One task per session" ja="1回のセッションで作業は1つ" />
      </h2>
      <p>
        <T
          en={
            <>
              A big feature does not fit in one session, and the next session remembers nothing. In 2025 Anthropic
              described what went wrong when its agents worked on one app across many sessions. They tried to do too much
              at once, they declared the job done early, and they marked features as done without testing them as a user
              would. The fixes were simple. The agent gets a list of features that all start as failing. It takes one
              feature per session, commits after each step, and writes down where it stopped in a progress file. The next
              session starts by reading that file.
            </>
          }
          ja={
            <>
              大きな機能は1回のセッションには収まりません。しかも、次のセッションは、前のセッションのことを何も覚えていません。Anthropicは2025年に、多くのセッションをまたいでエージェントに1つのアプリを作らせたとき、何がうまくいかなかったかを報告しました。エージェントは、一度に多くのことをやろうとしすぎたり、早すぎる段階で完成を宣言したり、利用者と同じ使い方で試さないまま機能を「完了」にしたりしたのです。とはいえ、対策は単純でした。まず、すべてが「未達成」で始まる機能の一覧をエージェントに渡します。エージェントは、1回のセッションで1つの機能だけに取り組み、1歩進むごとにコミットし、どこまで進んだかを進捗ファイルに書いておきます。そして次のセッションは、このファイルを読むことから始めます。
            </>
          }
        />
      </p>
      <SceneFigure scene={SESSIONS} />
      <pre className="ctx-progress">
        <T
          en={
            <>
              progress.md{"\n"}
              <b>done</b>{"     refuse a booking that overlaps another\n"}
              <b>done</b>{"     allow a booking that starts when another ends\n"}
              <b>next</b>{"     refuse a booking that ends before it starts\n"}
              <b>failing</b>{"  show free rooms in the calendar"}
            </>
          }
          ja={
            <>
              progress.md{"\n"}
              <b>完了</b>{"　　ほかの予約と重なる予約を断る\n"}
              <b>完了</b>{"　　ほかの予約が終わる時刻に始まる予約を認める\n"}
              <b>次</b>{"　　　開始より前に終わる予約を断る\n"}
              <b>未達成</b>{"　空いている部屋をカレンダーに表示する"}
            </>
          }
        />
      </pre>
    </MotionConfig>
  );
}
