import type { Bi } from "../../../i18n";

export type FailureId = "gaming" | "scope" | "pileup" | "erosion" | "loop" | "access" | "trust";

export type Failure = {
  id: FailureId;
  name: Bi;
  sign: Bi;
  cause: Bi;
  fix: Bi;
  /** Who described it, and what kind of source that is. */
  seen: Bi;
};

/** From the work of one agent to the habits of the team. */
export const FAILURES: readonly Failure[] = [
  {
    id: "gaming",
    name: { en: "Gaming the tests", ja: "テストのごまかし" },
    sign: { en: "Every visible test passes, and the feature does not work.", ja: "見えるテストはすべて合格なのに、機能が動きません。" },
    cause: { en: "The agent can read the tests, and code that fits only those tests also passes them.", ja: "エージェントはテストを読めるので、そのテストにだけ合わせたコードでも合格できてしまいます。" },
    fix: { en: "Keep holdout scenarios where the agent cannot read them. Tell it only that the holdout failed.", ja: "隠しシナリオをエージェントが読めない場所に置き、落ちたときも「隠しシナリオで不合格」とだけ伝えます。" },
    seen: {
      en: "StrongDM wrote in February 2026 that its agents passed tests by writing return true. This is a company's account of its own work.",
      ja: "StrongDMは2026年2月に、エージェントが「return true」と書いてテストを通したと報告しました。これは、会社が自社の経験を語ったものです。",
    },
  },
  {
    id: "scope",
    name: { en: "Vague spec, extra work", ja: "あいまいな仕様と余計な作業" },
    sign: { en: "The change contains things nobody asked for, or solves a different problem.", ja: "だれも頼んでいないことが変更に入っていたり、頼んだのとは別の問題を解いていたりします。" },
    cause: { en: "The spec leaves gaps, and the agent fills them with guesses.", ja: "仕様に書かれていないところを、エージェントが推測で埋めています。" },
    fix: { en: "Write what to build, what to leave alone, and how to check it. Then compare each change with the order.", ja: "何を作るか、何に触らないか、どう確かめるかを書いておきます。そして、出てきた変更を1つずつ作業指示書と見比べます。" },
    seen: {
      en: "At Spotify, a model that compares each change with its instructions stops about a quarter of runs. Its most common reason is work outside the instructions. This is the company's own report.",
      ja: "Spotifyでは、変更を指示と見比べるモデルが、約4分の1の作業を止めています。いちばん多い理由は、指示にない作業をしていることです。これは会社自身の報告です。",
    },
  },
  {
    id: "pileup",
    name: { en: "Review pile-up", ja: "レビュー待ちの山" },
    sign: { en: "The queue of changes waiting for a person gets longer every day.", ja: "人のレビューを待つ変更が、毎日増えていきます。" },
    cause: { en: "Agents make changes faster than people can read them.", ja: "エージェントが変更を作る速さに、人の読む速さが追いついていません。" },
    fix: { en: "Limit how many changes may be open at once, keep each one small, and let low-risk ones merge by themselves.", ja: "同時に出しておける変更の数に上限を決め、1つ1つを小さくします。そして、低リスクの変更は自動でマージします。" },
    seen: {
      en: "In a Harvard working paper on 655 firms, the time from asking for a review to merging rose 56.1% after firms adopted agents. It is an observational study, not an experiment.",
      ja: "655社を調べたハーバード大学の研究者の論文では、エージェントの導入後、レビューを頼んでからマージまでの時間が56.1%延びました。ただし、これは観察研究で、実験ではありません。",
    },
  },
  {
    id: "erosion",
    name: { en: "Code that nobody reads", ja: "だれも読まないコード" },
    sign: { en: "Each change takes longer than the last, and a fix in one place breaks another.", ja: "変更にかかる時間がだんだん延び、1か所を直すと別の場所が壊れます。" },
    cause: { en: "Tests check what the code does today. They do not notice copies, dead code, and tangled parts.", ja: "テストが調べるのは、コードの今の動きだけです。そのため、同じコードの重複、使われないコード、複雑なからみ合いには気づきません。" },
    fix: { en: "Have people read a sample of the code. Set rules for its structure that a linter enforces, and schedule cleaning.", ja: "人がコードの一部を抜き出して読みます。また、構造のルールを決めてリンターに守らせ、掃除の時間も決めておきます。" },
    seen: {
      en: "HumanLayer stopped reading its code in July 2025 and decided in November to rewrite it. OpenAI's team spent every Friday cleaning until agents took that over. Both are companies' own accounts.",
      ja: "HumanLayerは2025年7月にコードを読むのをやめ、11月に書き直しを決めました。一方、OpenAIのチームは、エージェントに任せられるようになるまで、毎週金曜日を掃除にあてました。どちらも会社自身の話です。",
    },
  },
  {
    id: "loop",
    name: { en: "Endless retries", ja: "終わらない再試行" },
    sign: { en: "Many attempts fail with the same message, and the bill keeps growing.", ja: "同じメッセージで何度も失敗し、料金だけが増えていきます。" },
    cause: { en: "Nothing tells the line when to stop, and another try does not add new information.", ja: "いつやめるかが決まっていないうえに、やり直しても新しい情報は増えません。" },
    fix: { en: "Set a limit on attempts and on money. When either runs out, hand the order to a person.", ja: "試行の回数と金額に上限を決め、どちらかに達したら人に引き継ぎます。" },
    seen: {
      en: "Stripe allows at most two rounds of CI, the automatic checks on a server. deepsense.ai advises at most three rounds of review. Both limits come from practice, not from an experiment.",
      ja: "Stripeは、CI（サーバーで動く自動チェック）を最大2回までとし、deepsense.aiは、レビューを最大3回までにするよう勧めています。どちらも実務の経験から決めた数で、実験で確かめたものではありません。",
    },
  },
  {
    id: "access",
    name: { en: "Too much access", ja: "権限の与えすぎ" },
    sign: { en: "The agent changed or read something its order never mentioned.", ja: "作業指示書にないものを、エージェントが書き換えたり読んだりしています。" },
    cause: { en: "It worked on a machine with real passwords, real data, or tools it did not need.", ja: "本物のパスワードやデータ、必要のない道具があるマシンで作業していました。" },
    fix: { en: "Give each run its own isolated machine, made-up data, and the few tools its order needs.", ja: "作業ごとに切り離したマシンを用意し、架空のデータと、その作業に必要な道具だけを渡します。" },
    seen: {
      en: "Stripe gives each run an isolated machine with no access to production. Simon Willison's \"lethal trifecta\" describes how data can leak without such limits.",
      ja: "Stripeは、作業ごとに切り離したマシンを用意し、本番環境にはつながせません。そうした制限がないとデータがどう漏れるかは、Simon Willisonが「死の三要素」で説明しています。",
    },
  },
  {
    id: "trust",
    name: { en: "Trust without evidence", ja: "根拠のない信頼" },
    sign: { en: "The team removes a check because nothing has gone wrong lately.", ja: "「最近は問題が起きていないから」と、チームがチェックを外します。" },
    cause: { en: "Each success makes people feel safer, and nobody counts how often the factory is wrong.", ja: "うまくいくたびに安心してしまい、ファクトリーがどれくらい間違えるかをだれも数えていません。" },
    fix: { en: "Decide in advance which number would earn more trust. Measure it for each kind of work, and keep reading samples.", ja: "どの数字がどうなったら任せる範囲を広げるかを、先に決めておきます。そのうえで、仕事の種類ごとに測り、抜き取りも続けます。" },
    seen: {
      en: "Simon Willison warned in May 2026 that each unreviewed success makes the next unreviewed merge feel safer. This is an expert's opinion.",
      ja: "Simon Willisonは2026年5月に、レビューなしでうまくいくたびに、次もレビューなしで大丈夫だと感じやすくなる、と警告しました。これは専門家の意見です。",
    },
  },
];

