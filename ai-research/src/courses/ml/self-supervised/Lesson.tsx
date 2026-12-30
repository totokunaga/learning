import { MotionConfig } from "motion/react";
import { RealPhotos } from "../../../components/RealPhotos";
import { Callout, Stage, Term } from "../../../components/ui";
import { Formula } from "../../../components/viz";
import { T } from "../../../i18n";
import { FewLabels } from "./FewLabels";
import { HideWords } from "./HideWords";
import { PullPush } from "./PullPush";
import "./Lesson.css";

export default function SelfSupervisedLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <h2>
        <T en="The data holds its own answers" ja="答えは、データの中にある" />
      </h2>
      <p>
        <T
          en={
            <>
              Supervised learning works well, but people have to write the <Term id="label">labels</Term>. Even at ten
              seconds each, a million labels would take one person more than a year of full-time work. FineWeb, one public
              collection of web text, holds about 15 trillion words and pieces of words. So hide a part of the data and ask
              the model to predict it from the rest. The hidden part is the label, and it costs nothing. This is{" "}
              <Term id="selfSupervisedLearning">self-supervised learning</Term>, and it is how large language models start.
            </>
          }
          ja={
            <>
              教師あり学習はうまく働きますが、
              <Term id="label">ラベル</Term>
              は人が書かなければなりません。1件に10秒しかかからないとしても、100万件にラベルをつけるには、1人がフルタイムで働いて1年以上かかります。一方、公開されているウェブの文章を集めたFineWebには、単語やそのかけらが約15兆個も含まれています。そこで、データの一部を隠し、残りの部分から当てる問題をモデルに解かせます。隠した部分がそのままラベルになるので、費用はかかりません。これが
              <Term id="selfSupervisedLearning">自己教師あり学習</Term>
              で、大規模言語モデルの学習もここから始まります。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              With text there are two common ways to hide. In{" "}
              <Term id="nextTokenPrediction">next-token prediction</Term> the model sees the beginning and predicts what comes
              next. GPT models learn this way. A <Term id="token">token</Term> is a word or a piece of one. In{" "}
              <Term id="maskedPrediction">masked prediction</Term> you hide tokens in the middle, and the model may look at
              both sides. BERT, a model from 2018, learned from text with 15% of its tokens chosen for prediction.
            </>
          }
          ja={
            <>
              文章の場合、隠し方は主に2つあります。
              <Term id="nextTokenPrediction">次トークン予測</Term>
              では、モデルは文の始めの部分だけを見て、次に来るものを予測します。GPTは、この方法で学習するモデルです。なお、
              <Term id="token">トークン</Term>
              とは、単語や、単語を分けたかけらのことです。もう1つの
              <Term id="maskedPrediction">マスク予測</Term>
              では、途中のトークンを隠し、モデルはその両側を見て当てます。2018年に発表されたBERTというモデルは、文章のトークンの15%を予測の対象に選んで学習しました。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Hide a word", ja: "単語を隠す" }}
        hint={{
          en: "Click a word to hide it. A tiny model guesses it, using only counts of which words stood near each other in the text it has read. Switch between the two tasks for the same word. Which one is easier, and why? Then move the slider from 0 to 24 sentences and watch the guesses improve. Which hidden words stay hard?",
          ja: "単語をクリックして隠してみましょう。とても小さなモデルが、これまでに読んだ文章で、どの単語とどの単語が近くにあったかを数えた結果だけを使って当てます。同じ単語のまま、2つの課題を切り替えてください。どちらがやさしいでしょうか？それはなぜでしょうか？次に、スライダーを0文から24文まで動かし、予測がよくなるようすを見ます。最後まで難しいのは、どの単語でしょうか？",
        }}
      >
        <HideWords />
      </Stage>
      <p>
        <T
          en={
            <>
              Even the mistakes make sense. The model says "cold milk" where the text said "warm milk". To do better, a model
              has to pick up grammar, facts, and in the end some reasoning, because all of these help to predict the next
              word. A <Term id="llm">large language model</Term> replaces the counts with a{" "}
              <Term id="neuralNetwork">neural network</Term>, but the question
              it is trained on is the same.
            </>
          }
          ja={
            <>
              間違え方にも、筋が通っています。たとえば、「温かい牛乳」のところを「冷たい牛乳」と予測したりします。もっと正確に当てるには、文法や事実、さらにはある程度の推論まで身につけなければなりません。どれも、次の単語を予測する助けになるからです。
              <Term id="llm">大規模言語モデル</Term>
              は、数える代わりに
              <Term id="neuralNetwork">ニューラルネットワーク</Term>
              を使いますが、学習で解く問題は同じです。
            </>
          }
        />
      </p>
      <RealPhotos ids={["book-scanner"]} />

      <h2>
        <T en="Learn which things are the same" ja="何と何が同じかを学ぶ" />
      </h2>
      <p>
        <T
          en={
            <>
              Pixels are harder to hide and predict than words, so vision models often use another free question: do these two
              pictures show the same thing? Take one photo and change it twice, for example by cropping it or by shifting its
              colors. Such changes are called <Term id="dataAugmentation">data augmentation</Term>. The two versions form a
              pair. In <Term id="contrastiveLearning">contrastive learning</Term>, training pulls the two members of a pair
              together and pushes everything else away.
            </>
          }
          ja={
            <>
              画素は、単語のように隠して当てるのが難しいため、画像のモデルでは、ラベルづけの手間がかからない別の問題をよく使います。「この2枚は、同じものを写しているか？」という問題です。1枚の写真を、切り抜いたり色をずらしたりして、2通りに変えます。このような加工を
              <Term id="dataAugmentation">データ拡張</Term>
              と呼び、できた2枚を1つのペアにします。
              <Term id="contrastiveLearning">対照学習</Term>
              では、ペアの2枚を近づけ、それ以外をすべて遠ざけるように学習します。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              What moves is not the picture but the <Term id="vector">vector</Term> that the model computes from it. Such a
              vector is called a <Term id="representation">representation</Term>. Closeness is measured with{" "}
              <Term id="cosineSimilarity">cosine similarity</Term>.
            </>
          }
          ja={
            <>
              近づいたり離れたりするのは、画像そのものではなく、モデルが画像から計算する
              <Term id="vector">ベクトル</Term>
              です。このベクトルを
              <Term id="representation">表現</Term>
              と呼びます。近さは
              <Term id="cosineSimilarity">コサイン類似度</Term>
              で測ります。
            </>
          }
        />
      </p>
      <Formula
        tex="L_a = -\log \frac{e^{\,s(a,\,p)/\tau}}{\sum_{j \neq a} e^{\,s(a,\,j)/\tau}}"
        say={{
          en: "Treat it as a multiple-choice question: which of the other pictures is the partner of picture a? The loss is small when the partner is much closer than all the rest.",
          ja: "「画像aの相手は、ほかの画像のうちどれか」という選択問題だと考えます。相手がほかのどれよりもずっと近ければ、損失は小さくなります。",
        }}
        parts={[
          { tex: "s(a, j)", means: { en: "the cosine similarity of pictures a and j", ja: "画像aと画像jのコサイン類似度" } },
          { tex: "p", means: { en: "the partner of a", ja: "aの相手" } },
          { tex: "\\tau", means: { en: "a small number, called the temperature. The smaller it is, the more the closest rivals count", ja: "温度と呼ばれる小さな数。小さいほど、近くにいる競争相手を重く見る" } },
        ]}
      />
      <Stage
        title={{ en: "Pull pairs, push the rest", ja: "ペアは近づけ、ほかは遠ざける" }}
        hint={{
          en: "Each picture is 49 pixels, and the model turns it into a direction. Only the direction counts. The distance from the middle just keeps the pictures from covering each other. Press Train. What do the pictures sort themselves by? Then switch how the pairs are made and train again. What changed?",
          ja: "1枚の画像は49個の画素でできていて、モデルはそれを1つの向きに変えます。意味があるのは向きだけです。中心からの距離は、画像が重ならないようにずらしているだけです。「学習する」を押すと、画像は何によって分かれるでしょうか？次に、ペアの作り方を切り替えて、もう一度学習させます。何が変わったでしょうか？",
        }}
      >
        <PullPush />
      </Stage>
      <p>
        <T
          en={
            <>
              This toy shows a real result. The authors of SimCLR, a well-known method from 2020, found that cropping alone
              is not enough. Two crops of one photo share similar colors, so a model can match them by color and learn
              nothing about the objects. Shifting the colors as well removes that shortcut. Pairs do not have to be two
              pictures, either. CLIP learned from 400 million pairs of a picture and its caption.
            </>
          }
          ja={
            <>
              この小さなデモは、実際の研究結果とも合っています。2020年に発表された有名な手法、SimCLRの著者たちは、切り抜くだけでは足りないことに気づきました。同じ写真から切り抜いた2枚は色が似ているので、モデルは色だけで相手を当てられ、写っているものについては何も学ばないのです。そこで色もずらすと、この近道が使えなくなります。また、ペアは画像どうしでなくてもかまいません。CLIPは、画像とその説明文の組を4億組使って学習しました。
            </>
          }
        />
      </p>

      <h2>
        <T en="Use it again for another task" ja="別の課題に使い回す" />
      </h2>
      <p>
        <T
          en={
            <>
              Nobody needs a model that only pairs up pictures. The value is in the representation. If it already keeps what
              matters and drops what does not, a new task needs very few labels. Using what was learned on one task for
              another one is <Term id="transferLearning">transfer learning</Term>. For language models, the first stage on
              unlabeled text is called <Term id="pretraining">pre-training</Term>, and training further on a smaller, chosen
              dataset is <Term id="fineTuning">fine-tuning</Term>.
            </>
          }
          ja={
            <>
              画像のペアを当てるだけのモデルには、使い道がありません。価値があるのは表現のほうです。大事なことを保持し、そうでないことを捨てた表現がすでにあれば、新しい課題に必要なラベルはごくわずかですみます。ある課題で学んだことを別の課題に使うことを
              <Term id="transferLearning">転移学習</Term>
              と呼びます。言語モデルでは、ラベルのない文章で学ぶ最初の段階を
              <Term id="pretraining">事前学習</Term>
              と呼び、そのあと、目的に合わせて選んだ小さなデータセットでさらに学習することを
              <Term id="fineTuning">ファインチューニング</Term>
              と呼びます。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Four labels are enough", ja: "ラベルは4つで足りる" }}
        hint={{
          en: "Here are 16 new pictures with backgrounds the model never saw. Give labels by clicking, and every other picture takes the name of its closest labeled picture. How many labels does each side need before all its answers are right? Then switch to the other training pairs. Is a learned representation always better?",
          ja: "モデルが見たことのない背景の、新しい画像が16枚あります。クリックでラベルをつけると、ほかの画像には、いちばん近いラベルつきの画像と同じ名前がつきます。左と右では、全部正解になるまでに、ラベルがいくつ必要でしょうか？次に、学習に使ったペアを切り替えます。学習した表現を使えば、いつでもよくなるのでしょうか？",
        }}
      >
        <FewLabels />
      </Stage>
      <Callout kind="fact">
        <p>
          <T
            en="In the SimCLR paper, a model pre-trained without labels was then fine-tuned on only 1% of the labels in ImageNet, a large collection of labeled photos. The right answer was among its top five guesses 85.8% of the time. That beat AlexNet, a famous network from 2012 that had learned from all the labels."
            ja="SimCLRの論文では、ラベルなしで事前学習したモデルを、ラベルつき写真の大規模なデータセットImageNetのうち、わずか1%のラベルだけでファインチューニングしました。すると、上位5つの予測の中に正解が入る割合が85.8%になりました。これは、すべてのラベルで学習した2012年の有名なネットワーク、AlexNetを上回る成績です。"
          />
        </p>
      </Callout>
    </MotionConfig>
  );
}
