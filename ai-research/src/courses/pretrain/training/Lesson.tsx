import { MotionConfig } from "motion/react";
import { RealPhotos } from "../../../components/RealPhotos";
import { Callout, Stage, Term } from "../../../components/ui";
import { Formula, Tex } from "../../../components/viz";
import { T } from "../../../i18n";
import { BatchSteps } from "./BatchSteps";
import { CrashResume } from "./CrashResume";
import "./Lesson.css";
import { ShapeSchedule } from "./ShapeSchedule";

export default function TrainingLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <h2>
        <T en="One step at a time" ja="1ステップずつ進む" />
      </h2>
      <p>
        <T
          en={
            <>
              The <a href="#pretrain/data">last page</a> ended with clean text cut into rows of{" "}
              <Term id="token">tokens</Term>. Training reads those rows a few at a time. In each{" "}
              <Term id="trainingStep">training step</Term>, the model reads a <Term id="batch">batch</Term> of rows, measures its{" "}
              <Term id="loss">loss</Term>, finds the <Term id="gradient">gradient</Term> with{" "}
              <Term id="backpropagation">backpropagation</Term>, and the <Term id="optimizer">optimizer</Term> changes the weights
              once. On the page about <a href="#math/optimization">optimization</a>, a larger batch gave a less noisy gradient.
              Large models use very large batches: LLaMA used 4 million tokens per step, and Llama 3 405B, from 2024, grew its batch
              from 4 million to 16 million tokens during the run.
            </>
          }
          ja={
            <>
              <a href="#pretrain/data">前のページ</a>
              は、きれいにした文章を
              <Term id="token">トークン</Term>
              の行に切り分けたところで終わりました。学習では、その行を何本かずつ読んでいきます。1回の
              <Term id="trainingStep">学習ステップ</Term>
              では、モデルが行を集めた
              <Term id="batch">バッチ</Term>
              を読んで
              <Term id="loss">損失</Term>
              を測り、
              <Term id="backpropagation">誤差逆伝播法（バックプロパゲーション）</Term>
              で
              <Term id="gradient">勾配</Term>
              を求め、
              <Term id="optimizer">オプティマイザ</Term>
              が重みを1回変えます。<a href="#math/optimization">最適化</a>
              のページでは、バッチを大きくするほど、勾配のノイズが小さくなりました。大きなモデルは、とても大きなバッチを使います。LLaMAは1ステップに400万トークンを使い、2024年のLlama
              3 405Bは、学習の途中でバッチを400万トークンから1600万トークンまで増やしました。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              A <Term id="gpu">GPU</Term> cannot hold a batch that large at once. The fix is{" "}
              <Term id="gradientAccumulation">gradient accumulation</Term>: run the batch through in smaller pieces, called
              micro-batches, add up their gradients, and update only after the last piece. The update is the same as for the whole
              batch at once, only slower. Runs are counted in steps and tokens, not in <Term id="epoch">epochs</Term>, because a
              large model reads most of its data only about once.
            </>
          }
          ja={
            <>
              <Term id="gpu">GPU</Term>
              には、これほど大きなバッチは一度に入りません。そこで使うのが
              <Term id="gradientAccumulation">勾配累積</Term>
              です。バッチをマイクロバッチと呼ぶ小さな塊に分けてモデルに通し、その勾配を足し合わせて、最後の塊が終わってから1回だけ更新します。更新の結果はバッチ全体を一度に計算した場合と同じで、時間がかかるだけです。また、大きなモデルはデータの大部分を1回ほどしか読まないので、学習の長さは
              <Term id="epoch">エポック</Term>
              ではなく、ステップ数とトークン数で数えます。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Fit a big batch in a small GPU", ja: "小さなGPUで大きなバッチを使う" }}
        hint={{
          en: "Train once with each batch size. Every run reads the same 19,200 examples, each six letters and the letter after them. Which batch size ends with the lowest loss, and how many steps did it take?",
          ja: "バッチサイズをそれぞれ選んで、1回ずつ学習させましょう。どの学習も、6文字とその次の1文字からなる例を、同じ19,200個読みます。最後の損失がいちばん低いのはどのバッチサイズで、何ステップかかったでしょうか？",
        }}
      >
        <BatchSteps />
      </Stage>

      <h2>
        <T en="AdamW, and a learning rate that changes" ja="AdamWと、変化する学習率" />
      </h2>
      <p>
        <T
          en={
            <>
              Most LLMs are trained with a version of <Term id="adam">Adam</Term>. It adds{" "}
              <Term id="weightDecay">weight decay</Term>, which shrinks every weight by a small fraction at each step, a kind of{" "}
              <Term id="regularization">regularization</Term>. In 2017, Ilya Loshchilov and Frank Hutter showed that the usual way
              of adding a penalty to the loss does not act like weight decay inside Adam. So they proposed{" "}
              <Term id="adamW">AdamW</Term>, which applies the decay to the weights directly. LLaMA used AdamW with a weight decay of 0.1.
              GPT-3's paper calls its optimizer Adam, but it used the same decay and cites Loshchilov and Hutter for it. Both
              also kept the length of the gradient at most 1.0 with{" "}
              <Term id="gradientClipping">gradient clipping</Term>, which the <a href="#pretrain/stability">next page</a> explains.
            </>
          }
          ja={
            <>
              ほとんどのLLMは、
              <Term id="adam">Adam</Term>
              を少し変えた方法で学習します。Adamに加えるのは
              <Term id="weightDecay">重み減衰</Term>
              で、ステップごとにすべての重みをわずかな割合だけ小さくします。これは
              <Term id="regularization">正則化</Term>
              の一種です。2017年、Ilya LoshchilovとFrank
              Hutterは、損失に罰則項を足すという従来のやり方が、Adamの中では重み減衰として働かないことを示しました。そこで、減衰を重みに直接かける
              <Term id="adamW">AdamW</Term>
              を提案しました。LLaMAは、重み減衰を0.1としたAdamWを使いました。GPT-3の論文はオプティマイザをAdamと呼んでいますが、同じ0.1の重み減衰を使い、その出典としてLoshchilovとHutterの論文を挙げています。どちらも、さらに
              <Term id="gradientClipping">勾配クリッピング</Term>
              で勾配の長さを1.0以下に抑えています。勾配クリッピングについては、
              <a href="#pretrain/stability">次のページ</a>
              で説明します。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              The <Term id="learningRate">learning rate</Term> also changes during the run. It starts with{" "}
              <Term id="warmup">warmup</Term>, a climb from near 0. At first the weights are random and Adam's averages rest on
              only a few gradients, so full-size steps can throw the run off course. Then comes{" "}
              <Term id="cosineDecay">cosine decay</Term>. GPT-3 and LLaMA lowered the rate to 10% of its peak this way. Llama 3
              405B warmed up for 8,000 steps to a peak of <Tex tex="8 \times 10^{-5}" />, then decayed to{" "}
              <Tex tex="8 \times 10^{-7}" /> over 1.2 million steps.
            </>
          }
          ja={
            <>
              <Term id="learningRate">学習率</Term>
              も、学習の途中で変えていきます。最初は
              <Term id="warmup">ウォームアップ</Term>
              で、0近くから上げていきます。はじめは重みがランダムで、Adamの平均もわずかな勾配にしかもとづいていないので、いきなり大きなステップ幅で更新すると、学習が誤った方向へそれかねないからです。そのあとは
              <Term id="cosineDecay">コサイン減衰</Term>
              で下げていきます。GPT-3とLLaMAは、この方法で学習率を最大値の10%まで下げました。Llama 3 405Bでは、8,000ステップのウォームアップで
              <Tex tex="8 \times 10^{-5}" />
              まで上げ、そこから120万ステップかけて
              <Tex tex="8 \times 10^{-7}" />
              まで下げています。
            </>
          }
        />
      </p>
      <Formula
        tex="\eta_t = \eta_{\min} + \tfrac{1}{2}(\eta_{\max} - \eta_{\min})\left(1 + \cos\frac{\pi t}{T}\right)"
        say={{
          en: "After warmup, the learning rate starts at its peak and slides along half a cosine wave down to its floor at the last step.",
          ja: "ウォームアップのあと、学習率は最大値から始まり、コサイン曲線の半分に沿って、最後のステップで下限まで下がります。",
        }}
        parts={[
          { tex: "\\eta_t", means: { en: "the learning rate t steps after warmup", ja: "ウォームアップのあと、tステップ目の学習率" } },
          { tex: "\\eta_{\\max}, \\eta_{\\min}", means: { en: "the peak and the floor, often 10% of the peak", ja: "最大値と下限。下限は最大値の10%にすることが多い" } },
          { tex: "T", means: { en: "the number of steps after warmup", ja: "ウォームアップのあとのステップ数" } },
        ]}
      />
      <Stage
        title={{ en: "Shape the learning rate", ja: "学習率の形を決める" }}
        hint={{
          en: "Set the peak to 0.03 and train with a constant rate. Then keep the peak and switch to cosine. Which ends lower, and where in the run does the gap open? Last, find a peak so small that the loss is still falling when the run ends.",
          ja: "最大の学習率を0.03にして、まず一定のまま学習させます。次に、最大値はそのままでコサインに切り替えましょう。最後の損失が低いのはどちらで、差は学習のどのあたりで開くでしょうか？最後に、学習が終わってもまだ損失が下がり続けるほど小さな最大値を探してみましょう。",
        }}
      >
        <ShapeSchedule />
      </Stage>
      <p>
        <T
          en={
            <>
              The orange points are the loss on a <Term id="validationSet">validation set</Term>, text the model never trains on.
              Teams watch it throughout a run. When every batch is new text, it stays close to the training loss, so a gap that
              opens is a warning: repeated data, or a bug. Teams also try a recipe on small models before a large run, because a
              small run costs little and shows whether the code works and which learning rate is about right. The page on{" "}
              <a href="#pretrain/scaling-laws">scaling laws</a> shows how far that can go.
            </>
          }
          ja={
            <>
              オレンジの点は、モデルが学習に使わない文章、つまり
              <Term id="validationSet">検証データ</Term>
              での損失です。開発チームは、学習のあいだずっとこの値を見守ります。どのバッチも新しい文章なら、検証データの損失は学習データの損失とほぼ同じになるので、差が開いてきたら警告のサインです。同じデータを繰り返し読んでいるか、どこかにバグがあるのかもしれません。また、大きな学習の前には、小さなモデルで同じ手順を試します。小さな学習なら費用はわずかで、コードが正しく動くかどうかや、学習率がだいたいどのくらいならよいかがわかるからです。この方法がどこまで使えるかは、
              <a href="#pretrain/scaling-laws">スケーリング則</a>
              のページで見ていきます。
            </>
          }
        />
      </p>

      <h2>
        <T en="Save your work" ja="途中経過を保存する" />
      </h2>
      <p>
        <T
          en={
            <>
              Large runs break. During 54 days of training Llama 3 405B on up to 16,000 GPUs, the job stopped 466 times, 419 of them
              unexpectedly, and about 78% of those were confirmed or suspected hardware problems. That is one stop every 2.8 hours. So a run saves a{" "}
              <Term id="checkpoint">checkpoint</Term> again and again. It must hold the weights, the optimizer's state, and the
              step number. In AdamW, the optimizer's state is two averages for every weight. The step number matters because it
              sets the learning rate and the next batch of data. Most runs use <Term id="mixedPrecision">mixed-precision training</Term>:
              the arithmetic runs on 16-bit numbers, while a 32-bit copy of the weights takes the updates. Paulius Micikevicius and
              others proposed this in 2017. A checkpoint
              stores that 32-bit copy and the averages, so it is several times larger than the finished model.
            </>
          }
          ja={
            <>
              大きな学習は、途中で止まります。Llama 3 405Bを最大16,000個のGPUで学習した54日間に、ジョブは466回止まりました。そのうち419回は予定外の停止で、その約78%は、ハードウェアの問題か、その疑いがあるものでした。2.8時間に1回は止まった計算です。そのため、学習中は
              <Term id="checkpoint">チェックポイント</Term>
              を何度も保存します。中に入れる必要があるのは、重み、オプティマイザの状態（AdamWなら重み1つにつき2つの平均）、そしてステップ数です。ステップ数によって、学習率と次に読むデータが決まるからです。また、ほとんどの学習は
              <Term id="mixedPrecision">混合精度学習</Term>
              で行います。計算は16ビットの数で行い、更新は32ビットで保持した重みのコピーに反映する方法です。2017年にPaulius
              Micikeviciusらが提案しました。チェックポイントには、この32ビットのコピーと平均も入るので、完成したモデルの何倍もの大きさになります。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              How often should a run save? Each save takes time, and a crash loses everything since the last save, half an interval
              on average. Add the two costs and find the lowest point, and you get a simple rule.
            </>
          }
          ja={
            <>
              では、どのくらいの間隔で保存すればよいのでしょうか？保存するたびに時間がかかり、クラッシュすると、最後の保存のあとの作業がすべて失われます。失う量は、平均すると間隔の半分です。この2つの無駄な時間を足し合わせ、いちばん小さくなる点を探すと、簡単な規則が得られます。
            </>
          }
        />
      </p>
      <Formula
        tex="\tau^{*} = \sqrt{2\,C\,M}"
        say={{
          en: "The best time between saves is the square root of two times the time one save takes times the average time between crashes.",
          ja: "保存の最適な間隔は、1回の保存にかかる時間と、クラッシュの平均間隔を掛けて2倍し、その平方根を取ったものです。",
        }}
        parts={[
          { tex: "\\tau^{*}", means: { en: "the best time between two saves", ja: "保存と保存の、最適な間隔" } },
          { tex: "C", means: { en: "the time one save takes", ja: "1回の保存にかかる時間" } },
          { tex: "M", means: { en: "the average time between crashes", ja: "クラッシュとクラッシュの平均間隔" } },
        ]}
      />
      <p>
        <T
          en={
            <>
              With a stop every 2.8 hours, about 170 minutes, and a save that takes 1 minute, the rule says to save about every 18
              minutes. The minute is a made-up number for this example. Real save times depend on the size of the model and the
              storage.
            </>
          }
          ja={
            <>
              2.8時間、つまり約170分に1回止まり、1回の保存に1分かかるなら、この規則によると約18分ごとに保存すればよいことになります。ただし、1分というのはこの例のための架空の値です。実際の保存時間は、モデルの大きさやストレージによって変わります。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Crash, then resume", ja: "クラッシュから再開する" }}
        hint={{
          en: "Start the run and crash it near the end, saving every 50 steps. Then try every 10 and every 300 steps with a crash at about the same place. Which costs the least time in total? Last, crash a run that saves weights only. What goes wrong?",
          ja: "50ステップごとに保存する設定で学習を始め、終わり近くでクラッシュさせましょう。次に、10ステップごとと300ステップごとでも、だいたい同じ場所でクラッシュさせます。合計の時間がいちばん短いのはどれでしょうか？最後に、重みだけを保存する設定でクラッシュさせてみましょう。何がまずいのでしょうか？",
        }}
      >
        <CrashResume />
      </Stage>
      <RealPhotos ids={["summit"]} />
      <Callout kind="fact">
        <p>
          <T
            en={
              <>
                "Checkpoint" has a second meaning. Activation checkpointing, also called gradient checkpointing, throws away some
                of the numbers a <Term id="forwardPass">forward pass</Term> would keep for backpropagation and computes them again when they are needed. It saves
                memory and costs time, and it saves nothing to disk. The Llama 3 paper uses both meanings.
              </>
            }
            ja={
              <>
                「チェックポイント」には、もう1つの意味があります。アクティベーション・チェックポインティング（勾配チェックポインティングとも呼びます）は、
                <Term id="forwardPass">順伝播（フォワードパス）</Term>
                で逆伝播のために保持しておくはずの数の一部を捨てておき、必要になったときにもう一度計算する方法です。メモリを節約できる代わりに時間がかかり、ディスクには何も保存しません。Llama
                3の論文には、両方の意味のチェックポイントが出てきます。
              </>
            }
          />
        </p>
      </Callout>
    </MotionConfig>
  );
}
