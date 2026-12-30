import { MotionConfig } from "motion/react";
import { RealPhotos } from "../../components/RealPhotos";
import { Callout, KeyTerms, Stage, Term } from "../../components/ui";
import { GLOSSARY } from "../../glossary";
import { T } from "../../i18n";
import { BuildOrder } from "./build/BuildOrder";
import { FileExplorer } from "./build/FileExplorer";
import { Walkthrough } from "./build/Walkthrough";
import "./Build.css";

export default function BuildLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <h2>
        <T en="A factory you can run" ja="実際に動くファクトリー" />
      </h2>
      <p>
        <T
          en={
            <>
              This course comes with a small factory in its <code>example/</code> folder. It reads the booking spec, has
              Claude Code write <code>canBook</code>, runs two gates on the result, and either finishes, tries again, or
              calls a person. You can run it from the course's folder. The first command below uses a scripted agent and
              is free. The second one starts Claude Code, so it needs an account and costs money. Both need Bun and Node 25
              or later.
            </>
          }
          ja={
            <>
              このコースの<code>example/</code>
              フォルダには、小さなファクトリーが入っています。このファクトリーは、予約の仕様を読み、Claude Codeに<code>canBook</code>
              を書かせ、できたコードを2つのゲートにかけます。そして、その結果に応じて、そのまま終わるか、やり直すか、人を呼びます。コースのフォルダから、実際に動かすこともできます。下の1つ目のコマンドは、台本どおりに動くエージェントを使うので無料です。一方、2つ目はClaude Codeを起動するので、アカウントが必要で、料金もかかります。どちらの場合も、BunとNode 25以降が必要です。
            </>
          }
        />
      </p>
      <pre className="bld-command mono">
        {"bun example/run.ts --dry-run  "}
        <span className="why">
          <T en="# scripted agent, free" ja="# 台本のエージェント、無料" />
        </span>
        {"\nbun example/run.ts            "}
        <span className="why">
          <T en="# Claude Code, costs money" ja="# Claude Code、有料" />
        </span>
      </pre>
      <Stage
        title={{ en: "Read the factory's files", ja: "ファクトリーのファイルを読む" }}
        hint={{
          en: "These are the real files. Start at the top and open them in order. Press a numbered note to jump to its line. When you reach gates.ts and claude.ts, look for what keeps the agent and its code locked in.",
          ja: "ここに出るのは本物のファイルです。上から順に開いていきましょう。番号のついた説明を押すと、その行に移動します。gates.tsとclaude.tsまで来たら、エージェントとそのコードを閉じこめている仕組みを探してみましょう。",
        }}
      >
        <FileExplorer />
      </Stage>
      <p>
        <T
          en={
            <>
              Two things here come from outside and cannot be trusted, the agent and the code it writes. So each one gets
              its own <Term def={GLOSSARY.sandbox}>sandbox</Term>. The agent works in a temporary folder that holds the
              starting code and the visible tests. It has three file tools and no shell, and it cannot open files outside
              that folder. We asked it to read the holdout, and the tool refused. Its code runs later in a second process,
              with a time limit and without your keys. Node's documentation calls <code className="bld-flag">--permission</code> a seat belt,
              and says that it does not protect against malicious code. For work on a real repository, run both parts in a
              container or a virtual machine.
            </>
          }
          ja={
            <>
              このファクトリーには、外から来る、信頼できないものが2つあります。エージェントと、エージェントが書いたコードです。そこで、それぞれに専用の
              <Term def={GLOSSARY.sandbox}>サンドボックス</Term>
              を用意します。エージェントが働くのは、出発点のコードと見えるテストだけが入った一時フォルダの中です。使える道具はファイル用の3つだけで、シェルはなく、フォルダの外のファイルも開けません。実際に、隠しシナリオを読むように頼んでみたところ、道具に拒否されました。一方、エージェントが書いたコードは、そのあと、時間制限つきの別のプロセスで動かし、あなたの鍵も渡しません。ただし、Nodeの公式文書は、ここで使っている
              <code className="bld-flag">--permission</code>
              について、シートベルトのようなもので、悪意のあるコードからは守れないとしています。そのため、本物のリポジトリで使うときは、エージェントもコードも、コンテナか仮想マシンの中で動かしましょう。
            </>
          }
        />
      </p>
      <KeyTerms
        terms={[
          {
            term: { en: "Headless run", ja: "ヘッドレス実行" },
            def: {
              en: "Starting an agent from a script, with nobody at the keyboard. In Claude Code the command is claude -p.",
              ja: "人がキーボードの前にいない状態で、スクリプトからエージェントを動かすことです。Claude Codeでは、claude -pというコマンドを使います。",
            },
          },
          {
            term: { en: "Untrusted code", ja: "信頼できないコード" },
            def: {
              en: "Code that nobody has checked. Run it where it cannot reach your keys, your files, or the network.",
              ja: "まだだれも確かめていないコードです。そのため、あなたの鍵、ファイル、ネットワークに手が届かない場所で動かします。",
            },
          },
          {
            term: { en: "Open and sealed gates", ja: "openとsealedのゲート" },
            def: {
              en: "An open gate tells the agent what went wrong. A sealed gate says only that the code failed.",
              ja: "openのゲートは、何が間違っていたかをエージェントに伝えます。一方、sealedのゲートは、不合格だったことだけを伝えます。",
            },
          },
        ]}
      />

      <h2>
        <T en="Watch the loop" ja="ループの動きを見る" />
      </h2>
      <p>
        <T
          en={
            <>
              A web page cannot start Claude Code. So the agent in the next demo is a script that hands in versions we
              prepared. Everything around it is the real thing. The page runs the same <code>runFactory</code> function as
              the command line, on the same visible tests and the same holdout.
            </>
          }
          ja={
            <>
              Webページからは、Claude Codeを起動できません。そこで次のデモでは、用意しておいたバージョンを順に出すだけの台本を、エージェントの代わりに使います。ただし、それ以外はすべて本物です。このページは、コマンドラインと同じ
              <code>runFactory</code>関数を、同じ見えるテストと同じ隠しシナリオで動かしています。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Step through a run", ja: "実行を1歩ずつ見る" }}
        hint={{
          en: "Press Next event until the end. When the holdout fails, compare what a person can see with what the agent is told. Then try the other three stories. How does each one end?",
          ja: "まず、「次の出来事」を最後まで押していきましょう。隠しシナリオで不合格になったら、人には見えることと、エージェントに伝わることを比べます。次に、ほかの3つの筋書きも試しましょう。それぞれ、どのように終わるでしょうか？",
        }}
      >
        <Walkthrough />
      </Stage>
      <p>
        <T
          en={
            <>
              We also ran the factory once with the real Claude Code, on December 30, 2026, using the model Claude Opus
              5.6. Its first version passed both gates. The run took 11 seconds and 13,846 tokens, and Claude Code
              estimated the cost at 4 cents. The full output is the last file in the explorer above. One run on a rule
              this small shows that the parts work together. It does not show how often an agent gets things right. The spec
              helped too, because it had already answered the four questions from the "Specs and context" lesson.
            </>
          }
          ja={
            <>
              このファクトリーは、2026年12月30日に、本物のClaude Codeでも1回だけ動かしてみました。使ったモデルはClaude Opus 5.6です。すると、最初のバージョンがそのまま2つのゲートに合格しました。かかった時間は11秒、トークンは13,846、費用はClaude Codeの見積もりで約4セントでした。出力の全文は、上のファイル一覧の最後にあります。ただし、これほど小さなルールで1回動かしただけでは、部品がうまくつながることはわかっても、エージェントがどのくらいの割合で正解するかはわかりません。また、合格したのは仕様のおかげでもあります。「仕様とコンテキスト」のレッスンに出てきた4つの問いに、初めから答えてあったからです。
            </>
          }
        />
      </p>
      <Callout kind="idea">
        <p>
          <T
            en={
              <>
                Test the factory itself with bad code. Feed it a version you know is wrong and check that a gate stops it.
                If a gate never fails anything, you cannot tell whether it works. The example's own tests do this with an
                endless loop, a syntax error, and code that tries to write a file.
              </>
            }
            ja={
              <>
                ファクトリー自体も、悪いコードを使って試しましょう。間違っているとわかっているバージョンをわざと入れて、ゲートがそれを止めるかどうかを確かめます。一度も不合格を出さないゲートでは、働いているのかどうかがわからないからです。この例に付いているテストでも、無限ループ、文法の間違い、ファイルに書き込もうとするコードを入れて、ゲートを確かめています。
              </>
            }
          />
        </p>
      </Callout>

      <h2>
        <T en="Build it one part at a time" ja="部品を1つずつ加える" />
      </h2>
      <p>
        <T
          en={
            <>
              You do not need every part on the first day. Start with one kind of small task, one agent, and the tests you
              already have, and run it by hand. Add the next part when you have seen the trouble that it stops, or when
              that trouble would be too expensive to see even once. Limits and a closed room belong to the second group.
              Have both before you leave a run alone overnight.
            </>
          }
          ja={
            <>
              初日からすべての部品をそろえる必要はありません。まずは、小さな作業を1種類、エージェントを1つ、そしていまあるテストだけで始め、自分の手で動かします。その後、問題が実際に起きるのを見たら、それを防ぐ部品を加えていきます。ただし、一度起きるだけでも損失が大きすぎる問題については、起きる前に部品を加えておきます。上限と閉じた部屋は、こちらにあたります。ですから、この2つは、ファクトリーを動かしたまま一晩離れる前にそろえておきましょう。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "A build order", ja: "作る順番" }}
        hint={{
          en: "You have the first part. Read what can still go wrong, and then press Add the next part. Which of these parts does your own project already have?",
          ja: "いまあるのは1つ目の部品だけです。まだどんな問題が起こりうるかを読んでから、「次の部品を加える」を押しましょう。あなたのプロジェクトには、このうちどの部品がすでにありますか？",
        }}
      >
        <BuildOrder />
      </Stage>
      <RealPhotos ids={["nersc-technician"]} />
    </MotionConfig>
  );
}
