import type { Prop, Scene } from "../../../components/scene/scene";

const MESSAGES = [0, 1, 2, 3, 4];

/** Tests send their messages to a copy, and the real service stays untouched. */
export const TWIN: Scene = {
  title: { en: "Test against a copy", ja: "コピーを相手にテストする" },
  height: 196,
  tracks: [[72, 86, 262, 46], [72, 106, 262, 138]],
  props: [
    { id: "test", shape: "check", size: 38, x: 44, y: 92, tone: "check", label: { en: "Tests", ja: "テスト" } },
    { id: "real", shape: "server", size: 38, x: 300, y: 38, tone: "plain", label: { en: "Real service", ja: "本物のサービス" } },
    { id: "copy", shape: "server", size: 38, x: 300, y: 146, tone: "muted", label: { en: "Copy", ja: "コピー" }, shown: false },
    ...MESSAGES.map((n): Prop => ({ id: `mail-${n}`, shape: "mail", size: 18, x: 96, y: 92, tone: "warn", shown: false, delay: n * 0.12 })),
    { id: "person", shape: "person", size: 24, x: 300, y: 91, tone: "person", label: { en: "Compares the two", ja: "2つを比べる" }, shown: false },
  ],
  beats: [
    { caption: { en: "The app sends messages through another company's service. The tests have to try that too.", ja: "このアプリは、ほかの会社のサービスを使ってメッセージを送ります。そのため、送信もテストしなければなりません。" }, move: {} },
    { caption: { en: "If the tests used the real service, every run would send real messages to real people.", ja: "しかし、本物のサービスを使うと、テストのたびに、本物のメッセージが実在の人に届いてしまいます。" }, move: { ...Object.fromEntries(MESSAGES.map((n) => [`mail-${n}`, { shown: true, x: 128 + n * 26, y: 74 - n * 5.6 }])), real: { tone: "bad", mark: "fail" } } },
    { caption: { en: "So the team builds a copy that behaves the same way, and the tests talk to the copy.", ja: "そこで、本物と同じように動くコピーを作り、テストではコピーを相手にします。" }, move: { ...Object.fromEntries(MESSAGES.map((n) => [`mail-${n}`, { x: 128 + n * 26, y: 116 + n * 5 }])), copy: { shown: true, tone: "good" }, real: { tone: "plain", mark: undefined } } },
    { caption: { en: "The tests can even break the copy to see what the app does. Nothing happens to the real service.", ja: "コピーをわざと壊して、アプリがどう動くかを試すこともできます。それでも、本物のサービスには何も起きません。" }, move: { copy: { tone: "bad", mark: "fail" } } },
    { caption: { en: "The real service changes over time and the copy does not. So a person compares the two now and then.", ja: "ただし、本物は時間とともに変わりますが、コピーは変わりません。そのため、人が2つをときどき比べます。" }, move: { ...Object.fromEntries(MESSAGES.map((n) => [`mail-${n}`, { shown: false }])), copy: { tone: "plain", mark: "ask" }, person: { shown: true } } },
  ],
};
