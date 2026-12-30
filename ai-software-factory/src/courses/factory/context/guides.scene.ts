import { AGENT, LINE_HEIGHT, station, STATION_Y, token } from "../../../components/scene/kit";
import type { Scene } from "../../../components/scene/scene";

/** The same rule with a guide only, with a sensor only, and with both. */
export const GUIDES: Scene = {
  title: { en: "One rule, three setups", ja: "同じルールを、3通りの方法で守らせる" },
  height: LINE_HEIGHT,
  tracks: [[72, STATION_Y, 155, STATION_Y], [205, STATION_Y, 288, STATION_Y]],
  props: [
    station("guide", "doc", 48, { en: "Guide", ja: "ガイド" }, { tone: "person" }),
    station("agent", "agent", 180, AGENT),
    station("sensor", "check", 312, { en: "Sensor", ja: "センサー" }, { shown: false }),
    token("code", "box", 180, { shown: false }),
  ],
  beats: [
    { caption: { en: "Guide only. The agent reads the rule before it writes.", ja: "まず、ガイドだけの場合です。エージェントは、コードを書く前にルールを読みます。" }, move: { code: { shown: true } } },
    { caption: { en: "The code goes out. Did the agent follow the rule? Nobody knows.", ja: "そのまま、コードが出ていきます。しかし、エージェントが本当にルールを守ったかどうかは、だれにもわかりません。" }, move: { code: { x: 270, mark: "ask" } } },
    { caption: { en: "Sensor only. The agent has never seen the rule, so it guesses.", ja: "次は、センサーだけの場合です。エージェントはルールを知らないので、推測で書きます。" }, move: { guide: { shown: false }, sensor: { shown: true }, code: { x: 180, mark: undefined } } },
    { caption: { en: "The guess is wrong, and the sensor catches it.", ja: "ところが、その推測は外れていて、センサーに見つかります。" }, move: { code: { x: 312, tone: "bad", mark: "fail" } } },
    { caption: { en: "Only now does the agent learn the rule. One attempt is gone.", ja: "エージェントは、ここで初めてルールを知ります。そのために、試行を1回使ってしまいました。" }, move: { code: { x: 180, tone: "plain", mark: undefined } } },
    { caption: { en: "Both. The agent reads the rule first.", ja: "最後は、両方がある場合です。エージェントは、先にルールを読みます。" }, move: { guide: { shown: true } } },
    { caption: { en: "Then the sensor confirms that the code follows it.", ja: "そして、コードがルールを守っていることを、センサーが確かめます。" }, move: { code: { x: 312, tone: "good", mark: "pass" } } },
  ],
};
