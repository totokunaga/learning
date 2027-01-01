import { MotionConfig } from "motion/react";
import { RealPhotos } from "../../../components/RealPhotos";
import { Callout, Stage, Term } from "../../../components/ui";
import { CodeWalk, Formula, Tex } from "../../../components/viz";
import { T } from "../../../i18n";
import { AdapterStage } from "./AdapterStage";
import "./Lesson.css";
import { LowRankStage } from "./LowRankStage";

const PEFT = {
  code: `
from transformers import AutoModelForCausalLM
from peft import LoraConfig, get_peft_model

model = AutoModelForCausalLM.from_pretrained("meta-llama/Llama-3.2-1B")
config = LoraConfig(r=8, lora_alpha=16, target_modules=["q_proj", "v_proj"])
model = get_peft_model(model, config)
model.print_healthcheck()

# train as usual, with the Trainer or your own loop

model.save_pretrained("colors-adapter")
merged = model.merge_and_unload()
`,
};

export default function PeftLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <h2>
        <T en="Training every weight is expensive" ja="すべての重みを学習するのは高くつく" />
      </h2>
      <p>
        <T
          en={
            <>
              The fine-tuning on the <a href="#align/sft">previous page</a> changed every weight. That is <Term id="fullFineTuning">full fine-tuning</Term>,
              and for a large model it costs a lot of memory. Training with <Term id="adam">Adam</Term> in <Term id="mixedPrecision">mixed precision</Term> keeps about 16 bytes for each
              parameter: the weight and its <Term id="gradient">gradient</Term> in 16 bits, plus a 32-bit copy of the weight and Adam's two running averages.
              A model with 7 billion parameters needs about 112 GB for these alone, more than one 80 GB GPU holds. Each fine-tuned task also leaves a full new
              copy of the model to store.
            </>
          }
          ja={
            <>
              <a href="#align/sft">前のページ</a>
              のファインチューニングでは、すべての重みを変えました。これを
              <Term id="fullFineTuning">フルファインチューニング</Term>
              と呼びます。大きなモデルでこれを行うと、たくさんのメモリが必要です。
              <Term id="adam">Adam</Term>
              を
              <Term id="mixedPrecision">混合精度</Term>
              で使う学習では、パラメータ1個につき約16バイトを保持します。16ビットの重みとその
              <Term id="gradient">勾配</Term>
              に加えて、32ビットの重みのコピーと、Adamが持つ2つの移動平均が必要だからです。そのため、70億パラメータのモデルでは、これだけで約112
              GBになり、80 GBのGPU 1台には収まりません。さらに、タスクを1つファインチューニングするたびに、モデル全体の新しいコピーを保存することになります。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              The way out is to leave the model as it is. Keep its weights <Term id="frozenWeights">frozen</Term> and train only a small set of new numbers
              added to it. That family of methods is <Term id="peft">parameter-efficient fine-tuning (PEFT)</Term>. An early example, in 2019, inserted a small{" "}
              <Term id="adapter">adapter</Term> network into every layer of BERT. It trained 3.6% as many numbers per task as full fine-tuning and scored
              within 0.4% of it on the GLUE benchmark.
            </>
          }
          ja={
            <>
              そこで、モデルそのものには手をつけないことにします。重みを
              <Term id="frozenWeights">凍結</Term>
              したまま、そこに足した少しの新しい数だけを学習するのです。このような方法をまとめて
              <Term id="peft">パラメータ効率のよいファインチューニング（PEFT）</Term>
              と呼びます。2019年の初期の例では、BERTのすべての層に小さな
              <Term id="adapter">アダプター</Term>
              のネットワークを差し込みました。学習する数はタスクあたりフルファインチューニングの3.6%でしたが、GLUEというベンチマークでの点数の差は0.4%以内でした。
            </>
          }
        />
      </p>

      <h2>
        <T en="Learn the change as two thin matrices" ja="変化を、2つの細い行列として学ぶ" />
      </h2>
      <p>
        <T
          en={
            <>
              Fine-tuning adds an update <Tex tex="\Delta W" /> to each weight matrix <Tex tex="W_0" />. In 2021, Edward Hu and colleagues at Microsoft
              guessed that this update has a low <Term id="rank">rank</Term>. In other words, a few directions carry most of the change. If so, you can write it as a tall,
              thin matrix <Tex tex="B" /> times a short, wide matrix <Tex tex="A" />, with only <Tex tex="r" /> columns and rows in between. That is{" "}
              <Term id="lora">LoRA</Term>. A <Tex tex="d \times k" /> update needs <Tex tex="dk" /> numbers, and the pair needs only{" "}
              <Tex tex="r(d + k)" />. You met this idea in <a href="#math/linear-algebra">Linear algebra</a>.
            </>
          }
          ja={
            <>
              ファインチューニングは、各重み行列
              <Tex tex="W_0" />
              に、更新
              <Tex tex="\Delta W" />
              を足すことです。2021年に、MicrosoftのEdward Huらは、この更新の
              <Term id="rank">ランク</Term>
              は低い、つまり少数の方向が変化の大部分を担っている、と考えました。もしそうなら、更新は、縦長の細い行列
              <Tex tex="B" />
              と横長の細い行列
              <Tex tex="A" />
              の積として書けます。2つをつなぐ部分の幅は
              <Tex tex="r" />
              だけです。これが
              <Term id="lora">LoRA</Term>
              です。
              <Tex tex="d \times k" />
              の更新には
              <Tex tex="dk" />
              個の数が必要ですが、この2つの行列なら
              <Tex tex="r(d + k)" />
              個ですみます。この考え方は、<a href="#math/linear-algebra">線形代数</a>のページで出てきました。
            </>
          }
        />
      </p>
      <Formula
        tex="h = W_0 x + \frac{\alpha}{r} B A x"
        say={{
          en: "The layer's output is what the frozen matrix gives, plus a small correction: the input goes through A down to r numbers, then through B back up, scaled by α over r.",
          ja: "層の出力は、凍結した行列が出す値に、小さな補正を足したものです。入力はAでr個の数に縮められ、Bで元の大きさに戻され、α / r倍されます。",
        }}
        parts={[
          { tex: "W_0", means: { en: "the frozen weights, d × k", ja: "凍結した重み（d × k）" } },
          { tex: "A,\\ B", means: { en: "the trained pair, r × k and d × r. A starts random and B starts at 0, so the model starts unchanged", ja: "学習する2つの行列（r × kとd × r）。Aはランダム、Bは0から始めるので、最初はモデルが変わらない" } },
          { tex: "r", means: { en: "the rank, often 8 or 16", ja: "ランク。8や16がよく使われる" } },
          { tex: "\\alpha", means: { en: "a fixed scale. Dividing by r lets you change r without retuning the learning rate much", ja: "決まった倍率。rで割るので、rを変えても学習率をあまり調整し直さずにすむ" } },
        ]}
      />
      <p>
        <T
          en={
            <>
              Is a real update low-rank? Below is the update to one matrix of the tiny model from the previous page, after full
              fine-tuning on the six chats. That matrix is the widening matrix of the second block's MLP. The stage splits the
              update into its <Term id="singularValue">singular values</Term>, drawn as bars from largest to smallest, and keeps
              the r largest. That is the best rank-r copy of the update, which is what a perfect LoRA of that rank could learn.
            </>
          }
          ja={
            <>
              本物の更新は、本当にランクが低いのでしょうか？下にあるのは、前のページの小さなモデルを6件の会話でフルファインチューニングしたときの、ある1つの行列の更新です。その行列は、2つ目のブロックのMLPでベクトルを広げる行列です。ステージでは、この更新を
              <Term id="singularValue">特異値</Term>
              に分け、大きい順に棒で描いて、大きいほうからr個を保持します。こうしてできるのが、この更新をランクrでいちばんよく近似した行列で、そのランクの理想的なLoRAが学べる行列です。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Build an update from two thin matrices", ja: "2つの細い行列から更新を作る" }}
        hint={{
          en: "Start at rank 1. How much of the real update does it keep? Find the smallest rank that keeps 90%, and count how many numbers that needs. Then switch to random numbers. Why does the same rank keep so much less?",
          ja: "ランク1から始めましょう。本物の更新の何%が保持されるでしょうか？90%を保持できるいちばん小さいランクを探し、そのとき必要な数の個数を数えます。次に、ランダムな数に切り替えます。同じランクなのに、保持される割合がずっと少ないのはなぜでしょうか？",
        }}
      >
        <LowRankStage />
      </Stage>

      <h2>
        <T en="Train it, swap it, merge it" ja="学習し、付け替え、統合する" />
      </h2>
      <p>
        <T
          en={
            <>
              On GPT-3, with 175 billion parameters, LoRA cut the numbers to train by about 10,000 times and the GPU memory for training from 1.2 TB to 350 GB.
              Saved as rank 4 on two matrices per layer, each task took 35 MB instead of 350 GB. Even rank 1 was competitive. And after training, you can add{" "}
              <Tex tex="\tfrac{\alpha}{r} BA" /> into <Tex tex="W_0" /> once. This is <Term id="mergeAdapter">merging</Term>, and the merged model runs exactly as fast as the
              original. Or you can keep many adapters beside one frozen model and swap them per task.
            </>
          }
          ja={
            <>
              1750億パラメータのGPT-3では、LoRAによって、学習する数は約1万分の1に、学習に使うGPUのメモリは1.2 TBから350
              GBに減りました。各層の2つの行列をランク4で保存すると、1つのタスクの保存に必要な大きさは、350 GBではなく35
              MBになりました。ランク1でも、より高いランクに引けを取らない結果でした。さらに、学習が終わったら、
              <Tex tex="\tfrac{\alpha}{r} BA" />
              を
              <Tex tex="W_0" />
              に一度だけ足し込めます。これを
              <Term id="mergeAdapter">統合</Term>
              と呼び、統合したモデルは元のモデルとまったく同じ速さで動きます。あるいは、たくさんのアダプターを1つの凍結したモデルと一緒に保持しておき、タスクごとに付け替えることもできます。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Below, the same tiny base model gets real LoRA adapters on the query and value matrices of both blocks, the choice of the LoRA paper, with{" "}
              <Tex tex="\alpha = 4" />. One adapter learns the six color chats, and the other learns four chats about animal sounds. The base model never saw
              the template's three tokens, so each adapter also learns their embeddings, 48 more numbers. Hugging Face's PEFT library offers the same through
              its option <code>trainable_token_indices</code>. The tiny model's matrices are only 16 × 16, so here the adapters are a large share of the
              model. On a 4,096 × 4,096 matrix, rank 8 would be 0.4% of its numbers.
            </>
          }
          ja={
            <>
              下のステージでは、同じ小さなベースモデルの両方のブロックで、クエリとバリューの行列に本物のLoRAのアダプターをつけます。これはLoRAの論文と同じ選び方で、
              <Tex tex="\alpha = 4" />
              とします。一方のアダプターは色についての6件の会話を、もう一方は動物の鳴き声についての4件の会話を学習します。ベースモデルはテンプレートの3つのトークンを見たことがないので、それぞれのアダプターは、その埋め込みの48個の数も学習します。Hugging
              FaceのPEFTライブラリでは、<code>trainable_token_indices</code>
              というオプションで同じことができます。なお、小さなモデルの行列は16 × 16しかないので、ここではアダプターがモデルのかなりの割合を占めます。4,096 × 4,096の行列なら、ランク8でも数の0.4%です。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Train a LoRA, and change its rank", ja: "LoRAを学習し、ランクを変える" }}
        hint={{
          en: "Plug in the color adapter and read both answers. Then plug in the sound adapter, and then none. Which weights changed between them? Try every rank: how many numbers does each train, and does rank 1 still learn? Last, merge the adapter and compare the answers.",
          ja: "色のアダプターをつないで、2つの答えを読みましょう。次に鳴き声のアダプター、最後に「なし」を選びます。その間に、どの重みが変わったでしょうか？すべてのランクを試し、それぞれが学習する数の個数と、ランク1でも学習できるかを確かめます。最後に、アダプターを統合して、答えを比べましょう。",
        }}
      >
        <AdapterStage />
      </Stage>
      <p>
        <T
          en="In code, Hugging Face's PEFT library adds adapters to a model in a few lines. The example follows its quick tour, with LoRA on the query and value matrices of Llama 3.2 1B."
          ja="コードでは、Hugging FaceのPEFTライブラリを使うと、数行でモデルにアダプターをつけられます。次の例は、その入門ガイドにならい、Llama 3.2 1Bのクエリとバリューの行列にLoRAをつけるものです。"
        />
      </p>
      <CodeWalk
        code={PEFT.code}
        steps={[
          { lines: [1, 4], note: { en: "Load the base model as usual.", ja: "いつもどおり、ベースモデルを読み込みます。" } },
          {
            lines: [5, 5],
            note: {
              en: "r is the rank and lora_alpha is α, so the update is scaled by 16 / 8 = 2. target_modules names the matrices that get an adapter, in every layer.",
              ja: "rはランク、lora_alphaはαなので、更新は16 / 8 = 2倍されます。target_modulesは、すべての層のうち、どの行列にアダプターをつけるかを指定します。",
            },
          },
          {
            lines: [6, 7],
            note: {
              en: "get_peft_model freezes the base weights and adds A and B beside each target. The health check reports the numbers that train: 851,968 in the docs' run of this setup, 0.07% of the model.",
              ja: "get_peft_modelは、ベースの重みを凍結し、対象のそれぞれの横にAとBを加えます。ヘルスチェックは学習する数を表示します。ドキュメントにあるこの設定の例では851,968個で、モデル全体の0.07%です。",
            },
          },
          {
            lines: [9, 12],
            note: {
              en: "save_pretrained writes only the adapter, a few megabytes. merge_and_unload returns a plain model with W₀ + (α / r)·BA in each matrix. It does not change the model in place, so keep what it returns.",
              ja: "save_pretrainedが保存するのはアダプターだけで、数メガバイトです。merge_and_unloadは、各行列をW₀ + (α / r)·BAにしたふつうのモデルを返します。元のモデルをその場で書き換えるわけではないので、返り値を変数に保持して使いましょう。",
            },
          },
        ]}
      />

      <h2>
        <T en="QLoRA: keep the frozen model in 4 bits" ja="QLoRA：凍結したモデルを4ビットで保持する" />
      </h2>
      <p>
        <T
          en={
            <>
              With LoRA the frozen weights no longer need gradients or Adam's state, but they still fill memory. In 2023, Tim Dettmers and colleagues stored
              them in only 4 bits each. This is <Term id="qlora">QLoRA</Term>. Its <Term id="nf4">4-bit NormalFloat (NF4)</Term> format spaces the 16 possible
              values to suit weights that follow a <Term id="normalDistribution">normal distribution</Term>. Each weight is turned back into 16 bits just when
              it is needed, and only the LoRA matrices train, in 16 bits. Storing numbers with fewer bits is called <Term id="quantization">quantization</Term>, and a{" "}
              <a href="#infra/quantization">later page</a> covers it in detail.
            </>
          }
          ja={
            <>
              LoRAを使えば、凍結した重みには勾配もAdamの状態もいりません。それでも、重みそのものがメモリを占めています。そこで2023年に、Tim
              Dettmersらは、この重みを1つあたりたった4ビットで保存しました。これが
              <Term id="qlora">QLoRA</Term>
              です。QLoRAが使う
              <Term id="nf4">4ビットNormalFloat（NF4）</Term>
              という形式は、4ビットで表せる16個の値を、
              <Term id="normalDistribution">正規分布</Term>
              に従う重みに合うように並べたものです。重みは使う直前にだけ16ビットに戻され、学習するのはLoRAの行列だけで、こちらは16ビットのままです。数を少ないビットで保存することを
              <Term id="quantization">量子化</Term>
              と呼び、
              <a href="#infra/quantization">後のページ</a>
              で詳しく学びます。
            </>
          }
        />
      </p>
      <Callout kind="fact">
        <p>
          <T
            en="With QLoRA, a 65-billion-parameter model could be fine-tuned on a single GPU with 48 GB of memory, while matching full 16-bit fine-tuning on the paper's tasks. Its best chatbot, Guanaco, took 24 hours on one GPU and reached 99.3% of ChatGPT's score on the Vicuna benchmark, as judged there. LoRA is not free, though. In 2024, Biderman and others found that on code and math LoRA learns clearly less than full fine-tuning, and also forgets less of what the model knew."
            ja="QLoRAを使うと、650億パラメータのモデルを、48 GBのメモリを持つGPU 1台でファインチューニングできました。しかも、論文のタスクでは、16ビットのままでのフルファインチューニングと同じ性能でした。いちばんよいチャットボットのGuanacoは、GPU 1台で24時間学習し、Vicunaというベンチマークの評価で、ChatGPTの点数の99.3%に達しました。ただし、LoRAにも代償があります。2024年にBidermanらは、コードと数学では、LoRAはフルファインチューニングより学ぶ量がはっきり少ない一方、モデルが知っていたことを忘れる量も少ないことを示しました。"
          />
        </p>
      </Callout>
      <RealPhotos ids={["ga100-die"]} />
    </MotionConfig>
  );
}
