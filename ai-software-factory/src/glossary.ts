import type { Bi } from "./i18n";

/** Definitions for terms a lesson uses before any lesson has explained them. Show one with `<Term def={GLOSSARY.x}>`. */
export const GLOSSARY = {
  agent: {
    en: "A program that lets an AI model act in a loop. The model picks a tool, such as editing a file or running a test, reads the result, and picks the next one.",
    ja: "AIモデルを繰り返し動かすプログラムです。モデルは、ファイルの編集やテストの実行といった道具を選んで使い、その結果を読んで、次に何をするかを決めます。",
  },
  pullRequest: {
    en: "A proposed change to a codebase. Teammates and automated checks look at it before it joins the main code.",
    ja: "コードベースに加えたい変更の提案です。提案された変更は、チームの仲間と自動チェックが確認したうえで、メインのコードに取り込まれます。",
  },
  ci: {
    en: "Continuous integration. A server that builds the code and runs its tests every time someone proposes a change.",
    ja: "継続的インテグレーションの略で、だれかが変更を提案するたびに、サーバーがコードをビルドしてテストを実行する仕組みです。",
  },
  token: {
    en: "A piece of text, often part of a word, that an AI model reads or writes. Providers charge by the token.",
    ja: "AIモデルが読み書きする文字のまとまりで、単語の一部だけで1つになることもよくあります。また、AIの利用料金はトークンの数で決まります。",
  },
  sandbox: {
    en: "A closed-off machine or container. Whatever a program breaks inside it stays inside.",
    ja: "外から切り離されたマシンやコンテナです。そのため、中でプログラムが何かを壊しても、影響は外に及びません。",
  },
} satisfies Record<string, Bi>;
