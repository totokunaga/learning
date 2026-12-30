import type { Bi } from "../../../i18n";
import type { FlawId, Found, Stop, SwitchId } from "./faults";

type FlawWords = {
  name: Bi;
  about: Bi;
  /** What a person who reads the change may notice. */
  might: Bi;
  caught: Partial<Readonly<Record<SwitchId, Bi>>>;
  never: Bi;
};

export const FLAW_WORDS: Readonly<Record<FlawId, FlawWords>> = {
  "vague-spec": {
    name: { en: "Vague request", ja: "あいまいな依頼" },
    about: { en: "The request says \"no double bookings\". Nobody says whether one meeting may start when another ends.", ja: "依頼には「二重予約をなくして」とだけあり、前の会議が終わる時刻に次の会議を始めてよいかどうかは、だれも書いていません。" },
    might: { en: "A reader who knows meeting rooms may ask about it.", ja: "会議室の使われ方を知っている読み手なら、質問するかもしれません。" },
    caught: {
      spec: {
        en: "Writing examples forces someone to answer the question before any code exists. The fix is one sentence.",
        ja: "例を書こうとすると、コードを書く前に、だれかがこの点を決めなければならなくなります。しかも、直すには1文を足すだけですみます。",
      },
      watch: {
        en: "The agent guessed that this is not allowed. No test or scenario mentions it, because they come from the same vague request. Customers run into it, and their complaints become a new request.",
        ja: "エージェントは「始めてはいけない」と推測しました。テストもシナリオも、同じあいまいな依頼から作ったので、この点にふれていません。その結果、利用者が困り、その苦情が新しい依頼になります。",
      },
    },
    never: { en: "Customers cannot book back-to-back meetings, and nobody on the team hears about it.", ja: "利用者は連続した予約ができませんが、チームのだれもそれを知りません。" },
  },
  "failing-test": {
    name: { en: "Failing test", ja: "テストに落ちるコード" },
    about: { en: "The agent forgot to compare the times, so the app accepts every booking.", ja: "エージェントが時刻を比べるのを忘れたので、アプリはどんな予約も受けつけてしまいます。" },
    might: { en: "A reader may see that the code never compares the times.", ja: "時刻を比べていないことに、読み手が気づくかもしれません。" },
    caught: {
      checks: {
        en: "Two of the three visible tests fail. The agent reads which cases are wrong and fixes them. No person is needed.",
        ja: "見えるテスト3つのうち2つに落ちます。すると、エージェントはどの場合が間違っているかを読み、自分で直します。人の手はいりません。",
      },
      holdout: {
        en: "Some hidden scenarios fail too, so the change still stops. But the agent hears only \"holdout failed\", so it may need more tries.",
        ja: "隠しシナリオのいくつかにも落ちるので、ここで止まります。ただし、エージェントに伝わるのは「隠しシナリオに不合格」だけなので、やり直しの回数が増えるかもしれません。",
      },
      watch: {
        en: "Double bookings are back, and customers complain. The team has to undo the change.",
        ja: "二重予約がまた起き、利用者から苦情が来ます。そのため、チームは変更を元に戻さなければなりません。",
      },
    },
    never: { en: "Double bookings are back. Customers see them, and the team does not.", ja: "二重予約がまた起きています。利用者は困っていますが、チームは気づいていません。" },
  },
  "off-by-one": {
    name: { en: "Off-by-one rule", ja: "境目の間違い" },
    about: { en: "The code has > where it needs >=. It refuses a meeting at 11:00 if another one ends at 11:00.", ja: "コードの >= とすべきところが > になっています。そのため、11時に終わる会議があると、11時からの会議を断ってしまいます。" },
    might: { en: "A reader may notice it, but one missing character is easy to miss.", ja: "読み手が気づくかもしれませんが、1文字の違いは見落としやすいものです。" },
    caught: {
      holdout: {
        en: "The visible tests pass, but one hidden scenario has two back-to-back meetings, and it fails. The agent reads the work order again and corrects the comparison.",
        ja: "見えるテストには通りますが、連続した2つの会議を調べる隠しシナリオに落ちます。そこで、エージェントは作業指示書を読み直し、比べ方を直します。",
      },
      watch: {
        en: "Customers cannot book back-to-back meetings, and they complain. The fix is one character, but the problem reached them first.",
        ja: "連続した予約ができず、利用者から苦情が来ます。1文字直せばすみますが、その前に利用者に迷惑がかかってしまっています。",
      },
    },
    never: { en: "Customers cannot book back-to-back meetings, and the team never finds out.", ja: "利用者は連続した予約ができないままで、チームはそれに気づきません。" },
  },
  "leaked-secret": {
    name: { en: "Leaked key", ja: "鍵の混入" },
    about: { en: "To make a test work, the agent pastes a secret key into the code. Anyone who can read the code can now use the key.", ja: "テストを動かすために、エージェントが秘密の鍵（パスワードのようなもの）をコードに貼りつけました。そのため、コードを読める人なら、だれでもその鍵を使えてしまいます。" },
    might: { en: "A reader may spot the key.", ja: "読み手が鍵に気づくかもしれません。" },
    caught: {
      checks: {
        en: "A scanner looks for text shaped like a key and stops the change. The agent takes the key out. The team replaces the key too, because it was written where it did not belong.",
        ja: "鍵らしい文字列を探すスキャナーが、変更を止めます。そこで、エージェントはコードから鍵を取りのぞきます。また、書いてはいけない場所に一度は書かれた鍵なので、チームは新しい鍵に替えます。",
      },
    },
    never: {
      en: "The app works as usual, so no scenario or alarm notices. The key stays in the code until someone finds it, and that may be an attacker.",
      ja: "アプリはいつもどおり動くので、シナリオも警報も反応せず、鍵はだれかが見つけるまでコードに残ります。しかも、見つけるのは攻撃者かもしれません。",
    },
  },
  "slow-query": {
    name: { en: "Slow search", ja: "遅い検索" },
    about: { en: "To check one room, the code reads every booking ever made. With a few test bookings, it looks fast.", ja: "1つの部屋を調べるだけなのに、過去の予約をすべて読むコードです。それでも、テスト用の予約が数件だけなら、速く見えます。" },
    might: { en: "A reader may notice that the code reads every booking.", ja: "すべての予約を読んでいることに、読み手が気づくかもしれません。" },
    caught: {
      watch: {
        en: "With real data the page slows down, and an alarm goes off. The team undoes the change, and the problem becomes a new request.",
        ja: "本物のデータではページが遅くなり、警報が鳴ります。そこで、チームは変更を元に戻し、この問題は新しい依頼になります。",
      },
    },
    never: { en: "The page gets slower as bookings add up. Customers wait, and nobody on the team knows.", ja: "予約が増えるほど、ページは遅くなっていきます。利用者は待たされますが、チームのだれもそれを知りません。" },
  },
};

export const RESULT_WORDS: Readonly<Record<Stop["result"], Bi>> = {
  appears: { en: "starts here", ja: "ここで発生" },
  misses: { en: "gets past", ja: "通過" },
  might: { en: "may be seen", ja: "気づくかも" },
  off: { en: "off", ja: "オフ" },
  catches: { en: "caught", ja: "発見" },
};

/** Best to worst. */
export const FOUND_WORDS: readonly { id: Found; name: Bi }[] = [
  { id: "before-code", name: { en: "Before any code", ja: "コードを書く前" } },
  { id: "before-merge", name: { en: "Before release", ja: "公開の前" } },
  { id: "after-release", name: { en: "After release", ja: "公開のあと" } },
  { id: "never", name: { en: "Not found", ja: "見つからない" } },
];
