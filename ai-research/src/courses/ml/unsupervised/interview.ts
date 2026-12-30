import type { Interview } from "../../types";

export const interview: Interview = [
  {
    tracks: ["scientist", "engineer"],
    question: {
      en: "Does k-means always stop, and does it always find the best clustering?",
      ja: "k平均法は必ず止まりますか？また、いつも最良の分け方を見つけられますか？",
    },
    short: {
      en: "It always stops, because neither step can raise the average squared distance and there are only finitely many ways to group the points. It does not always find the best one, because the result depends on where the centers start.",
      ja: "どちらの手順でも距離の2乗の平均は増えず、点の分け方の数にも限りがあるので、必ず止まります。ただし、結果は中心の始めの位置で変わるため、最良の分け方になるとは限りません。",
    },
    answer: {
      en: "Giving each point to its nearest center can only shorten distances. Moving a center to the average of its points is the best position for those points. So the total goes down until nothing changes.\n\nThat end point may be a poor one. Two centers can share one real group while a third covers two groups. The usual remedies are to run it several times and keep the lowest cost, or to use k-means++, which spreads the starting centers far apart.",
      ja: "それぞれの点をもっとも近い中心に割り当てれば、距離は縮むか、変わらないかのどちらかです。また、点の平均の位置は、その点の集まりにとってもっともよい中心の位置です。そのため、合計は下がり続け、やがて何も変わらなくなります。\n\nしかし、止まった場所がよい答えとは限りません。1つのグループを2つの中心が分け合い、別の中心が2つのグループを受け持つこともあります。ふつうは、何度か動かして値がもっとも小さくなった結果を選ぶか、最初の中心を互いに離して置くk-means++を使います。",
    },
  },
  {
    tracks: ["scientist"],
    question: {
      en: "What does the first principal component tell you, and how do you compute it?",
      ja: "第1主成分から何がわかりますか？また、どのように計算しますか？",
    },
    short: {
      en: "It is the direction along which the data varies the most. You compute it as the eigenvector of the covariance matrix with the largest eigenvalue, or with a singular value decomposition of the centered data.",
      ja: "データがもっとも大きくばらつく方向がわかります。共分散行列の最大の固有値に対応する固有ベクトルとして求めるか、中心化したデータの特異値分解で求めます。",
    },
    answer: {
      en: "Subtract the average from every point first. The covariance matrix then holds, for each pair of features, the average of their product. An eigenvector is a direction that the matrix only stretches, and its eigenvalue, the amount of stretch, equals the variance along that direction.\n\nThe result depends on units. If one feature is in millimeters and another in kilometers, the first wins just because its numbers are larger. So scale the features first when their units differ. And large variance does not always mean useful. The direction that separates two categories may have little variance.",
      ja: "まず、すべての点から平均を引きます。すると、共分散行列の各マスには、2つの特徴量の積の平均が入ります。固有ベクトルとは、行列を掛けても向きが変わらず、伸び縮みだけする方向です。その倍率が固有値で、その方向の分散と等しくなります。\n\n結果は単位によって変わります。ある特徴量がミリメートルで、別の特徴量がキロメートルなら、数が大きいというだけで前者が選ばれます。そのため、単位が違うときは、先に大きさをそろえます。また、分散の大きい方向が役に立つ方向とは限りません。2つの種類を分ける方向の分散が、小さいこともあります。",
    },
  },
  {
    tracks: ["engineer"],
    question: {
      en: "You have ten million unlabeled documents and want to know what is in them. How would you start?",
      ja: "ラベルのない文書が1,000万件あります。どんな内容が含まれているかを知るために、何から始めますか？",
    },
    short: {
      en: "I would turn each document into a vector with an existing model, cluster the vectors with k-means, and read a few documents from each cluster. The reading matters, because an algorithm finds groups but does not say what they mean.",
      ja: "既存のモデルで各文書をベクトルに変え、k平均法でクラスタに分けてから、クラスタごとに数件ずつ読みます。アルゴリズムはグループを見つけても、その意味は教えてくれないので、実際に読むことが大切です。",
    },
    answer: {
      en: "Start on a random sample of perhaps 100,000 documents, so each experiment takes minutes. Try several values of k and several random starts. Groups that appear every time are more believable than groups that appear once.\n\nThen use the clusters. A cluster full of nearly identical pages points to duplicates, and a cluster of broken text points to a parsing bug. Large clusters show which topics dominate the data. Once the pipeline works on the sample, run it on everything.",
      ja: "まず、10万件ほどを無作為に選び、1回の実験が数分で終わるようにします。そして、kの値と始め方をいくつか変えて試します。毎回現れるグループは、一度だけ現れるグループよりも信頼できます。\n\n次に、クラスタを役立てます。ほとんど同じページばかりのクラスタがあれば重複が、壊れた文章ばかりのクラスタがあれば読み取り処理のバグが疑われます。大きなクラスタを見れば、どんな話題がデータの多くを占めているかもわかります。サンプルでうまくいったら、全体に適用します。",
    },
  },
];
