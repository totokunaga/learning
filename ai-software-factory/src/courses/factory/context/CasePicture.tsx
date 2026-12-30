import type { Bi } from "../../../i18n";
import { HOLDOUT, VISIBLE, type CaseId } from "../example/booking";
import "./CasePicture.css";

/** What each booking case asks, in words. */
export const CASE_LABEL: Readonly<Record<CaseId, Bi>> = {
  "empty-room": { en: "Nothing is booked yet", ja: "まだ予約がない" },
  "same-time": { en: "The same hour as another meeting", ja: "ほかの会議と同じ時間" },
  "partial-overlap": { en: "Starts before another meeting ends", ja: "ほかの会議が終わる前に始まる" },
  "back-to-back": { en: "Starts exactly when another meeting ends", ja: "ほかの会議が終わる時刻ちょうどに始まる" },
  "other-room": { en: "The same hour, in a different room", ja: "同じ時間で、別の部屋" },
  inside: { en: "Falls inside a longer meeting", ja: "長い会議の途中にすっぽり入る" },
  around: { en: "Covers a shorter meeting", ja: "短い会議をまるごと含む" },
  "ends-before-start": { en: "Ends before it starts", ja: "開始より前に終わる" },
};

const CASES = new Map([...VISIBLE, ...HOLDOUT].map((c) => [c.id, c]));

const W = 132;
const OPENS = 9 * 60;
const CLOSES = 12 * 60;
const x = (minute: number) => 14 + ((minute - OPENS) / (CLOSES - OPENS)) * (W - 18);

/** The booked meetings above and the new request below, from 9:00 to 12:00. The caption beside it says the same in words. */
export function CasePicture({ id }: { id: CaseId }) {
  const { existing, next } = CASES.get(id)!;
  const [from, to] = [Math.min(next.start, next.end), Math.max(next.start, next.end)];
  const backward = next.end < next.start;
  return (
    <svg viewBox={`0 0 ${W} 40`} className="casepic" aria-hidden>
      {[9, 10, 11, 12].map((h) => (
        <line key={h} x1={x(h * 60)} x2={x(h * 60)} y1="2" y2="38" className="casepic-hour" />
      ))}
      {existing.map((b) => (
        <g key={b.start}>
          <text x="0" y="15" className="casepic-room">{b.room}</text>
          <rect x={x(b.start)} y="5" width={x(b.end) - x(b.start)} height="13" rx="3" className="casepic-booked" />
        </g>
      ))}
      <text x="0" y="33" className="casepic-room">{next.room}</text>
      <rect x={x(from)} y="23" width={x(to) - x(from)} height="13" rx="3" className={backward ? "casepic-new backward" : "casepic-new"} />
      {backward && <path d={`M ${x(to) - 6} 29.5 H ${x(from) + 7} m 5 -3.5 l -5 3.5 l 5 3.5`} className="casepic-arrow" />}
    </svg>
  );
}
