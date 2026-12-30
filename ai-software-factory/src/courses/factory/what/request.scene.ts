import { AGENT, CHECK, LINE_HEIGHT, PERSON, station, STATION_Y, token } from "../../../components/scene/kit";
import type { Scene } from "../../../components/scene/scene";

/** One request goes down the line, fails a check, comes back, and passes. */
export const REQUEST: Scene = {
  title: { en: "One request goes down the line", ja: "1つの依頼がラインを通る" },
  height: LINE_HEIGHT,
  tracks: [[66, STATION_Y, 112, STATION_Y], [158, STATION_Y, 204, STATION_Y], [250, STATION_Y, 294, STATION_Y]],
  props: [
    station("person", "person", 42, PERSON),
    station("agent", "agent", 135, AGENT),
    station("check", "check", 227, CHECK),
    station("software", "screen", 316, { en: "Software", ja: "ソフトウェア" }, { tone: "muted" }),
    token("goal", "doc", 42, { tone: "person" }),
    token("code", "box", 151, { shown: false }),
    token("next", "doc", 42, { tone: "person", shown: false }),
  ],
  beats: [
    { caption: { en: "A person writes the goal. A room holds one meeting at a time.", ja: "まず、人がゴールを書きます。「1つの部屋で同時に開ける会議は1つだけ」というルールです。" }, move: {} },
    { caption: { en: "The agent reads the goal and writes the code.", ja: "次に、エージェントがそのゴールを読み、コードを書きます。" }, move: { goal: { x: 119 }, code: { shown: true } } },
    { caption: { en: "The automatic check runs the code. Two meetings can still overlap, so the code fails.", ja: "自動チェックがコードを動かします。しかし、会議がまだ重なってしまうので、不合格です。" }, move: { code: { x: 227, tone: "bad", mark: "fail" } } },
    { caption: { en: "The result goes back to the agent, and the agent fixes the code. No person has to step in.", ja: "結果はエージェントに戻り、エージェントがコードを直します。ここでは、人が手を出す必要はありません。" }, move: { code: { x: 151, tone: "plain", mark: undefined } } },
    { caption: { en: "This time the code passes.", ja: "そして、今度は合格します。" }, move: { code: { x: 227, tone: "good", mark: "pass" } } },
    { caption: { en: "The change becomes part of the running software.", ja: "変更は、動いているソフトウェアの一部になります。" }, move: { code: { x: 316 }, software: { tone: "good" }, goal: { shown: false } } },
    { caption: { en: "The next request starts at the same place and takes the same steps. That is what makes it a line.", ja: "次の依頼も同じ場所から始まり、同じ工程を通ります。だからこそ、これを「ライン」と呼びます。" }, move: { next: { shown: true }, code: { shown: false } } },
  ],
};
