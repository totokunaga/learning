import { MotionConfig } from "motion/react";
import { RealPhotos } from "../../../components/RealPhotos";
import { Callout, Stage, Term } from "../../../components/ui";
import { Formula } from "../../../components/viz";
import { T } from "../../../i18n";
import "./Lesson.css";
import { TemplateStage } from "./TemplateStage";
import { TuneStage } from "./TuneStage";

export default function SftLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <h2>
        <T en="A base model only continues text" ja="ベースモデルは、文章の続きを書くだけ" />
      </h2>
      <p>
        <T
          en={
            <>
              After <Term id="pretraining">pre-training</Term>, a model is very good at one job: <Term id="nextTokenPrediction">next-token prediction</Term>. This
              model is called a <Term id="baseModel">base model</Term>. Ask it "What is the capital of France?" and it may answer. It may also write three more
              questions, because on many web pages a question is followed by more questions. The base model has read text about almost everything, but nobody has told it
              that it is now an assistant in a conversation.
            </>
          }
          ja={
            <>
              <Term id="pretraining">事前学習</Term>
              を終えたモデルは、
              <Term id="nextTokenPrediction">次トークン予測</Term>
              という1つの仕事がとても得意です。このようなモデルを
              <Term id="baseModel">ベースモデル</Term>
              と呼びます。ベースモデルに「フランスの首都はどこですか？」と聞くと、答えることもありますが、質問をさらに3つ書き足すこともあります。ウェブページでは、質問のあとに別の質問が続くことがよくあるからです。ベースモデルはあらゆる話題の文章を読んでいますが、自分が会話の中のアシスタントであることは、まだだれにも教わっていません。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              The fix is <Term id="fineTuning">fine-tuning</Term>, which trains the same model a little more on new examples. The first and simplest kind is{" "}
              <Term id="supervisedFineTuning">supervised fine-tuning (SFT)</Term>. People write conversations with good answers, and the model learns to predict
              those answers token by token, with the same <Term id="crossEntropy">cross-entropy</Term> loss as before. In 2022, OpenAI's InstructGPT started from GPT-3
              with SFT, followed by the reinforcement learning you will meet later in this phase. People preferred the answers of the tuned
              1.3-billion-parameter model to those of the original 175-billion-parameter GPT-3, a model more than 100 times larger. Everything that comes after
              pre-training is called post-training, and SFT is usually its first step.
            </>
          }
          ja={
            <>
              そこで行うのが
              <Term id="fineTuning">ファインチューニング</Term>
              です。同じモデルを、新しい例を使ってもう少しだけ学習させます。そのうち最初に行う、いちばん単純な方法が
              <Term id="supervisedFineTuning">教師ありファインチューニング（SFT）</Term>
              です。人がよい答えの入った会話を書き、モデルはその答えをトークンごとに予測できるように学習します。損失は、これまでと同じ
              <Term id="crossEntropy">交差エントロピー</Term>
              です。2022年のOpenAIのInstructGPTでは、GPT-3にまずSFTを行い、続けて、このフェーズの後半で学ぶ強化学習を行いました。その結果、評価者は、学習後の13億パラメータのモデルの答えを、100倍以上大きい元の1750億パラメータのGPT-3の答えよりも好みました。事前学習のあとに行う学習をまとめて事後学習と呼び、SFTはふつう、その最初のステップです。
            </>
          }
        />
      </p>

      <h2>
        <T en="A chat is one long row of tokens" ja="会話は、1列に並んだトークン" />
      </h2>
      <p>
        <T
          en={
            <>
              A model reads one row of tokens, so a conversation has to be written as one. A <Term id="chatTemplate">chat template</Term> fixes how. It puts{" "}
              <Term id="specialToken">special tokens</Term> around each message to say who is speaking and where the message ends. There are three roles. The
              system message sets the rules, the user asks, and the assistant answers. ChatML, which Qwen models use, starts each message with{" "}
              <code>{"<|im_start|>"}</code> and ends it with <code>{"<|im_end|>"}</code>. Llama 3 uses <code>{"<|start_header_id|>"}</code> and{" "}
              <code>{"<|eot_id|>"}</code>. A model works well only with the template it was tuned on.
            </>
          }
          ja={
            <>
              モデルが読むのは1列に並んだトークンなので、会話も1列に書く必要があります。その書き方を決めるのが
              <Term id="chatTemplate">チャットテンプレート</Term>
              です。チャットテンプレートでは、各メッセージの前後に
              <Term id="specialToken">特殊トークン</Term>
              を置いて、だれが話しているかと、メッセージがどこで終わるかを示します。役割は3つあり、システムのメッセージがルールを決め、ユーザーが質問し、アシスタントが答えます。たとえば、Qwenのモデルが使うChatMLでは、各メッセージを
              <code>{"<|im_start|>"}</code>
              で始めて
              <code>{"<|im_end|>"}</code>
              で終えます。Llama 3は
              <code>{"<|start_header_id|>"}</code>
              と
              <code>{"<|eot_id|>"}</code>
              を使います。モデルは、学習したときと同じテンプレートで使わないと、うまく動きません。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              The model reads the whole row, but it should not learn to write all of it. The user's question is given, not something to imitate. So SFT uses a{" "}
              <Term id="lossMask">loss mask</Term> that keeps only the answers in the loss. Hugging Face's TRL library does this by default when the data comes as
              separate prompts and completions, and its option <code>assistant_only_loss</code> does it for chats.
            </>
          }
          ja={
            <>
              モデルは列全体を読みますが、そのすべてを書けるように学習するべきではありません。ユーザーの質問は与えられるものであって、まねするものではないからです。そこでSFTでは、
              <Term id="lossMask">損失マスク</Term>
              を使い、答えの部分だけを損失に数えます。Hugging
              FaceのTRLライブラリは、データがプロンプトとその続きに分かれているときは、これを初期設定で行います。会話のデータでは、<code>assistant_only_loss</code>
              というオプションで同じことができます。
            </>
          }
        />
      </p>
      <Formula
        tex="\mathcal{L} = -\frac{1}{|A|} \sum_{t \in A} \log p_\theta(x_t \mid x_{<t})"
        say={{
          en: "The loss is the average surprise of the model at each answer token, given every token before it. Tokens outside the answers are read but not counted.",
          ja: "損失は、答えのトークンそれぞれについて、それより前のすべてのトークンを読んだモデルが受けた驚きの平均です。答え以外のトークンは読まれますが、数えられません。",
        }}
        parts={[
          { tex: "A", means: { en: "the places whose token belongs to an answer, or ends one", ja: "答えに属するトークン、または答えを終えるトークンの位置" } },
          { tex: "x_t", means: { en: "the token at place t", ja: "t番目のトークン" } },
          { tex: "p_\\theta", means: { en: "the probability the model with weights θ gives", ja: "重みθのモデルが与える確率" } },
        ]}
      />
      <Stage
        title={{ en: "Which tokens carry loss?", ja: "どのトークンが損失の対象か" }}
        hint={{
          en: "Click every token you think the model should learn to write, then check. Did you mark the special token after each answer? Then switch the loss to every token. What would the model learn to write that it should only read?",
          ja: "モデルが書けるようになるべきだと思うトークンを、すべてクリックしてから確かめましょう。それぞれの答えのあとにある特殊トークンにも、印をつけたでしょうか？次に、損失の対象をすべてのトークンに切り替えます。本来は読むだけでよいのに、モデルが書けるようになってしまうのは何でしょうか？",
        }}
      >
        <TemplateStage />
      </Stage>

      <h2>
        <T en="A few careful examples can be enough" ja="丁寧に選んだ少しの例で足りることもある" />
      </h2>
      <p>
        <T
          en={
            <>
              Where do the conversations come from? In 2021, Google's FLAN rewrote more than 60 existing language tasks as instructions and tuned a
              137-billion-parameter model on them. Tuning on tasks written as instructions is called <Term id="instructionTuning">instruction tuning</Term>. On 20 of
              25 tasks it had never been tuned on, the model then beat GPT-3 when neither was given examples. In 2023, Meta's LIMA tuned a 65-billion-parameter LLaMA on only 1,000 carefully chosen examples. People
              rated its answers as good as or better than GPT-4's in 43% of cases. The authors concluded that a model learns almost all of its knowledge in
              pre-training, and that fine-tuning mostly picks the format.
            </>
          }
          ja={
            <>
              会話のデータは、どこから来るのでしょうか？2021年にGoogleが発表したFLANでは、既存の60種類以上の言語タスクを指示の形に書き直し、それを使って1370億パラメータのモデルを学習しました。このように、指示の形にしたタスクで学習することを
              <Term id="instructionTuning">インストラクションチューニング</Term>
              と呼びます。こうして学習したモデルは、学習に使っていない25種類のタスクのうち20種類で、どちらにも例を与えない条件で、GPT-3を上回りました。2023年のMetaのLIMAでは、650億パラメータのLLaMAを、丁寧に選んだわずか1,000件の例で学習しました。評価者は、43%の場面で、その答えをGPT-4の答えと同等かそれ以上によいと判断しました。そこから著者たちは、モデルは知識のほとんどを事前学習で身につけ、ファインチューニングがおもに行うのは答えの形式を選ぶことだ、と結論づけています。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Below you can test that on a model of your own. It is the tiny Transformer you met in <a href="#nlp/transformer">Transformer architecture</a>, pre-trained in your browser on 82
              short lines of made-up web text. The lines tell the color of 12 things and the sound of 6 animals, and some are quiz pages with questions and no
              answers. Then it is fine-tuned on 6 chats, each asking the color of one thing, with the template tokens <code>{"<|user|>"}</code>,{" "}
              <code>{"<|assistant|>"}</code>, and <code>{"<|end|>"}</code>. Only the answers carry loss.
            </>
          }
          ja={
            <>
              これを、あなた自身のモデルで確かめてみましょう。使うのは、<a href="#nlp/transformer">Transformerの構造</a>のページに出てきた小さなTransformerで、架空のウェブの短い文章82行を使って、ブラウザの中で事前学習します。文章には、12個の物の色と6種類の動物の鳴き声が書かれていて、質問だけが並んで答えのないクイズのページもあります。そのあと、1つの物の色をたずねる会話6件でファインチューニングします。テンプレートのトークンは
              <code>{"<|user|>"}</code>
              、
              <code>{"<|assistant|>"}</code>
              、
              <code>{"<|end|>"}</code>
              で、損失の対象は答えだけです。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Fine-tune a tiny model", ja: "小さなモデルをファインチューニングする" }}
        hint={{
          en: "Start at step 0 and read what the base model writes. Move the steps up until it answers and stops. Is it right about the thing no chat asked about? What happens to the animal question, and to the plain sentence? Then switch to the data with two mistakes.",
          ja: "まずステップ0で、ベースモデルが何を書くかを読みましょう。次に、答えて止まるようになるまでステップ数を上げます。どの会話にも出てこない物について、正しく答えているでしょうか？動物についての質問と、ふつうの文章はどうなるでしょうか？最後に、間違いが2件あるデータに切り替えてみましょう。",
        }}
      >
        <TuneStage />
      </Stage>
      <Callout kind="idea">
        <p>
          <T
            en="LIMA's authors call their claim the Superficial Alignment Hypothesis. It says that knowledge comes from pre-training and SFT teaches which style to use. It is a hypothesis, not a settled fact. The toy above shows both sides. The format spreads to a thing no chat mentioned, but a mistake spreads too, because the model copies whatever the examples do."
            ja="LIMAの著者たちは、この主張を「表面的なアラインメント仮説（Superficial Alignment Hypothesis）」と呼んでいます。知識は事前学習から来て、SFTが教えるのはどの話し方を使うかだ、という考えです。ただし、これは仮説であって、確かめられた事実ではありません。上の小さなモデルでは、その両面が見えます。どの会話にも出てこない物にも形式は広がりますが、間違いも同じように広がります。モデルは、例のとおりに何でもまねるからです。"
          />
        </p>
      </Callout>

      <h2>
        <T en="What fine-tuning takes away" ja="ファインチューニングが奪うもの" />
      </h2>
      <p>
        <T
          en={
            <>
              Fine-tuning moves the same weights that hold the old knowledge. Train long enough on a narrow set of chats and the model gets worse at everything
              else. This is <Term id="catastrophicForgetting">catastrophic forgetting</Term>. McCloskey and Cohen reported it in 1989 and named it catastrophic
              interference. With only a few
              examples there is also <Term id="overfitting">overfitting</Term>. The model learns those exact chats and answers every new question in their
              shape, as the toy answered the animal question with a color.
            </>
          }
          ja={
            <>
              ファインチューニングで動かすのは、古い知識を蓄えているのと同じ重みです。そのため、限られた種類の会話で長く学習すると、それ以外のことがすべて下手になっていきます。これを
              <Term id="catastrophicForgetting">破滅的忘却</Term>
              と呼びます。1989年にMcCloskeyとCohenがこの現象を報告し、破滅的干渉（catastrophic interference）と名づけました。さらに、例が少ないと
              <Term id="overfitting">過学習</Term>
              も起きます。モデルはその会話をそのまま覚え、新しい質問にもすべて同じ形で答えてしまうのです。上の小さなモデルが動物についての質問に色で答えたのも、このためです。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Practitioners use a few defenses. They train for few steps with a small learning rate, mix in many kinds of tasks, and add some pre-training text to
              each batch. InstructGPT did the last one during its reinforcement learning stage, to win back scores it had lost on public tests. Another way is to
              change only a small add-on and leave the original weights alone. That is the subject of the <a href="#align/peft">next page</a>.
            </>
          }
          ja={
            <>
              そこで、実際にはいくつかの対策をとります。ステップ数を少なくして学習率を小さくしたり、多くの種類のタスクを混ぜたり、各バッチに事前学習の文章を少し加えたりします。InstructGPTは、強化学習の段階で最後の方法を使い、公開されたテストで下がった点数を取り戻しました。また、元の重みはそのままにして、小さな追加部品だけを変える方法もあります。それが
              <a href="#align/peft">次のページ</a>
              の内容です。
            </>
          }
        />
      </p>
      <RealPhotos ids={["eliza-conversation"]} />
    </MotionConfig>
  );
}
