import type { Interview } from "../../types";

export const interview: Interview = [
  {
    tracks: ["engineer", "scientist"],
    question: {
      en: "What is the difference between model.eval() and torch.no_grad()? When do you need both?",
      ja: "model.eval() とtorch.no_grad() の違いは何ですか？両方が必要になるのはどんなときですか？",
    },
    short: {
      en: "model.eval() changes how some layers behave, such as dropout and batch normalization, while torch.no_grad() stops autograd from recording. You want both when you test a model.",
      ja: "model.eval() はドロップアウトやバッチ正規化などの層の動作を変え、torch.no_grad() はautogradの記録を止めます。モデルをテストするときは、両方が必要です。",
    },
    answer: {
      en: "They are independent. In eval mode alone, the results are right, but PyTorch still builds the graph and keeps the values for a backward pass, which wastes memory. With no_grad alone, memory is saved, but dropout still removes neurons, so the score is noisy and too low.\n\ntorch.inference_mode() is a stricter and faster version of no_grad. You cannot use its tensors directly in a later computation that needs gradients. After testing, call model.train() again, or the next epoch trains without dropout.",
      ja: "2つは互いに独立しています。評価モードだけなら、結果は正しいのですが、PyTorchは計算グラフを作り、バックワードパスのための値を保持し続けるので、メモリが無駄になります。反対にno_gradだけなら、メモリは節約できますが、ドロップアウトがニューロンを消し続けるので、成績がばらつき、実際より悪く出ます。\n\ntorch.inference_mode() は、no_gradをさらに厳しく、速くしたものです。その中で作ったテンソルは、あとで勾配が必要な計算にそのままでは使えません。また、テストが終わったら、もう一度model.train() を呼びます。忘れると、次のエポックはドロップアウトなしで学習することになります。",
    },
  },
  {
    tracks: ["engineer"],
    question: {
      en: "Your GPU has room for a batch of 8, but the recipe asks for a batch of 32. What can you do in the training loop?",
      ja: "GPUのメモリにはバッチサイズ8までしか入りませんが、手順では32が指定されています。学習ループをどう変えればよいですか？",
    },
    short: {
      en: "Use gradient accumulation. Run backward() on four batches of 8 with each loss divided by 4, then call step() and zero_grad() once.",
      ja: "勾配累積（gradient accumulation）を使います。8個ずつのバッチ4つについて、損失を4で割ってからbackward() を呼び、そのあとでstep() とzero_grad() を1回だけ呼びます。",
    },
    answer: {
      en: "This works because backward() adds to .grad. If the loss is a mean over the batch, the sum of four quarter-size means equals the mean over all 32 examples, so the update is the same as with a real batch of 32, apart from rounding.\n\nTwo things do not match. Batch normalization still sees only 8 examples at a time, and dropout draws different masks. The price is time, because each update now takes four forward and backward passes.",
      ja: "これがうまくいくのは、backward() が.gradに足していくからです。損失がバッチの平均なら、4分の1にした平均を4つ足すと、32個全体の平均と同じになります。そのため、丸め誤差を除けば、本物のバッチサイズ32と同じ更新になります。\n\nただし、同じにならないことが2つあります。バッチ正規化は一度に8個しか見ませんし、ドロップアウトで消えるニューロンも変わります。また、1回の更新に順伝播とバックワードパスが4回ずつ必要になるので、その分だけ時間もかかります。",
    },
  },
  {
    tracks: ["scientist", "engineer"],
    question: {
      en: "Your training loss does not go down. How do you look for the cause?",
      ja: "学習の損失が下がりません。どうやって原因を探しますか？",
    },
    short: {
      en: "First try to overfit a single small batch, which separates bugs in the code from problems with the data or the model's size. Then check the shapes, the gradients, and the learning rate, one at a time.",
      ja: "まず、小さなバッチ1つだけに過学習させられるか（丸暗記できるか）を試し、コードのバグなのか、データやモデルの大きさの問題なのかを切り分けます。次に、形、勾配、学習率を1つずつ確かめます。",
    },
    answer: {
      en: "Look at the very first loss too. A classifier with 10 classes that knows nothing should start near ln 10 ≈ 2.3. A very different number points to a wrong label, a wrong scale, or softmax applied twice, because nn.CrossEntropyLoss expects raw scores and applies softmax itself.\n\nThen print the shape of the model's output next to the shape of the target. Check that every parameter has a .grad that is not None and not 0. Try learning rates 10 times higher and lower. If the loss becomes nan, find the first step where it happens. Change one thing at a time, or you will not know what fixed it.",
      ja: "いちばん最初の損失も見ます。10クラスの分類器が何も知らない状態なら、ln 10 ≈ 2.3あたりから始まるはずです。大きく違えば、ラベルの間違い、値の大きさのずれ、あるいはソフトマックスの二重がけが疑われます。nn.CrossEntropyLossは、生のスコアを受け取り、ソフトマックスを自分でかけるからです。\n\n次に、モデルの出力の形と正解の形を並べて表示し、どのパラメータの.gradもNoneや0になっていないことを確かめます。学習率は、10倍と10分の1を試してみます。損失がnanになるなら、最初にそうなったステップを探します。ただし、変えるのは一度に1つだけにしましょう。そうしないと、何が効いたのかがわからなくなります。",
    },
  },
];
