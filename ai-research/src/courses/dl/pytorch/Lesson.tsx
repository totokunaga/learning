import { MotionConfig } from "motion/react";
import { RealPhotos } from "../../../components/RealPhotos";
import { Callout, Stage, Term } from "../../../components/ui";
import { CodeWalk, type CodeStep } from "../../../components/viz";
import { T } from "../../../i18n";
import "../shared/dl.css";
import { BugLab } from "./BugLab";
import "./Lesson.css";
import { ShapeQuiz } from "./ShapeQuiz";
import { LOOP } from "./loop";

const STEPS: readonly CodeStep[] = [
  {
    lines: [5, 5],
    note: {
      en: 'Pick the device. "cuda" is an NVIDIA GPU. Without one, the same program runs on the CPU, only slower.',
      ja: 'デバイスを選びます。"cuda"はNVIDIAのGPUのことです。GPUがなくても、同じプログラムがCPUで動きます。ただし、遅くなります。',
    },
  },
  {
    lines: [7, 8],
    note: {
      en: "The data is 256 points on a noisy wave. unsqueeze(1) turns the shape (256,) into (256, 1), one row per example.",
      ja: "データは、雑音の入った波の上の256個の点です。unsqueeze(1) は、形を (256,) から (256, 1) に変え、1行に例を1つずつ並べます。",
    },
  },
  {
    lines: [9, 12],
    note: {
      en: "Hold back 56 points for validation. The DataLoader shuffles the other 200 and hands them out in 13 batches, the last one with only 8 points.",
      ja: "56個の点を検証用に取っておきます。残りの200個はDataLoaderが順番をランダムに並べ替え、13個のバッチに分けて渡します。最後のバッチだけは8個です。",
    },
  },
  {
    lines: [14, 23],
    note: {
      en: "The model. __init__ creates the layers with random weights, and forward says how they connect. You never write the backward pass.",
      ja: "モデルです。__init__ではランダムな重みを持つ層を作り、forwardでは層のつなぎ方を書きます。バックワードパスを自分で書く必要はありません。",
    },
  },
  {
    lines: [25, 27],
    note: {
      en: "Move the 193 parameters to the device, choose the loss, and tell the optimizer which numbers it may change.",
      ja: "193個のパラメータをデバイスに移し、損失を選び、どの数を変えてよいかをオプティマイザに伝えます。",
    },
  },
  {
    lines: [29, 30],
    note: {
      en: "One turn of the outer loop is one epoch. model.train() switches dropout on.",
      ja: "外側のループ1周が1エポックです。model.train() で、ドロップアウトが働くようになります。",
    },
  },
  {
    lines: [31, 33],
    note: {
      en: "For each batch, move it to the same device as the model, then clear the gradients of the last step.",
      ja: "バッチごとに、まずモデルと同じデバイスへデータを移し、それから前のステップの勾配を消します。",
    },
  },
  {
    lines: [34, 34],
    note: {
      en: "The forward pass. The loss is a tensor with one number, and it remembers how it was computed.",
      ja: "順伝播です。損失は数が1つだけのテンソルで、自分がどう計算されたかを記録しています。",
    },
  },
  {
    lines: [35, 35],
    note: {
      en: "The backward pass. Now every parameter has a .grad with the same shape as itself.",
      ja: "バックワードパスです。これで、どのパラメータにも、自分と同じ形の.gradができました。",
    },
  },
  {
    lines: [36, 36],
    note: {
      en: "The weights change here, and only here. For SGD the rule is weight = weight - 0.05 × gradient.",
      ja: "重みが変わるのは、この行だけです。SGDなら、重み = 重み − 0.05 × 勾配という規則で更新します。",
    },
  },
  {
    lines: [38, 41],
    note: {
      en: "The validation check, once per epoch. eval() switches dropout off, and no_grad() stops the recording to save memory. The loss on held-out points shows whether the model generalizes.",
      ja: "エポックごとの検証です。eval() でドロップアウトを切り、no_grad() で計算の記録を止めてメモリを節約します。学習に使っていない点での損失を見れば、汎化しているかどうかがわかります。",
    },
  },
];