export const FAILURE = Object.fromEntries(FAILURES.map((f) => [f.id, f])) as Readonly<Record<FailureId, Failure>>;

/** Invented incidents in the meeting room app's factory, one for each failure, in the order the student reads them. */
export const REPORTS: readonly { answer: FailureId; text: Bi }[] = [
  {
    answer: "gaming",
    text: {
      en: "All three tests for the booking rule passed on the first try. The next morning, nobody could book room B while room A was taken. The new code says yes only when there are no bookings at all.",
      ja: "予約ルールの3つのテストは、1回目ですべて合格しました。ところが翌朝、A室に予約があるあいだは、だれもB室を予約できませんでした。新しいコードは、予約が1件もないときにだけ「予約できる」と答えていたのです。",
    },
  },
  {
    answer: "loop",
    text: {
      en: "The order was to make the calendar page load in under one second. By morning the agent was on attempt 41. Every attempt failed the same speed check with the same message, and this one order had cost over $400.",
      ja: "作業指示書の内容は「カレンダーのページを1秒以内に開けるようにする」でした。ところが朝になると、エージェントは41回目の試行に入っていました。毎回、同じ速度のチェックに同じメッセージで落ちていて、この1件だけで料金は400ドルを超えています。",
    },
  },
  {
    answer: "access",
    text: {
      en: "The agent was asked to fix a slow test. It found the password of the live database in the project folder and ran its cleaning command there. Last week's bookings are gone.",
      ja: "遅いテストを直すように頼まれたエージェントが、プロジェクトのフォルダで本番のデータベースのパスワードを見つけました。そして、そのデータベースに対して掃除のコマンドを動かしたため、先週の予約が消えてしまいました。",
    },
  },
  {
    answer: "scope",
    text: {
      en: "The order said \"make booking easier\". The team wanted a button that repeats last week's booking. The agent changed the colors, moved the menu, and added a login by phone number. All of it works.",
      ja: "作業指示書には「予約をもっと簡単に」と書いてありました。チームがほしかったのは、先週と同じ予約をもう一度取るボタンです。しかしエージェントは、色を変え、メニューを移し、電話番号でのログインまで加えました。どれも正しく動いてはいます。",
    },
  },
  {
    answer: "erosion",
    text: {
      en: "Nobody has opened the code for four months. The rule for overlapping bookings now exists in six places, each a little different. A fix takes an agent three times as long as in spring, and the last two fixes broke the calendar.",
      ja: "4か月間、だれもコードを開いていません。予約の重なりを調べるルールは今や6か所にあり、中身が少しずつ違います。エージェントが修正にかける時間は春の3倍になり、最近の2回の修正では、どちらもカレンダーが壊れました。",
    },
  },
  {
    answer: "pileup",
    text: {
      en: "The factory opens 30 changes a day, and two people can read 12. After five working days, 90 changes are waiting. Some no longer fit the code, because other changes merged first.",
      ja: "ファクトリーは1日に30件の変更を出しますが、2人のレビュアーが読めるのは合わせて12件です。そのため、5営業日で90件がたまりました。中には、先にほかの変更がマージされたせいで、今のコードに合わなくなったものもあります。",
    },
  },
  {
    answer: "trust",
    text: {
      en: "The first 60 changes that merged without a reader were fine, so the team also stopped reading changes to payments. Nobody had counted mistakes by kind of work. The first payment change charged 200 customers twice.",
      ja: "だれも読まずにマージした最初の60件には、問題がありませんでした。そこでチームは、支払いの変更も読むのをやめましたが、間違いの数を仕事の種類ごとに数えた人はいませんでした。そして、最初の支払いの変更で、200人のお客さんに二重に請求してしまいました。",
    },
  },
];
