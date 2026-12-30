import type { Interview } from "../../types";

export const interview: Interview = [
  {
    tracks: ["scientist", "engineer"],
    question: {
      en: "What happens to a Transformer without any positional encoding? Does the causal mask change your answer?",
      ja: "位置エンコーディングがまったくないTransformerは、どうなりますか？因果マスクがあると、答えは変わりますか？",
    },
    short: {
      en: "Without a mask, shuffling the input only shuffles the output, so the model cannot use word order at all. With a causal mask some order leaks in, because each token sees a different number of tokens before it.",
      ja: "マスクがなければ、入力を並べ替えると出力も同じように並べ替わるだけなので、語順をまったく使えません。因果マスクがあると、見えるトークンの数が場所ごとに違うので、順番の情報が少し入ってきます。",
    },
    answer: {
      en: "The property has a name, permutation equivariance. It follows from the formula. The scores, the softmax, and the weighted sum treat all tokens the same way, and the MLP works on each token alone.\n\nWith a causal mask the first token can only see itself, the second can see two tokens, and so on. A deep model can turn that into a sense of place. A 2022 study by Haviv and others trained language models without positional encoding and found them competitive with normal ones. In practice, models still use an encoding, because it gives the information directly and helps attention tell near tokens from far ones.",
      ja: "この性質は「置換同変性」と呼ばれ、式から直接導けます。スコア、ソフトマックス、重みつきの和は、どのトークンも同じように扱い、MLPはトークンごとに計算するからです。\n\n因果マスクがあると、最初のトークンは自分だけ、2番目のトークンは2つ、というように、見えるトークンの数が変わります。層の深いモデルは、これを場所の手がかりとして使えます。Havivらの2022年の研究は、位置エンコーディングなしで言語モデルを学習させ、ふつうのモデルに近い性能が出ることを示しました。それでも実際のモデルが位置エンコーディングを使うのは、情報が直接伝わり、近いトークンと遠いトークンを区別しやすくなるからです。",
    },
  },
  {
    tracks: ["scientist"],
    question: {
      en: "Why did RoPE replace learned position embeddings in most open language models?",
      ja: "公開されているほとんどの言語モデルで、学習型の位置埋め込みの代わりにRoPEが使われるようになったのは、なぜですか？",
    },
    short: {
      en: "Because its scores depend on the distance between tokens and not on their absolute places, and it adds no parameters. It also has no fixed last position, so its context can be extended later.",
      ja: "スコアが、絶対的な場所ではなくトークン間の距離で決まり、パラメータも増えないからです。さらに、最後の位置が決まっていないので、あとからコンテキストを伸ばすこともできます。",
    },
    answer: {
      en: "RoPE is applied to queries and keys inside every attention layer, not once at the input. So the position does not mix with the content in the residual stream, and the values stay untouched. The rotation keeps the length of each vector, so it does not disturb the scale of the scores.\n\nIt is easy to overstate this. A RoPE model does not work on longer texts by itself. The usual repair is to change the base or squeeze the positions, and then train a little on long texts. Learned tables can be stretched too, as vision Transformers do for larger images.",
      ja: "RoPEは、入力で1回だけではなく、すべてのアテンション層の中で、クエリとキーに使います。そのため、残差ストリームの中で位置と中身が混ざらず、バリューも変わりません。また、回転ではベクトルの長さが変わらないので、スコアの大きさにも影響しません。\n\nただし、言いすぎには注意しましょう。RoPEのモデルも、そのままでは長い文章をうまく扱えません。ふつうは、底を変えるか位置を縮めるかして、長い文章で少し追加学習します。学習型の表も引き伸ばせます。Vision Transformerは、大きな画像を読むときにそうしています。",
    },
  },
  {
    tracks: ["engineer"],
    question: {
      en: "You serve a RoPE model with a cache of keys and values. After a change, the first answer is fine, but later tokens turn into nonsense. What would you check?",
      ja: "RoPEのモデルを、キーとバリューのキャッシュを使って動かしています。あるコードの変更のあと、最初の答えは正常なのに、途中からおかしな文章になりました。何を調べますか？",
    },
    short: {
      en: "Check the position given to each new token. With a cache you feed one token at a time, and if its position restarts at 0, its query is turned by the wrong angle against every cached key.",
      ja: "新しいトークンに与えている位置を調べます。キャッシュを使うときはトークンを1つずつ入れるので、位置が毎回0に戻っていると、保存したすべてのキーに対して、クエリが間違った角度で回ってしまいます。",
    },
    answer: {
      en: "A quick test is to compare the logits of a run with the cache and one without it. They must agree up to rounding. If they agree for the first tokens and then drift, look at the positions first.\n\nOther common causes are padding on the left without shifting the positions, a cache that dropped its oldest entries without keeping their original positions, and a different base or scaling factor in training and serving. The last one is easy to miss, because short texts still look fine.",
      ja: "キャッシュを使った場合と使わない場合のロジットを比べると、すぐに確かめられます。丸め誤差を除いて、同じにならなければなりません。最初のトークンは同じで、途中からずれていくなら、まず位置を疑います。\n\nほかによくある原因は3つあります。左側にパディングを入れたのに位置をずらしていないこと、古いエントリを捨てたキャッシュが元の位置を保持していないこと、そして学習時と推論時で底や縮める倍率が違うことです。最後のものは、短い文章では正常に見えるので、見落としやすい間違いです。",
    },
  },
];
