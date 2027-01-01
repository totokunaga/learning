import { MotionConfig } from "motion/react";
import { RealPhotos } from "../../../components/RealPhotos";
import { Callout, Stage, Term } from "../../../components/ui";
import { Formula, Tex } from "../../../components/viz";
import { T } from "../../../i18n";
import { Degree } from "./Degree";
import { Leaked } from "./Leaked";
import { Mailbox } from "./Mailbox";
import "./Lesson.css";

export default function EvaluationLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <h2>
        <T en="An exam with new questions" ja="初めて見る問題で試す" />
      </h2>
      <p>
        <T
          en={
            <>
              A student who has seen the exam in advance can score 100 and understand nothing. A model can do the same. A small{" "}
              <Term id="loss">loss</Term> on its training examples can mean that it found the pattern. It can also mean that it
              memorized the examples, noise included, which is called <Term id="overfitting">overfitting</Term>. What you want is{" "}
              <Term id="generalization">generalization</Term>: good results on data the model has never seen.
            </>
          }
          ja={
            <>
              試験の問題を前もって見ていた学生は、何も理解していなくても100点を取れます。モデルでも、同じことが起こります。学習用の例での
              <Term id="loss">損失</Term>
              が小さいとき、モデルは規則を見つけたのかもしれませんが、例をノイズごと丸暗記しただけかもしれません。後者を
              <Term id="overfitting">過学習</Term>
              と呼びます。私たちが求めているのは
              <Term id="generalization">汎化</Term>
              、つまり、見たことのないデータでもよい結果を出すことです。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              So you split the data into three parts before you begin. The training set is for fitting the{" "}
              <Term id="parameter">parameters</Term>. The <Term id="validationSet">validation set</Term> is for the choices that
              training does not make, such as the size of the model or when to stop. The <Term id="testSet">test set</Term> stays
              sealed until the end, and you open it once. Why not use the validation set for the final score too? If you compare 100 settings and keep
              the best, part of its score is luck, as you saw in <a href="#ml/learning-theory">Statistical learning theory</a>.
              Only data that played no part in the choice gives an honest number.
            </>
          }
          ja={
            <>
              そこで、始める前にデータを3つに分けておきます。1つ目の学習データは、
              <Term id="parameter">パラメータ</Term>
              を合わせるために使います。2つ目の
              <Term id="validationSet">検証データ</Term>
              は、モデルの大きさやいつ学習を止めるかなど、学習では決まらないことを選ぶために使います。3つ目の
              <Term id="testSet">テストデータ</Term>
              は、最後まで見ずに取っておき、一度だけ開きます。なぜ、検証とテストを1つにまとめないのでしょうか？
              <a href="#ml/learning-theory">統計的学習理論</a>
              のページで見たように、100通りの設定を比べてもっともよいものを選ぶと、その点数には運がまじるからです。正直な数を出せるのは、選ぶときに使わなかったデータだけです。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              The first demo fits a polynomial, a sum of powers of x such as <Tex tex="w_0 + w_1 x + w_2 x^2" />, where each{" "}
              <Term id="weight">weight</Term> is learned. The highest power is the degree. A higher degree lets the curve bend
              more often. A curve that is too simple even for the training points is underfitting.
            </>
          }
          ja={
            <>
              1つ目のデモでは、
              <Tex tex="w_0 + w_1 x + w_2 x^2" />
              のように、xの累乗に
              <Term id="weight">重み</Term>
              を掛けて足した多項式を使い、その重みを学習します。いちばん大きい指数を次数と呼び、次数が高いほど、曲線は何度も曲がれるようになります。逆に、単純すぎて学習用の点にさえ合わない状態を、学習不足（アンダーフィッティング）と呼びます。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Two tools help when data is scarce. <Term id="regularization">Regularization</Term> adds a penalty to the loss,{" "}
              <Tex tex="\lambda" /> times the sum of the squared weights, so the curve bends only when the points give it a good
              reason. <Term id="crossValidation">Cross-validation</Term> splits the data into five parts, say, holds out each
              part in turn, and averages the five errors. A single small validation set can be lucky too.
            </>
          }
          ja={
            <>
              データが少ないときに役立つ道具が、2つあります。
              <Term id="regularization">正則化</Term>
              では、重みの2乗の合計に
              <Tex tex="\lambda" />
              を掛けた値を、罰として損失に加えます。すると、曲線は、点のほうに十分な理由があるときだけ曲がるようになります。
              <Term id="crossValidation">交差検証</Term>
              では、データをたとえば5組に分け、1組ずつ順番に検証に回して、5回の誤差を平均します。小さな検証データが1つだけでは、その結果も運に左右されるからです。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Raise the degree", ja: "次数を上げる" }}
        hint={{
          en: "Raise the degree from 1 to 12 and watch the lower chart. One error keeps falling. Where does the other one turn? At degree 12, hold out the 3rd fifth. Would you trust that result? Choose All in turn and find the best degree. Then go back to degree 12 and switch on regularization. The points are made up. The typical miss is the square root of the average squared error.",
          ja: "次数を1から12まで上げながら、下のグラフを見てください。片方の誤差は下がり続けます。もう片方は、どこで上がり始めるでしょうか？次数12で、検証に回す組を3組目に替えてみましょう。その結果を信用できますか？「順番に全部」を選んで、もっともよい次数を探してください。そのあと次数を12に戻し、正則化をかけてみましょう。点は架空のデータです。下のグラフの「ずれの目安」は、2乗誤差の平均の平方根です。",
        }}
      >
        <Degree />
      </Stage>
      <p>
        <T
          en="Language models are checked in the same way. The makers of GPT-3 kept part of the text out of training and followed the loss on it. The gap to the training loss hardly grew, which suggests that the model was not simply memorizing."
          ja="言語モデルも、同じ方法で確かめられています。GPT-3の開発者は、文章の一部を学習に使わずに取っておき、その部分での損失を追い続けました。学習データでの損失との差はほとんど広がらなかったので、モデルはただ丸暗記していたわけではないと考えられます。"
        />
      </p>
      <RealPhotos ids={["exam-hall"]} />

      <h2>
        <T en="One number can mislead" ja="1つの数字だけでは見誤る" />
      </h2>
      <p>
        <T
          en={
            <>
              The simplest score for <Term id="classification">classification</Term> is accuracy, the share of answers that are
              right. Now suppose that 10 of 200 messages are spam. A filter that never flags anything is right 190 times. Its
              accuracy is 95%, and it is useless. When one kind is rare, ask two other questions. Of everything the filter
              flagged, how much was really spam? That is <Term id="precision">precision</Term>. Of all the spam, how much did it
              catch? That is <Term id="recall">recall</Term>.
            </>
          }
          ja={
            <>
              <Term id="classification">分類</Term>
              でもっとも単純な点数は、正しく答えた割合を表す正解率です。では、200通のメールのうち10通だけが迷惑メールだとしましょう。何も捕まえないフィルタでも190通は正しく扱えるので、正解率は95%になりますが、まったく役に立ちません。片方の種類が少ないときは、別の2つの問いを立てます。1つ目は「迷惑メールと判定したもののうち、本物はどれだけあったか」で、これを
              <Term id="precision">適合率</Term>
              と呼びます。2つ目は「すべての迷惑メールのうち、どれだけ捕まえられたか」で、これを
              <Term id="recall">再現率</Term>
              と呼びます。
            </>
          }
        />
      </p>
      <Formula
        tex="P = \frac{TP}{TP + FP} \qquad R = \frac{TP}{TP + FN}"
        say={{
          en: "Both count the spam that was caught. Precision divides it by everything that was flagged. Recall divides it by all the spam there was.",
          ja: "どちらも、捕まえた迷惑メールの数をもとにします。適合率は、それを判定に引っかかったものすべての数で割ります。再現率は、実際にあった迷惑メールすべての数で割ります。",
        }}
        parts={[
          { tex: "P,\\ R", means: { en: "precision and recall", ja: "適合率と再現率" } },
          { tex: "TP", means: { en: "true positives: spam that was caught", ja: "真陽性。捕まえた迷惑メールの数" } },
          { tex: "FP", means: { en: "false positives: ordinary mail that was flagged by mistake", ja: "偽陽性。誤って捕まえたふつうのメールの数" } },
          { tex: "FN", means: { en: "false negatives: spam that was missed", ja: "偽陰性。見逃した迷惑メールの数" } },
        ]}
      />
      <p>
        <T
          en="Most classifiers do not answer yes or no. They give a score, and you choose the threshold, the lowest score that counts as spam. So one model offers many pairs of precision and recall."
          ja="ほとんどの分類器は、「はい」か「いいえ」で答えるのではなく、スコアを出します。何点以上を迷惑メールとみなすかという境目、つまり、しきい値を決めるのは人です。そのため、同じモデルでも、しきい値しだいで適合率と再現率の組み合わせがいくつも生まれます。"
        />
      </p>
      <p>
        <T
          en={
            <>
              Two summaries help you compare. The <Term id="f1Score">F1 score</Term> folds precision P and recall R into
              one number, <Tex tex="2PR / (P + R)" />. Say a filter flags all 200 messages when only 10 are spam. Its recall
              is 100% and its precision is 5%. Their plain average would be 52.5%, but F1 is only 9.5%, because it stays low
              unless both are high.
            </>
          }
          ja={
            <>
              比べるときには、2つのまとめ方が役に立ちます。1つ目の
              <Term id="f1Score">F1スコア</Term>
              は、適合率Pと再現率Rを
              <Tex tex="2PR / (P + R)" />
              という1つの数にまとめます。たとえば、迷惑メールが10通しかない200通を、フィルタがすべて迷惑メールと判定したとしましょう。再現率は100%、適合率は5%です。単純に平均すれば52.5%ですが、F1スコアは9.5%にしかなりません。両方が高くないかぎり、低いままだからです。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              The second looks at every threshold at once. The <Term id="rocCurve">ROC curve</Term> puts one point for each
              threshold, with recall up and the share of ordinary mail flagged by mistake across. ROC stands for receiver
              operating characteristic, a name from radar engineers in World War II. The area under it, the AUC, is the
              chance that a random spam message scores higher than a random ordinary one. So 0.5 means guessing and 1 means
              the scores never overlap.
            </>
          }
          ja={
            <>
              2つ目は、すべてのしきい値をまとめて見る方法です。
              <Term id="rocCurve">ROC曲線</Term>
              は、しきい値ごとに、再現率を縦に、ふつうのメールを誤って判定した割合を横にとって、点を打ったものです。ROCは
              receiver operating characteristic（受信者動作特性）の略で、第二次世界大戦中のレーダー技術者に由来する名前です。曲線の下の面積をAUCと呼び、ランダムに選んだ迷惑メールが、ランダムに選んだふつうのメールより高いスコアを得る確率を表します。そのため、0.5なら当てずっぽうと同じで、1ならスコアが一度も重なりません。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Move the threshold", ja: "しきい値を動かす" }}
        hint={{
          en: "Drag the round handle at the top. Which mistakes appear when you go left, and which when you go right? Try to catch at least 90 of the 100 spam messages. What does it cost? Then guess: when spam becomes rare, which changes more, the precision curve or the ROC curve? Switch to check, push the threshold all the way to the right, and compare the accuracy with the F1 score. The scores are made up.",
          ja: "上の丸いつまみを左右に動かしましょう。左へ動かすと、どんな間違いが増えるでしょうか？右へ動かすとどうでしょうか？100通の迷惑メールのうち、90通以上を捕まえてみてください。その代わりに、何を失うでしょうか？次に予想してください。迷惑メールが少なくなると、適合率の曲線とROC曲線のどちらが大きく変わるでしょうか？切り替えて確かめたら、しきい値を右端まで動かし、正解率とF1スコアを比べます。スコアは架空の値です。",
        }}
      >
        <Mailbox />
      </Stage>
      <p>
        <T
          en="Which threshold is right depends on which mistake costs more. A filter that stops dangerous requests to a chat model should miss very few, so it accepts false alarms. A system that closes accounts by itself should be nearly certain before it acts."
          ja="どのしきい値がよいかは、どちらの間違いのほうが困るかで決まります。たとえば、チャットモデルへの危険な依頼を止めるフィルタでは、見逃しをできるだけ減らしたいので、ある程度の誤判定は受け入れます。一方、自動でアカウントを停止するシステムでは、ほぼ確実なときにだけ動くようにします。"
        />
      </p>
      <p>
        <T
          en="When spam became rare, the AUC only went from 0.95 to 0.93, because each of its two rates divides within one kind of mail. Precision mixes the two kinds, so it fell, and the best F1 fell from 0.89 to 0.56. That is why, when one kind is rare, researchers report precision and recall and not only the AUC."
          ja="迷惑メールが少なくなっても、AUCは0.95から0.93に下がっただけでした。ROC曲線の2つの割合は、どちらも同じ種類のメールの中で割り算をしているからです。一方、適合率は2つの種類を混ぜて計算するので下がり、F1スコアの最大値も0.89から0.56に落ちました。そのため、片方の種類が少ないときには、研究者はAUCだけでなく、適合率と再現率も報告します。"
        />
      </p>

      <p>
        <T
          en={
            <>
              One number can also mislead when you compare two training runs, because each run has luck in it. Its random
              starting weights and the order of its examples both come from the random seed, the number that starts its
              random number generator. So to learn what one change does, researchers run an{" "}
              <Term id="ablation">ablation</Term>. They change only that one thing, keep the rest the same, repeat both
              settings with several seeds, and report the average and the spread. If a trick scores 71.8% against 71.0% but
              five seeds of each range over 2 points, it has not been shown to help.
            </>
          }
          ja={
            <>
              2つの学習を比べるときにも、1つの数字だけでは見誤ります。1回1回の学習には運が含まれるからです。重みのランダムな初期値も、例を読む順番も、乱数を生み出す出発点の数、つまり乱数シードで決まります。そこで、1つの変更の効果を知りたいとき、研究者は
              <Term id="ablation">アブレーション</Term>
              を行います。その1点だけを変えてほかはすべて同じにし、両方の設定をいくつかのシードで繰り返して、平均とばらつきを報告するのです。ある工夫の正解率が71.0%に対して71.8%でも、それぞれ5つのシードでの結果が2ポイントの幅に散らばっているなら、その工夫が役に立つとはまだ言えません。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              The spread can be large. In 2020, Dodge and others <Term id="fineTuning">fine-tuned</Term> BERT hundreds
              of times on each of four tasks, changing nothing but the seed. Their best runs beat the results that
              earlier papers had reported for BERT.
            </>
          }
          ja={
            <>
              このばらつきは、大きくなることがあります。2020年にDodgeらは、4つの課題それぞれで、シードだけを変えてBERTの
              <Term id="fineTuning">ファインチューニング</Term>
              を数百回行いました。すると、いちばんよかった回の結果は、それまでの論文がBERTについて報告していた結果を上回りました。
            </>
          }
        />
      </p>

      <h2>
        <T en="When the answers leak" ja="答えが漏れるとき" />
      </h2>
      <p>
        <T
          en={
            <>
              A test measures something only if it is new to the model. When training uses information that would not be there in
              real use, that is <Term id="dataLeakage">data leakage</Term>. It is easy to miss, for example when scans of the same
              patient land in both the training set and the test set. A survey from 2022 found such errors in 17 fields of
              science, affecting 329 papers.
            </>
          }
          ja={
            <>
              テストで何かを測れるのは、モデルがその問題を初めて見るときだけです。実際に使うときには手に入らない情報が学習に使われてしまうことを、
              <Term id="dataLeakage">データリーケージ</Term>
              と呼びます。たとえば、同じ患者の画像が学習データとテストデータの両方に入ってしまうことがあり、見落としやすい問題です。2022年に発表された調査によると、このような誤りは17の科学分野で見つかり、影響を受けた論文は329本にのぼります。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              For a <Term id="llm">large language model</Term> the danger is greater. A benchmark is a public set of questions
              that everyone uses to compare models. Such models read huge amounts of web text in training, and the questions
              and their answers are on the web too. When they end up in the training text, the benchmark is contaminated.
            </>
          }
          ja={
            <>
              <Term id="llm">大規模言語モデル</Term>
              では、この危険がさらに大きくなります。ベンチマークとは、モデルどうしを比べるためにみんなが使う、公開された問題集のことです。大規模言語モデルは学習で大量のウェブの文章を読みますが、ベンチマークの問題と答えもウェブに載っています。それが学習用の文章にまぎれ込むことを、ベンチマークの汚染（コンタミネーション）と呼びます。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Leak the benchmark", ja: "ベンチマークを漏らす" }}
        hint={{
          en: "Two models take the same benchmark. The memorizer gives the answer of the nearest question it remembers. The other model can only draw one straight line. Which one is better on new questions? Now leak more and more benchmark questions into training. When does the ranking flip, and does the winner really get better? All questions are made-up points with two features.",
          ja: "2つのモデルが、同じベンチマークに答えます。丸暗記モデルは、覚えている中でもっとも近い問題の答えをそのまま返します。もう一方のモデルは、直線を1本引くことしかできません。新しい問題に強いのはどちらでしょうか？では、ベンチマークの問題を少しずつ学習データに漏らしてみましょう。順位が入れ替わるのはいつでしょうか？そのとき、1位のモデルは本当に賢くなったのでしょうか？問題はどれも、2つの特徴量を持つ架空の点です。",
        }}
      >
        <Leaked />
      </Stage>
      <p>
        <T
          en="Researchers search the training text for copies of the benchmark, write new questions after the training data was collected, or keep the questions secret. None of this is perfect. The makers of GPT-3 tried to remove every overlap, but a bug left some in, and training the model again was too expensive."
          ja="研究者は、学習用の文章の中にベンチマークの写しがないかを探したり、学習データを集め終えたあとで新しい問題を作ったり、問題を非公開にしたりして対策しています。しかし、どれも完全ではありません。GPT-3の開発者も、重なる部分をすべて取り除こうとしましたが、プログラムの不具合で一部が残ってしまい、学習をやり直すには費用がかかりすぎました。"
        />
      </p>
      <Callout kind="fact">
        <p>
          <T
            en="In 2024, people wrote 1,205 new school math problems in the style of GSM8k, a well-known benchmark. Some models lost up to 8% of accuracy on the new problems, a sign that they may have partly memorized the old ones. Many of the best models lost little."
            ja="2024年、GSM8kという有名なベンチマークにならって、人の手で新しい算数の問題が1,205問作られました。新しい問題では、正解率が最大で8%下がるモデルもあり、元の問題の一部を覚えていた可能性を示しています。一方、もっとも優れたモデルの多くでは、ほとんど下がりませんでした。"
          />
        </p>
      </Callout>
      <Callout>
        <p>
          <T
            en="A drop does not always mean that answers leaked. When researchers built new test sets for two famous image benchmarks in 2019, accuracy fell by 3 to 15 percent. The authors concluded that the new images were slightly harder, not that the models had been tuned to the old test."
            ja="点数が下がったからといって、答えが漏れていたとは限りません。2019年に、2つの有名な画像ベンチマークのテストデータが新しく作り直されたとき、正解率は3〜15%下がりました。しかし、著者たちは、モデルが古いテストに合わせ込まれていたからではなく、新しい画像のほうがわずかに難しかったからだと結論づけています。"
          />
        </p>
      </Callout>
    </MotionConfig>
  );
}
