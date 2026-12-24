import type { Bi } from "../../../i18n";

/** Glossary entries owned by the foundations lessons. Merged into `GLOSSARY` in `src/glossary.ts`. */
export const terms = {
  foundations_cache: {
    en: "A store that keeps the result of a slow operation, such as a database query, so the next request for the same thing is fast.",
    ja: "データベースへの問い合わせのような時間のかかる処理の結果をとっておき、次に同じものを頼まれたときに速く返すための置き場。",
  },
  foundations_queue: {
    en: "A line where one program leaves messages for another program to handle later, in order. The stream processing lesson covers them.",
    ja: "あるプログラムが別のプログラムのためにメッセージを置いておき、あとで順に処理してもらうための列。「ストリーム処理」のレッスンでくわしく見ます。",
  },
  foundations_index: {
    en: "An extra structure that tells a database where to find the records with a given value, so it does not have to read them all. The storage and retrieval lesson shows how one works.",
    ja: "ある値を持つレコードがどこにあるかをデータベースに教える追加の構造。これがあれば全部を読まずに済みます。しくみは「ストレージと検索」のレッスンで見ます。",
  },
  foundations_transaction: {
    en: "A group of reads and writes that the database treats as one unit: either all of them take effect or none do. The transactions lesson covers them.",
    ja: "データベースが1つのまとまりとして扱う読み書きの組。全部が反映されるか、どれも反映されないかのどちらかです。「トランザクション」のレッスンでくわしく見ます。",
  },
} satisfies Record<string, Bi>;
