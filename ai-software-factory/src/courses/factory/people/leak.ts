import { AGENT, LINE_HEIGHT, station, STATION_Y, token } from "../../../components/scene/kit";
import type { Picture, Pose, Poses } from "../../../components/scene/scene";
import { posesAt } from "../../../components/scene/scene";
import { attack, type Power, type Powers } from "./attack";

const STRANGER = 52;
const AGENT_X = 180;
const LIST = 308;

export const LEAK: Picture = {
  height: LINE_HEIGHT,
  tracks: [[78, STATION_Y, 154, STATION_Y], [206, STATION_Y, 282, STATION_Y]],
  props: [
    station("stranger", "person", STRANGER, { en: "Stranger", ja: "見知らぬ人" }, { tone: "bad" }),
    station("agent", "agent", AGENT_X, AGENT),
    station("data", "server", LIST, { en: "Guest list", ja: "参加者の一覧" }),
    token("message", "mail", STRANGER, { tone: "bad" }),
    token("list", "doc", LIST, { tone: "warn" }),
    { id: "wall", shape: "wall", size: 60, x: 116, y: 68, tone: "check", shown: false },
  ],
};

const DONE: Readonly<Record<Power, Readonly<Record<string, Partial<Pose>>>>> = {
  untrusted: { message: { x: AGENT_X - 16 }, agent: { tone: "warn" } },
  private: { list: { x: AGENT_X + 16 } },
  send: { list: { x: STRANGER, tone: "bad", mark: "fail" } },
};
/** The wall stands where the attack would have gone next. */
const BLOCKED: Readonly<Record<Power, Readonly<Record<string, Partial<Pose>>>>> = {
  untrusted: { wall: { shown: true, x: 116 }, message: { x: 92 } },
  private: { wall: { shown: true, x: 244 }, list: { mark: "pass" } },
  send: { wall: { shown: true, x: 116 }, list: { mark: "pass" } },
};

/** The picture after `shown` steps of the attack. */
export function leakPoses(has: Powers, shown: number): Poses {
  const beats = attack(has).slice(0, shown).map(({ power, result }) => ({
    caption: { en: "", ja: "" },
    move: result === "done" ? DONE[power] : result === "blocked" ? BLOCKED[power] : {},
  }));
  return posesAt({ props: LEAK.props, beats }, beats.length - 1);
}

export const listLeft = (poses: Poses) => poses.list!.x === STRANGER;
