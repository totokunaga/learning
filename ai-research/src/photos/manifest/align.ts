import type { PhotoSpec } from "../types";

export const photos = [
  {
    id: "eliza-conversation",
    file: "File:ELIZA conversation.png",
    alt: { en: "A text conversation on a terminal with ELIZA, which answers each of the user's sentences with a question", ja: "端末に表示された、ELIZAとの文字による会話。ELIZAは、利用者の文のそれぞれに質問で返している" },
    caption: {
      en: "A conversation with a 2005 re-creation of ELIZA, a program Joseph Weizenbaum described in 1966. ELIZA answered with rules a person wrote by hand. An assistant today learns its role from examples, through SFT.",
      ja: "ELIZAを2005年に再現したプログラムとの会話です。ELIZAは、Joseph Weizenbaumが1966年に発表したプログラムで、人が手で書いた規則に従って答えていました。今のアシスタントは、その役割をSFTによって例から学びます。",
    },
  },
  {
    id: "ga100-die",
    file: "File:GA100 Die Shot.jpg",
    alt: { en: "A photo of a bare silicon chip, a large rectangle divided into many repeating blocks", ja: "むき出しのシリコンチップの写真。大きな長方形が、繰り返し並ぶ多くの区画に分かれている" },
    caption: {
      en: "The GA100 chip inside NVIDIA's A100 GPU, a common machine for training in the early 2020s. An A100 card holds 40 or 80 GB of memory, while full fine-tuning of a 7-billion-parameter model with Adam needs about 112 GB.",
      ja: "NVIDIAのGPU、A100に使われているGA100チップです。A100は、2020年代前半の学習でよく使われました。A100のカードのメモリは40 GBか80 GBですが、70億パラメータのモデルをAdamでフルファインチューニングするには、約112 GBが必要です。",
    },
  },
  {
    id: "gesner-distilling",
    file: "File:C. Gesner, The newe jewell of health Wellcome M0012934.jpg",
    alt: { en: "An old woodcut of two men working a tall still that stands on a furnace", ja: "炉の上に置かれた背の高い蒸留器を、2人の男性が扱っている古い木版画" },
    caption: {
      en: "A master and his assistant distilling alcohol, in Conrad Gesner's The Newe Jewell of Health (1576). Distillation in chemistry boils off a small, pure part of a mixture. Knowledge distillation borrows the word, because a small model keeps what matters from a big one.",
      ja: "コンラート・ゲスナーの本の英語版（1576年）にある、親方と助手がアルコールを蒸留する様子です。化学の蒸留は、混合物から純粋な一部だけを取り出します。知識蒸留がこの言葉を借りたのは、小さなモデルが、大きなモデルの大事なところを保持するからです。",
    },
  },
  {
    id: "skinner-pigeon",
    file: "File:UNMSM PsiExperimental 1998 2.jpg",
    alt: { en: "Two people in lab coats beside a small box with a white pigeon inside, one of them taking notes", ja: "白いハトが入った小さな箱のそばに白衣の2人が立ち、1人がメモを取っている" },
    caption: {
      en: "A pigeon in a handmade Skinner box, in a demonstration of a conditioning experiment at a university in Lima, 1998. The box rewards an action, and the bird makes it more often. One root of reinforcement learning is this study of trial-and-error learning in animals.",
      ja: "1998年、リマの大学で行われた条件づけの実験のデモで、手作りのスキナー箱に入ったハトです。箱がある行動に報酬を与えると、鳥はその行動をより多く行うようになります。強化学習の源の1つは、こうした動物の試行錯誤による学習の研究です。",
    },
  },
  {
    id: "phoropter",
    file: "File:Man at Phoropter.jpg",
    alt: { en: "A man looking into a phoropter, the eye-exam instrument with many lenses", ja: "多くのレンズを持つ視力検査の器具、フォロプターをのぞき込む男性" },
    caption: {
      en: "At an eye exam, the examiner shows two lenses in turn through the phoropter and asks which is clearer, one or two. A prescription is built from such pairwise answers. Reward models learn from pairwise answers too, because people find it hard to give consistent scores as numbers.",
      ja: "視力検査では、フォロプターで2つのレンズを順に見せ、「1と2、どちらがはっきり見えますか？」と尋ねます。処方は、こうした2択の答えから組み立てられます。報酬モデルも2択の答えから学びます。人は、点数を数字で一貫してつけるのが苦手だからです。",
    },
  },
  {
    id: "taste-test",
    file: "File:Taste Testing097.jpg",
    alt: { en: "A person in a testing booth takes a food sample through a small hatch, below a computer screen and keyboard", ja: "試験用のブースで、画面とキーボードの下の小さな窓口から食品のサンプルを受け取る人" },
    caption: {
      en: "A participant in a taste test takes a sample through the hatch of a booth and enters her judgment on the computer. Preference optimization gathers people's judgments of answers in a similar way, and then trains the model toward the answers they preferred.",
      ja: "味見の調査で、参加者がブースの窓口からサンプルを受け取り、その判断をコンピュータに入力しています。選好最適化でも、同じように答えについての人の判断を集め、人が好んだ答えに近づくようにモデルを学習させます。",
    },
  },
  {
    id: "scantron",
    file: "File:Scantron 888P+ machine.jpg",
    alt: { en: "A beige Scantron 888P+ machine labeled OMR Test Scorer, with a panel of key-marking instructions", ja: "マークシートの採点機であることを示すラベルのついた、ベージュ色のScantron 888P+という機械。正答の記入のしかたを示す説明板がある" },
    caption: {
      en: "The Scantron 888P+ grades multiple-choice answer sheets in schools. Like other optical mark readers, it looks for marks only at fixed places on the sheet, so a right answer written anywhere else earns nothing. A verifier in RLVR is just as literal about where the answer must be.",
      ja: "Scantron 888P+は、学校で選択式の答案用紙を採点する機械です。ほかの光学式マーク読み取り装置と同じく、用紙の決まった位置にあるマークしか見ないので、正しい答えでもほかの場所に書いたら点になりません。RLVRの検証器も、答えをどこに書くかについて同じくらい融通がききません。",
    },
  },
] as const satisfies readonly PhotoSpec[];
