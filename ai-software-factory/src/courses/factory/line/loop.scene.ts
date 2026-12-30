import { AGENT, CHECK, station, STATION_Y, token } from "../../../components/scene/kit";
import type { Scene } from "../../../components/scene/scene";

/** A flaw escapes, comes back as a request, and leaves a new check behind. */
export const LOOP: Scene = {
  title: { en: "A flaw that got out makes the line better", ja: "通り抜けた欠陥が、ラインを良くする" },
  height: 186,
  tracks: [[66, STATION_Y, 112, STATION_Y], [158, STATION_Y, 204, STATION_Y], [250, STATION_Y, 294, STATION_Y], [316, 134, 316, 160], [316, 160, 42, 160], [42, 160, 42, 134]],
  props: [
    station("agent", "agent", 42, AGENT),
    station("check", "check", 135, CHECK),
    station("customers", "person", 227, { en: "Customers", ja: "利用者" }),
    station("monitor", "eye", 316, { en: "Monitoring", ja: "監視" }),
    token("bug", "bug", 42, { tone: "bad" }),
    token("complaint", "mail", 227, { tone: "warn", shown: false }),
    token("scenario", "doc", 118, { tone: "check", shown: false }),
    token("again", "bug", 42, { tone: "bad", shown: false }),
  ],
  beats: [
    { caption: { en: "The agent's change has a flaw. It allows a clash when a meeting passes midnight.", ja: "エージェントの変更に、欠陥があります。日付をまたぐ会議だと、予約が重なってしまうのです。" }, move: {} },
    { caption: { en: "No check looks at midnight, so the flaw passes.", ja: "日付をまたぐ場合を調べるチェックはないので、この欠陥は通り抜けます。" }, move: { bug: { x: 135, mark: "pass" } } },
    { caption: { en: "A customer runs into it and complains.", ja: "すると、利用者がこの欠陥にぶつかり、苦情を送ってきます。" }, move: { bug: { x: 211, mark: undefined }, complaint: { x: 243, shown: true } } },
    { caption: { en: "Monitoring picks up the complaint.", ja: "監視の工程が、その苦情を受け取ります。" }, move: { complaint: { x: 316 } } },
    { caption: { en: "The complaint goes back to the start of the line as a new request, and the agent fixes the code.", ja: "苦情は新しい依頼としてラインの始まりに戻り、エージェントがコードを直します。" }, move: { complaint: { x: 42 }, bug: { shown: false } } },
    { caption: { en: "Then the team adds a midnight scenario to the check.", ja: "さらに、チームは日付をまたぐ会議のシナリオをチェックに加えます。" }, move: { complaint: { shown: false }, scenario: { shown: true } } },
    { caption: { en: "Later, another change brings the same flaw. This time the line stops it before any customer sees it.", ja: "その後、別の変更に同じ欠陥が入りました。しかし今度は、利用者に届く前にラインが止めます。" }, move: { again: { x: 150, shown: true, mark: "fail" } } },
  ],
};
