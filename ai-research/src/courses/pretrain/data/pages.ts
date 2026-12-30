import type { Bi } from "../../../i18n";

/**
 * A made-up crawl of 15 short web pages. In English the dataset is for an English model, in Japanese for a Japanese
 * one, so the page in another language is Spanish in the first and Chinese in the second. Lines are split with "\n".
 */
export type Truth = "useful" | "junk";
export type Page = { id: string; site: string; truth: Truth; text: Bi; why: Bi };

export const PAGES: readonly Page[] = [
  {
    id: "tides",
    site: "ocean-notes.example",
    truth: "useful",
    why: { en: "A clear explanation, written by a person for people.", ja: "人が人に向けて書いた、わかりやすい説明です。" },
    text: {
      en: "Tides are the slow rise and fall of the sea. They happen because the Moon pulls on the water of the Earth, and the Sun pulls too, but less. Most coasts see two high tides and two low tides each day. When the Sun and the Moon line up, their pulls add together and the tides grow larger. These are called spring tides, although they have nothing to do with the season.",
      ja: "潮の満ち引きは、海面がゆっくり上がったり下がったりする現象です。月の引力が地球の海水を引き寄せることで起こり、太陽の引力も、月より弱いながら働いています。多くの海岸では、1日に2回の満潮と2回の干潮があります。太陽と月が一直線に並ぶと、2つの引力が合わさって、潮の差が大きくなります。これを大潮と呼びます。",
    },
  },
  {
    id: "bees",
    site: "insect-world.example",
    truth: "useful",
    why: { en: "Facts with a name and a date, in full sentences.", ja: "人名と年を含む事実が、きちんとした文で書かれています。" },
    text: {
      en: "Honey bees tell each other where to find flowers by dancing. A bee that returns to the hive walks in a figure eight and shakes its body in the middle. The angle of the dance shows the direction of the flowers compared with the Sun, and the length of the shaking shows how far away they are. Karl von Frisch shared a Nobel Prize in 1973 for this discovery.",
      ja: "ミツバチは、ダンスをして、花のある場所を仲間に伝えます。巣に戻ったハチは8の字を描くように歩き、その真ん中で体を震わせます。ダンスの角度は太陽から見た花の方向を、震える時間の長さは花までの距離を表しています。カール・フォン・フリッシュは、この発見によって1973年にノーベル賞を共同で受賞しました。",
    },
  },
  {
    id: "recipe",
    site: "home-kitchen.example",
    truth: "useful",
    why: { en: "A real recipe. Lists are a normal way to write one.", ja: "本物のレシピです。レシピを箇条書きで書くのは、ごく普通のことです。" },
    text: {
      en: "- Pancakes for two people\n- 1 cup of flour and 1 egg\n- 1 cup of milk and 2 spoons of sugar\n- Mix everything with a fork until the batter is smooth\n- Heat a pan with a little butter\n- Pour in half of the batter\n- Cook each side for about 2 minutes, then serve with fruit",
      ja: "・2人分のパンケーキ\n・小麦粉1カップと卵1個\n・牛乳1カップと砂糖を大さじ2\n・生地がなめらかになるまで、フォークで混ぜる\n・フライパンにバターを少し入れて温める\n・生地の半分を流し入れる\n・片面を2分ほど焼き、裏返してもう2分焼いたら、果物を添えてできあがり",
    },
  },
  {
    id: "forum",
    site: "bike-forum.example",
    truth: "useful",
    why: { en: "Casual, but it holds a real answer to a real question.", ja: "くだけた書き方ですが、本当の質問への本当の答えです。" },
    text: {
      en: "my chain keeps slipping when i climb hills, any ideas?? reply: check if the chain is worn, mine was stretched after 3000 km. you can measure it with a ruler, 12 links should be 12 inches. if it is longer then replace the chain and probably the cassette too. worked for me!!",
      ja: "坂を登るとチェーンが外れるんだけど、原因わかる人いる？？ 返信：チェーンが伸びてないか見てみて。うちのは3000kmで伸びてた。定規で測れるよ。12コマで30.5cmより長かったら交換。ついでにスプロケットも替えたほうがいいかも。これで直った！！",
    },
  },
  {
    id: "haiku",
    site: "haiku-daily.example",
    truth: "useful",
    why: { en: "A famous poem from the 1600s. Short is not the same as bad.", ja: "1600年代の有名な句です。短いからといって、質が低いわけではありません。" },
    text: {
      en: "Today's haiku, by Matsuo Basho. An old pond. A frog jumps in. The sound of water.",
      ja: "今日の一句は、松尾芭蕉です。「古池や　蛙飛び込む　水の音」",
    },
  },
  {
    id: "code",
    site: "learn-js.example",
    truth: "useful",
    why: { en: "A small programming lesson. Code is useful text too.", ja: "短いプログラミングの解説です。コードも役に立つテキストです。" },
    text: {
      en: "To repeat a step three times in JavaScript, write a loop. The counter starts at 0 and grows by one each time, and the loop stops when it reaches 3.\nfor (let i = 0; i < 3; i++) { console.log(i); }\nThe program prints 0, 1, and 2. Change the 3 to repeat the step more often.",
      ja: "JavaScriptで同じ処理を3回繰り返すには、ループを書きます。カウンターは0から始まって1回ごとに1ずつ増え、3になると止まります。\nfor (let i = 0; i < 3; i++) { console.log(i); }\nこのプログラムは、0、1、2を表示します。3の部分を変えると、繰り返す回数を変えられます。",
    },
  },
  {
    id: "library",
    site: "town-news.example",
    truth: "useful",
    why: { en: "Local news. It is useful, but it holds a person's email address.", ja: "地域のニュースで役に立ちますが、個人のメールアドレスが入っています。" },
    text: {
      en: "The town library will open a new reading room next Monday. Residents can read books, newspapers, and old maps of the town from nine in the morning until eight at night. Volunteers who want to help with the move can write to the librarian at m.tanaka@town-library.example before Friday.",
      ja: "町の図書館に、来週の月曜日から新しい閲覧室ができます。住民は、本や新聞、町の古い地図を、朝9時から夜8時まで読むことができます。引っ越しを手伝ってくれるボランティアの方は、金曜日までに司書の田中さん（m.tanaka@town-library.example）へ連絡してください。",
    },
  },
  {
    id: "tides-copy",
    site: "free-facts.example",
    truth: "junk",
    why: { en: "A copy of the tides page with one line added.", ja: "潮の満ち引きのページを写して、1行足しただけのものです。" },
    text: {
      en: "Tides are the slow rise and fall of the sea. They happen because the Moon pulls on the water of the Earth, and the Sun pulls too, but less. Most coasts see two high tides and two low tides each day. When the Sun and the Moon line up, their pulls add together and the tides grow larger. These are called spring tides, although they have nothing to do with the season. Like and share this fact with your friends!",
      ja: "潮の満ち引きは、海面がゆっくり上がったり下がったりする現象です。月の引力が地球の海水を引き寄せることで起こり、太陽の引力も、月より弱いながら働いています。多くの海岸では、1日に2回の満潮と2回の干潮があります。太陽と月が一直線に並ぶと、2つの引力が合わさって、潮の差が大きくなります。これを大潮と呼びます。この豆知識を友達にシェアしよう！",
    },
  },
  {
    id: "abroad",
    site: "world-news.example",
    truth: "junk",
    why: {
      en: "Good text, but in Spanish, and this dataset is for an English model.",
      ja: "よい文章ですが中国語で、このデータセットは日本語のモデル用です。",
    },
    text: {
      en: "La biblioteca municipal abrirá una nueva sala de lectura el próximo lunes. Los vecinos podrán consultar libros, periódicos y mapas antiguos de la ciudad, de nueve de la mañana a ocho de la noche.",
      ja: "市图书馆将于下周一开放新的阅览室。市民可以在这里阅读图书、报纸和城市的老地图，开放时间为上午九点至晚上八点。",
    },
  },
  {
    id: "flights",
    site: "cheap-flights-best.example",
    truth: "junk",
    why: { en: "Search words stacked up to attract clicks, with no sentences.", ja: "クリックを集めるために検索語を並べただけで、文になっていません。" },
    text: {
      en: "cheap flights cheap flights best cheap flights tickets cheap hotel deals best price flights cheap cheap flights online booking cheap flights today best deals flights cheap tickets hotels flights cheap low cost flights",
      ja: "格安航空券 格安 航空券 最安値 格安ホテル 航空券 予約 格安航空券 今すぐ 最安 激安 航空券 格安 ホテル 予約 最安値 格安航空券 激安ホテル 航空券 最安",
    },
  },
  {
    id: "menu",
    site: "city-portal.example",
    truth: "junk",
    why: { en: "Menus and a cookie notice. No content at all.", ja: "メニューとクッキーの案内だけで、中身がありません。" },
    text: {
      en: "Home | News | Sports | Weather | Contact | Login\nThis site uses cookies. Accept all cookies?\nCopyright 2024. All rights reserved.",
      ja: "ホーム | ニュース | スポーツ | 天気 | お問い合わせ | ログイン\nこのサイトはクッキーを使用しています。\n© 2024 無断転載を禁じます。",
    },
  },
  {
    id: "template",
    site: "new-theme.example",
    truth: "junk",
    why: { en: "Placeholder text that nobody replaced.", ja: "差し替えられないまま残った、ダミーの文章です。" },
    text: {
      en: "Welcome to our new website. Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.",
      ja: "新しいサイトへようこそ。ここにはダミーテキストが入ります。この文章はダミーです。文字の大きさや行間を確かめるために入れています。ここにはダミーテキストが入ります。この文章はダミーです。",
    },
  },
  {
    id: "hashtags",
    site: "photo-share.example",
    truth: "junk",
    why: { en: "One sentence buried under tags.", ja: "1文だけの投稿が、タグに埋もれています。" },
    text: {
      en: "Sunday brunch with the best people in the world, and the best coffee #brunch #food #foodie #instafood #yum #sunday #love #friends #happy #weekend #coffee #goodvibes #photooftheday #delicious #instagood #tasty #morning #cafe",
      ja: "最高の仲間と、日曜日のブランチを楽しみました。パンケーキもコーヒーも、本当においしかったです #ブランチ #カフェ #朝ごはん #グルメ #日曜日 #いいね #友達 #幸せ #週末 #コーヒー #おいしい #休日",
    },
  },
  {
    id: "product",
    site: "product-catalog.example",
    truth: "junk",
    why: { en: "Written by a program to fill a shop with pages.", ja: "ショップのページを埋めるために、プログラムが書いた文章です。" },
    text: {
      en: "Product 4471 is a great product. Buy product 4471 today. Product 4471 has the best quality and the best price. Product 4471 is the product that you need. Click here to buy product 4471 with free shipping and the best price of product 4471.",
      ja: "商品4471は素晴らしい商品です。今すぐ商品4471を買いましょう。商品4471は品質も価格も最高です。あなたに必要なのは商品4471です。ここをクリックして、送料無料で商品4471を購入してください。商品4471を今すぐ。",
    },
  },
  {
    id: "quiz",
    site: "quiz-answers.example",
    truth: "junk",
    why: { en: "It copies a question from the test set, with its answer.", ja: "テストデータの問題を、答えごと写しています。" },
    text: {
      en: "Answers to today's science quiz. Question: which gas do plants take in from the air to make their food? Choices: oxygen, carbon dioxide, nitrogen, helium. Answer: carbon dioxide. Share your score with your friends and come back tomorrow for more.",
      ja: "今日の理科クイズの答えです。問題：植物が栄養を作るために、空気から取り込む気体はどれでしょう？選択肢：酸素、二酸化炭素、窒素、ヘリウム。答え：二酸化炭素。点数を友達に知らせて、明日もまた挑戦してください。",
    },
  },
];