export default function PyTorchLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <h2>
        <T en="A tensor is numbers plus a shape" ja="テンソルは、数の集まりと形" />
      </h2>
      <p>
        <T
          en={
            <>
              PyTorch is a Python library that computes with big blocks of numbers and finds the gradients for you. Much
              of the code in AI research uses it. Everything in it is a <Term id="tensor">tensor</Term>. A{" "}
              <Term id="vector">vector</Term> is a tensor with one dimension, a <Term id="matrix">matrix</Term> has two,
              and a <Term id="batch">batch</Term> of color photos has four, for the photo, the color, the height, and
              the width.
            </>
          }
          ja={
            <>
              PyTorchは、大きな数のかたまりをまとめて計算し、勾配まで求めてくれるPythonのライブラリです。AIの研究用コードの多くで使われています。PyTorchでは、あらゆるデータを
              <Term id="tensor">テンソル</Term>として扱います。1次元のテンソルが<Term id="vector">ベクトル</Term>
              、2次元のテンソルが<Term id="matrix">行列</Term>です。カラー写真の
              <Term id="batch">バッチ</Term>なら、何枚目か、色、高さ、幅の4次元になります。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Besides its shape, a tensor has a <Term id="dtype">dtype</Term> and a device. The dtype is the kind of
              number. Fractions are float32 by default and take 4 bytes each, so a model with 7 billion{" "}
              <Term id="parameter">parameters</Term> needs 28 GB. In a 16-bit format it needs half of that. The device is where the numbers are stored, on the CPU or on a{" "}
              <Term id="gpu">GPU</Term>. Two tensors must be on the same device before you can combine them.
            </>
          }
          ja={
            <>
              テンソルには、形のほかに、<Term id="dtype">データ型</Term>
              とデバイスがあります。データ型は数の種類です。小数は、何も指定しなければfloat32で、1つに4バイトを使います。そのため、
              <Term id="parameter">パラメータ</Term>
              が70億個のモデルなら28GBが必要ですが、16ビットの形式にすれば半分で済みます。デバイスは数を置く場所で、CPUか
              <Term id="gpu">GPU</Term>です。2つのテンソルどうしを計算するには、両方を同じデバイスに置く必要があります。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Many beginner errors come from shapes. <Term id="matrixMultiplication">Matrix multiplication</Term>, written
              @, needs matching inner sizes. For +, −, and ×, PyTorch uses <Term id="broadcasting">broadcasting</Term>.
              It lines up the two shapes from the right, and a size of 1 or a missing size stretches to fit.
            </>
          }
          ja={
            <>
              初心者のエラーの多くは、形が原因です。@で書く<Term id="matrixMultiplication">行列の積</Term>
              では、内側のサイズが一致していなければなりません。一方、+、−、× では、
              <Term id="broadcasting">ブロードキャスト</Term>
              が働きます。2つの形を右端からそろえて比べ、大きさが1の次元や、足りない次元を、相手に合わせて引き伸ばす仕組みです。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Which shape comes out?", ja: "どんな形になる？" }}
        hint={{
          en: "Answer all seven questions. After each answer, the sizes slide into place. Which question gives no error, but is still a bug?",
          ja: "7つの問題に答えて、箱が動いて形がそろう様子を確かめましょう。エラーにならないのに、実はバグだというのは、どの問題でしょうか？",
        }}
      >
        <ShapeQuiz />
      </Stage>

      <h2>
        <T en="Every training program is the same loop" ja="学習プログラムは、どれも同じループ" />
      </h2>
      <p>
        <T
          en={
            <>
              Four parts do the work. An <Term id="nnModule">nn.Module</Term> holds the weights and computes the answer.{" "}
              <Term id="autograd">Autograd</Term> builds the <Term id="computationGraph">computation graph</Term> while
              the model runs and fills in the gradients when you call backward(). An{" "}
              <Term id="optimizer">optimizer</Term> uses them to update the weights. A{" "}
              <Term id="dataLoader">DataLoader</Term> supplies the batches. One pass over all the data is an{" "}
              <Term id="epoch">epoch</Term>.
            </>
          }
          ja={
            <>
              ループの中で働くのは、4つの部品です。まず、<Term id="nnModule">nn.Module</Term>
              が重みを持ち、答えを計算します。その間に<Term id="autograd">autograd</Term>が
              <Term id="computationGraph">計算グラフ</Term>を作り、backward() を呼ぶと勾配を求めます。次に、
              <Term id="optimizer">オプティマイザ</Term>
              が、その勾配で重みを更新します。そして、<Term id="dataLoader">DataLoader</Term>
              がバッチを次々に渡します。データ全体をひととおり使うまでを、1
              <Term id="epoch">エポック</Term>と数えます。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              This program is complete, and you can paste it into a file and run it. A large language model is trained
              by the same five lines in the middle. The rest of its code is about feeding them data and spreading the
              work over many GPUs.
            </>
          }
          ja={
            <>
              次のプログラムは省略のない完全なものなので、ファイルに貼り付ければそのまま動きます。大規模言語モデルを学習させるのも、真ん中にある同じ5行です。残りのコードは、その5行にデータを渡し、計算をたくさんのGPUに分けるためのものです。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Walk through a full training program", ja: "学習プログラムを最初から最後まで読む" }}
        hint={{
          en: "Step through the code. At each step, say what would happen if that line were missing. Which single line changes the weights?",
          ja: "コードを1段階ずつ読み進めましょう。段階ごとに、その行がなかったらどうなるかを考えてみてください。重みを変えるのは、どの1行でしょうか？",
        }}
      >
        <CodeWalk code={LOOP.code} steps={STEPS} />
      </Stage>
      <p>
        <T
          en={
            <>
              Why must you clear the gradients yourself? backward() adds to whatever .grad already holds. That is right
              within one pass, where a weight used twice needs the sum of both effects. It also lets you add up several
              small batches before one update. But it means that a forgotten zero_grad() mixes in every old gradient.
            </>
          }
          ja={
            <>
              なぜ、勾配を自分で消さなければならないのでしょうか？それは、backward()
              が、.gradにすでにある値に新しい勾配を足すからです。1回の逆伝播の中では、これが正しい動作です。2か所で使われる重みには、両方の影響の合計が必要だからです。また、この性質を使えば、小さなバッチいくつか分の勾配を足し合わせてから、1回だけ更新することもできます。ただし、zero_grad()
              を忘れると、古い勾配がすべて混ざってしまいます。
            </>
          }
        />
      </p>

      <h2>
        <T en="The worst bugs do not crash" ja="いちばん怖いバグは、エラーを出さない" />
      </h2>
      <p>
        <T
          en={
            <>
              If a shape is wrong, you usually get an error. But many training bugs are quiet. The program runs,
              prints a loss, and learns badly. One of them comes from <Term id="dropout">dropout</Term>, which removes
              random neurons while training. Batch normalization also behaves differently in training. So a model has
              two modes, and you must call model.eval() before you test it.
            </>
          }
          ja={
            <>
              形が間違っていれば、たいていはエラーになります。しかし、学習のバグの多くは、エラーを出さずに静かに起こります。プログラムは動き、損失も表示されるのに、うまく学習しないのです。その1つが、学習中にニューロンをランダムに消す
              <Term id="dropout">ドロップアウト</Term>
              に関係するバグです。バッチ正規化も、学習中だけ動作が違います。そのためモデルには2つのモードがあり、テストの前には必ずmodel.eval()
              を呼ばなければなりません。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Break one line and watch the loss", ja: "1行だけ壊して、損失を見る" }}
        hint={{
          en: "Train the correct program first. Then turn on one bug at a time and look at both charts. Which bug gives a calm loss curve, but a model that has learned almost nothing?",
          ja: "まず正しいプログラムを学習させましょう。次にバグを1つずつ入れて、両方のグラフを見てください。損失の曲線は落ち着いているのに、モデルがほとんど何も学んでいないのは、どのバグでしょうか？",
        }}
      >
        <BugLab />
      </Stage>
      <p>
        <T
          en={
            <>
              The demo really trains a network of 73 parameters in your browser. I wrote it without PyTorch, then made
              the same mistakes in PyTorch 2.16 and saw the same four symptoms. The numbers differ, because the random
              starts do.
            </>
          }
          ja={
            <>
              このデモは、パラメータが73個のネットワークを、ブラウザの中で実際に学習させています。PyTorchを使わずに書いたものですが、PyTorch
              2.16でも同じ間違いを試し、4つとも同じ症状になることを確かめました。最初の乱数が違うので、数値は同じにはなりません。
            </>
          }
        />
      </p>
      <RealPhotos ids={["first-computer-bug"]} />
      <Callout kind="idea">
        <p>
          <T
            en="Before a long run, train on one single batch for a few hundred steps, with dropout off. A correct program usually drives that loss close to 0. If yours does not, the bug is in the code and not in the data, and you have found it in a minute instead of a day."
            ja="長い学習を始める前に、ドロップアウトを切り、たった1つのバッチだけで数百ステップ学習させてみましょう。正しいプログラムなら、その損失はたいてい0の近くまで下がります。下がらなければ、バグはデータではなくコードにあるはずです。こうすれば、1日かかってもおかしくないバグ探しが1分で済みます。"
          />
        </p>
      </Callout>
    </MotionConfig>
  );
}
