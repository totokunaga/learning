import { MotionConfig } from "motion/react";
import { RealPhotos } from "../../../components/RealPhotos";
import { Callout, Stage, Term } from "../../../components/ui";
import { Formula, Tex } from "../../../components/viz";
import { T } from "../../../i18n";
import "./Lesson.css";
import { StudentStage } from "./StudentStage";
import { TemperatureStage } from "./TemperatureStage";

export default function DistillationLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <h2>
        <T en="A big model teaches a small one" ja="大きなモデルが小さなモデルを教える" />
      </h2>
      <p>
        <T
          en={
            <>
              The best models are often too big and slow to run everywhere. In 2006, Cristian Buciluă, Rich Caruana, and Alexandru Niculescu-Mizil showed a way
              out. They let a huge group of models label a large set of extra examples, then trained one small <Term id="neuralNetwork">neural network</Term> on those labels. The small
              network was about a thousand times smaller and faster, and nearly as good. In 2015, Geoffrey Hinton, Oriol Vinyals, and Jeff Dean named the idea distillation, and it is now called{" "}
              <Term id="knowledgeDistillation">knowledge distillation</Term>. A big <Term id="teacherModel">teacher model</Term> trains a small{" "}
              <Term id="studentModel">student model</Term> on a <Term id="transferSet">transfer set</Term> of inputs.
            </>
          }
          ja={
            <>
              いちばん性能のよいモデルは、大きくて遅いことが多く、どこでも動かせるわけではありません。2006年に、Cristian Buciluă、Rich Caruana、Alexandru
              Niculescu-Mizilは、その解決策を示しました。たくさんのモデルを組み合わせた大きな仕組みに、追加で用意した大量の例へラベルをつけさせ、そのラベルで小さな
              <Term id="neuralNetwork">ニューラルネットワーク</Term>
              を1つ学習させたのです。小さなネットワークは、約1000分の1の大きさと計算時間で、ほぼ同じ性能でした。2015年に、Geoffrey
              Hinton、Oriol Vinyals、Jeff Deanは、この考え方を「蒸留（distillation）」と名づけました。今では
              <Term id="knowledgeDistillation">知識蒸留</Term>
              と呼ばれています。知識蒸留では、大きな
              <Term id="teacherModel">教師モデル</Term>
              が、入力を集めた
              <Term id="transferSet">転移セット</Term>
              を使って、小さな
              <Term id="studentModel">生徒モデル</Term>
              を学習させます。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              What should the student copy? In classification, the categories are called classes. A <Term id="hardLabel">hard label</Term> names
              one right class. The teacher knows more, because its{" "}
              <Term id="softmax">softmax</Term> gives every class a probability. Hinton's example is a photo of a BMW. A good model may give it only a tiny
              chance of being a garbage truck, but that is still many times more than its chance of being a carrot. Those ratios show which classes the teacher
              finds alike. Used as the targets for the student, the teacher's probabilities are called <Term id="softTargets">soft targets</Term>.
            </>
          }
          ja={
            <>
              生徒は何をまねればよいのでしょうか？分類では、種類のことをクラスと呼びます。
              <Term id="hardLabel">ハードラベル</Term>
              は、正しいクラスを1つ挙げるだけです。しかし、教師はもっと多くのことを知っています。教師の
              <Term id="softmax">ソフトマックス</Term>
              は、すべてのクラスに確率をつけます。Hintonの例は、BMWの写真です。よいモデルは、それがごみ収集車である確率をごくわずかしかつけませんが、それでもニンジンである確率よりは何倍も大きいのです。この比には、教師がどのクラスどうしを似ていると見ているかが表れています。教師のこうした確率を生徒の目標として使うとき、それを
              <Term id="softTargets">ソフトターゲット</Term>
              と呼びます。
            </>
          }
        />
      </p>
      <RealPhotos ids={["gesner-distilling"]} />

      <h2>
        <T en="Temperature brings out the small numbers" ja="温度で小さな数を見えるようにする" />
      </h2>
      <p>
        <T
          en={
            <>
              A well-trained teacher is very sure, so its small probabilities are close to zero and barely move the student's loss. The fix is to divide every{" "}
              <Term id="logit">logit</Term> by a <Term id="softmaxTemperature">softmax temperature</Term> <Tex tex="T" /> before the softmax. The same
              temperature makes sampled text more or less random, as on the page about <a href="#pretrain/decoding">decoding</a>.
            </>
          }
          ja={
            <>
              よく学習した教師は自信が強いので、小さな確率はほぼ0になり、生徒の損失をほとんど動かしません。そこで、ソフトマックスの前に、すべての
              <Term id="logit">ロジット</Term>
              を
              <Term id="softmaxTemperature">ソフトマックスの温度</Term>
              <Tex tex="T" />
              で割ります。これは、<a href="#pretrain/decoding">デコードのページ</a>
              で、生成する文章のランダムさを変えるのに使ったものと同じです。
            </>
          }
        />
      </p>
      <Formula
        tex="q_i = \frac{\exp(z_i / T)}{\sum_j \exp(z_j / T)}"
        say={{
          en: "The softened probability of class i is e to the power of its logit divided by T, over the same thing summed for every class.",
          ja: "クラスiのやわらげた確率は、そのロジットをTで割ってeの肩に乗せたものを、すべてのクラスについての同じものの和で割った値です。",
        }}
        parts={[
          { tex: "z_i", means: { en: "the teacher's logit for class i", ja: "クラスiに対する教師のロジット" } },
          { tex: "T", means: { en: "the temperature. T = 1 is the ordinary softmax", ja: "温度。T = 1がふつうのソフトマックス" } },
          { tex: "q_i", means: { en: "the soft target for class i", ja: "クラスiのソフトターゲット" } },
        ]}
      />
      <p>
        <T
          en="The logits below are made up, for a teacher looking at a photo of a car."
          ja="下のロジットは、車の写真を見ている教師を想定して作ったものです。"
        />
      </p>
      <Stage
        title={{ en: "Soften the teacher's guess", ja: "教師の答えをやわらげる" }}
        hint={{
          en: "At T = 1, how likely does the teacher think the garbage truck is? Raise T until the truck's bar reaches 10%. Does any bar ever pass another? Then switch to the hard label: what does it say about the truck?",
          ja: "T = 1のとき、教師はごみ収集車の確率をどのくらいだと考えていますか？収集車の棒が10%に届くまでTを上げましょう。どれかの棒がほかの棒を追い抜くことはあるでしょうか？最後にハードラベルに切り替えます。ハードラベルは収集車について何を伝えていますか？",
        }}
      >
        <TemperatureStage />
      </Stage>

      <h2>
        <T en="Train the student on softened targets" ja="やわらげた目標で生徒を学習させる" />
      </h2>
      <p>
        <T
          en={
            <>
              The student's own logits go through a softmax at the same <Tex tex="T" />, and its loss is how far its distribution is from the teacher's. That
              distance is the <Term id="klDivergence">KL divergence</Term>, or the <Term id="crossEntropy">cross-entropy</Term>, which differs from it only by a
              number that the student cannot change. A second term often adds the usual loss on the true label, at <Tex tex="T = 1" />.
            </>
          }
          ja={
            <>
              生徒のロジットも同じ
              <Tex tex="T" />
              でソフトマックスに通し、その分布が教師の分布からどれだけ離れているかを損失にします。この離れ具合が
              <Term id="klDivergence">KLダイバージェンス</Term>
              です。
              <Term id="crossEntropy">交差エントロピー</Term>
              を使うこともできます。両者の違いは、生徒には変えられない一定の数だけだからです。さらに2つ目の項として、本当のラベルに対するふつうの損失を
              <Tex tex="T = 1" />
              で足すこともよくあります。
            </>
          }
        />
      </p>
      <Formula
        tex="\mathcal{L} = T^2 \cdot \mathrm{KL}\left(q^{(T)} \,\Vert\, p^{(T)}\right) + \lambda \cdot \mathrm{CE}\left(y,\ p^{(1)}\right)"
        say={{
          en: "The distillation loss is T squared times the KL divergence from the teacher's softened distribution to the student's, plus lambda times the cross-entropy of the student's ordinary prediction with the true label.",
          ja: "蒸留の損失は、教師のやわらげた分布から生徒のやわらげた分布へのKLダイバージェンスにTの2乗を掛けたものと、生徒のふつうの予測と本当のラベルの交差エントロピーにλを掛けたものの和です。",
        }}
        parts={[
          { tex: "q^{(T)},\\ p^{(T)}", means: { en: "the teacher's and the student's softmax at temperature T", ja: "温度Tでの、教師と生徒のソフトマックス" } },
          { tex: "T^2", means: { en: "makes up for the soft term's slopes, which shrink as 1 / T²", ja: "ソフトな項の勾配が1 / T²で小さくなる分を補う" } },
          { tex: "\\lambda", means: { en: "how much the true label counts. It can be 0", ja: "本当のラベルをどれだけ重視するか。0でもよい" } },
        ]}
      />
      <p>
        <T
          en="Below are a real teacher and student, both small neural networks trained in your browser on made-up points of five classes, A to E, whose clouds overlap. The teacher learned from 800 labeled points. The student is eight times smaller and learns from only a few points, with T = 2 and λ = 0."
          ja="下にあるのは、本物の教師と生徒です。どちらも小さなニューラルネットワークで、AからEまで5つのクラスの、架空の点を使ってブラウザの中で学習します。クラスごとの点の雲は重なっています。教師はラベルのついた800個の点で学習しました。生徒は教師の8分の1の大きさで、ほんの少しの点だけから、T = 2、λ = 0で学びます。"
        />
      </p>
      <Stage
        title={{ en: "Train a student from hard or soft targets", ja: "ハードな目標とソフトな目標で生徒を学習させる" }}
        hint={{
          en: "With 3 points per class, compare hard labels with soft targets. Then take every C out of the transfer set. With hard labels, where does the C region go? Can soft targets bring it back, even though the student never sees a C?",
          ja: "クラスごとに3個の点で、ハードラベルとソフトターゲットを比べましょう。次に、転移セットからCをすべて取り除きます。ハードラベルでは、Cの領域はどうなりますか？生徒がCを1つも見ていなくても、ソフトターゲットで取り戻せるでしょうか？",
        }}
      >
        <StudentStage />
      </Stage>
      <Callout kind="fact">
        <p>
          <T
            en="Hinton and others ran the same test on handwritten digits. They trained a student on a transfer set with no 3s at all. With soft targets from the teacher, it still recognized 98.6% of the 3s in the test set, after one fix. Having never seen a 3, it had learned far too low a bias for that class, so they raised it by 3.5."
            ja="Hintonらは、手書きの数字で同じ実験をしました。3を1つも含まない転移セットで、生徒を学習させたのです。それでも、教師のソフトターゲットで学んだ生徒は、テストデータの3の98.6%を正しく認識しました。ただし、修正を1つ加えています。3を一度も見ていない生徒は、そのクラスのバイアスを低く学びすぎていたので、3.5だけ上げたのです。"
          />
        </p>
      </Callout>

      <h2>
        <T en="Distilling from generated text" ja="生成された文章から蒸留する" />
      </h2>
      <p>
        <T
          en={
            <>
              A language model's teacher gives a soft target at every position, which is a probability for each possible next token. When the teacher's probabilities are at
              hand, the student can match them directly. Google's Gemma 2 models of 2B and 9B parameters (2024) were trained this way, matching a larger
              model's probabilities instead of predicting the next token of the text. Often only the teacher's text is available, for example through an API. Then the teacher writes
              answers, and the student gets <Term id="supervisedFineTuning">supervised fine-tuning (SFT)</Term> on them. This is{" "}
              <Term id="sequenceDistillation">sequence-level distillation</Term>, which Yoon Kim and Alexander Rush introduced for translation in 2016.
            </>
          }
          ja={
            <>
              言語モデルの教師は、すべての位置で、次のトークンそれぞれの確率というソフトターゲットを出します。教師の確率が手に入るなら、生徒はそれに直接合わせられます。GoogleのGemma
              2の2B（20億パラメータ）と9Bのモデル（2024年）は、文章の次のトークンを予測する代わりに、より大きなモデルからこの方法で学習しました。しかし、教師の文章しか手に入らないこともよくあります。たとえば、APIを通して使う場合です。そのときは、教師に答えを書かせ、その答えで生徒に
              <Term id="supervisedFineTuning">教師ありファインチューニング（SFT）</Term>
              を行います。これが
              <Term id="sequenceDistillation">系列レベルの蒸留</Term>
              で、2016年にYoon KimとAlexander Rushが翻訳のために提案しました。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Stanford's Alpaca (2023) tuned LLaMA 7B on 52,000 answers written by OpenAI's text-davinci-003, for less than $600 in all. Its authors noted that
              OpenAI's terms forbid using the outputs to build competing models, so distillation is also a legal question. In 2025, DeepSeek used SFT alone to tune
              smaller Qwen and Llama models on 800,000 samples curated with its <Term id="reasoningModel">reasoning model</Term> DeepSeek-R1. About 600,000 were
              reasoning answers sampled from R1 partway through its training, and about 200,000 came from DeepSeek-V3's fine-tuning data and methods. Their 32B student scored 72.6% on the
              AIME 2024 math exam, while the same base model trained with large-scale reinforcement learning scored 47.0%. The <a href="#align/rlvr">last page</a>{" "}
              of this phase returns to that comparison. A student can also be a smaller copy for speed: DistilBERT (2019) was 40% smaller and 60% faster than
              BERT, a Transformer <Term id="encoder">encoder</Term> from 2018, and kept 97% of its language understanding.
            </>
          }
          ja={
            <>
              スタンフォード大学のAlpaca（2023年）は、OpenAIのtext-davinci-003が書いた52,000件の答えでLLaMA 7Bをファインチューニングしたモデルで、費用は全部で600ドル未満でした。著者たちは、OpenAIの規約が、その出力を競合するモデルの開発に使うことを禁じている、と注意を促しています。つまり、蒸留は法律の問題でもあります。2025年には、DeepSeekが、
              <Term id="reasoningModel">推論モデル</Term>
              DeepSeek-R1を使って集めた800,000件のサンプルで、より小さなQwenとLlamaのモデルをSFTだけでファインチューニングしました。そのうち約600,000件は、学習途中のR1からサンプリングした推論の答えで、残りの約200,000件は、DeepSeek-V3のファインチューニング用のデータとその作り方から得たものです。32Bの生徒は、AIME
              2024という数学の試験で72.6%を取りました。同じベースモデルを大規模な強化学習で学習させた場合は47.0%でした。この比較には、このフェーズの
              <a href="#align/rlvr">最後のページ</a>
              でもう一度戻ります。生徒モデルは、速く動かすための小さなコピーとして作ることもできます。DistilBERT（2019年）は、2018年のTransformerの
              <Term id="encoder">エンコーダ</Term>
              であるBERTより40%小さく、60%速いうえに、言語を理解する力の97%を保持しました。
            </>
          }
        />
      </p>
    </MotionConfig>
  );
}