/** The benchmark the model will be tested on. Its questions must not be in the training data. */
export const TEST_SET: Bi<readonly string[]> = {
  en: [
    "Which gas do plants take in from the air to make their food? Choices: oxygen, carbon dioxide, nitrogen, helium. Answer: carbon dioxide",
    "How many legs does a spider have? Choices: six, eight, ten, twelve. Answer: eight",
    "Which planet is closest to the Sun? Choices: Venus, Earth, Mercury, Mars. Answer: Mercury",
  ],
  ja: [
    "植物が栄養を作るために、空気から取り込む気体はどれでしょう？選択肢：酸素、二酸化炭素、窒素、ヘリウム。答え：二酸化炭素",
    "クモの脚は何本でしょう？選択肢：6本、8本、10本、12本。答え：8本",
    "太陽にいちばん近い惑星はどれでしょう？選択肢：金星、地球、水星、火星。答え：水星",
  ],
};

/**
 * Raw web text that the quality model learns to avoid: shop pages, menus, ads, and comment spam. The text it learns to
 * like is a book, as GPT-3's filter learned from curated text against raw Common Crawl.
 */
export const RAW_WEB: Bi<readonly string[]> = {
  en: [
    "Buy now and save 50%! Best price guaranteed. Free shipping on all orders over $25. Click here to order today.",
    "Home | About us | Products | Services | Blog | Contact us | Privacy policy | Terms of use | Sitemap",
    "Top 10 best deals of the year!!! You won't believe number 7. Click to see more deals now.",
    "Sign up for our newsletter to get the latest offers. Enter your email address. Subscribe. Unsubscribe at any time.",
    "lol same here!! thx 4 sharing, plz post more pics. follow me back. check out my page for free stuff",
    "Product description: high quality product, great price, fast delivery. Product size: large. Product color: black. Buy product.",
    "Login | Register | Forgot password? | My account | My orders | Cart (0) | Checkout | Help",
    "cheap hotels best price booking deals online cheap travel tickets discount offers sale today only",
  ],
  ja: [
    "今すぐ購入で50%オフ！最安値保証。3000円以上のご注文で送料無料。ご注文はこちらをクリック。",
    "ホーム | 会社概要 | 商品一覧 | サービス | ブログ | お問い合わせ | プライバシーポリシー | 利用規約 | サイトマップ",
    "今年いちばんのお得情報トップ10！！7番目は信じられない！今すぐクリックしてチェック！",
    "最新のキャンペーン情報をお届けするメールマガジンに登録しよう。メールアドレスを入力。登録。解除はいつでも可能。",
    "それな！！共有あざす、もっと写真あげて～。フォロバよろ。無料プレゼントはプロフから！！",
    "商品説明：高品質な商品、お手頃価格、スピード配送。商品サイズ：L。商品カラー：ブラック。商品を購入。",
    "ログイン | 新規登録 | パスワードをお忘れの方 | マイページ | 注文履歴 | カート（0） | ご購入手続き | ヘルプ",
    "激安 ホテル 最安値 予約 お得 オンライン 格安 旅行 チケット 割引 セール 本日限定",
  ],
};
