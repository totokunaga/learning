import { useMemo, useState } from "react";
import { T, useLang, useT } from "../../../i18n";
import { Stage } from "../../../components/ui";
import { formatDate } from "../../../geo/dates";
import { hemicycle } from "./hemicycle";
import { ROLL_CALLS, SEATS, majority, seatAnswers, voting, votesFor, type RollCall as Vote } from "./votes";

const R = 200;
const DOT = 3.3;

/** The answer's place among the answers that lean the same way: the first is drawn solid, the rest lighter. */
function shadeOf(vote: Vote, id: string): string {
  const a = vote.answers.find((x) => x.id === id)!;
  const rank = vote.answers.filter((x) => x.lean === a.lean).indexOf(a);
  return `rc-${a.lean}${rank > 0 ? " light" : ""}`;
}

export function RollCall() {
  const t = useT();
  const lang = useLang();
  const [index, setIndex] = useState(2);
  const [withMailhe, setWithMailhe] = useState(false);
  const vote = ROLL_CALLS[index]!;
  const seats = useMemo(() => hemicycle(SEATS, 13, 0.38), []);
  const answers = seatAnswers(vote);
  const carrying = vote.id === "sentence" && withMailhe ? [...vote.carrying, "mailhe"] : vote.carrying;
  const need = majority(vote);
  const got = votesFor(vote, carrying);

  // The majority line falls between seat need-1 and seat need, counted from the left end.
  const angleOf = (i: number) => Math.atan2(-seats[i]!.y, seats[i]!.x);
  const cut = (angleOf(need - 1) + angleOf(need)) / 2;
  const line = { x1: 0.3 * R * Math.cos(cut), y1: -0.3 * R * Math.sin(cut), x2: 1.06 * R * Math.cos(cut), y2: -1.06 * R * Math.sin(cut) };

  return (
    <Stage
      title={{ en: "Four votes on the king", ja: "国王をめぐる4つの投票" }}
      hint={{
        en: "Pick each vote in turn. On the vote on the penalty, decide how to count the 26 deputies who voted for death but asked for a debate on delaying it.",
        ja: "投票を1つずつ選んでください。刑についての投票では、死刑に投票しつつ延期の議論を求めた26人をどう数えるかを考えてみましょう。",
      }}
    >
      <div className="rc" role="group" aria-label={t({ en: "Roll calls", ja: "点呼投票" })}>
        <div className="rc-tabs">
          {ROLL_CALLS.map((r, i) => (
            <button key={r.id} type="button" className={i === index ? "rc-tab on" : "rc-tab"} onClick={() => setIndex(i)} aria-pressed={i === index}>
              <span className="rc-tab-n">{i + 1}</span>
              {t(r.short)}
            </button>
          ))}
        </div>

        <div className="rc-body">
          <figure className="rc-hall">
            <svg viewBox={`${-R - 10} ${-R - 30} ${2 * R + 20} ${R + 54}`} role="img" aria-label={t({ en: `${t(vote.short)}: chart of 749 seats`, ja: `${t(vote.short)}：749議席の図` })}>
              {seats.map((s, i) => (
                <circle key={i} className={`rc-seat ${shadeOf(vote, answers[i]!)}`} cx={s.x * R} cy={s.y * R} r={DOT} style={{ transitionDelay: `${i * 1.6}ms` }} />
              ))}
              <line className="rc-line" {...line} />
              <text className="rc-line-label" x={line.x2} y={line.y2 - 8} textAnchor={Math.abs(cut - Math.PI / 2) < 0.2 ? "middle" : cut > Math.PI / 2 ? "end" : "start"}>
                {t({ en: `majority: ${need}`, ja: `過半数：${need}` })}
              </text>
              <text className="rc-count" x={0} y={-14} textAnchor="middle">
                {got}
              </text>
              <text className="rc-count-of" x={0} y={8} textAnchor="middle">
                {t({ en: `of ${voting(vote)} voting`, ja: `投票${voting(vote)}人中` })}
              </text>
            </svg>
            <figcaption>
              <T en="Dots are grouped by answer, not by where the deputies sat." ja="点は答えごとにまとめてあり、議員が座っていた場所ではありません。" />
            </figcaption>
          </figure>

          <div className="rc-side" aria-live="polite">
            <div className="rc-when">
              {formatDate(vote.from, lang)}
              {vote.to !== vote.from && <> – {formatDate(vote.to, lang)}</>}
            </div>
            <h3>{t(vote.question)}</h3>
            <ul className="rc-answers">
              {vote.answers.map((a) => (
                <li key={a.id} className={carrying.includes(a.id) ? "carrying" : ""}>
                  <i className={`rc-key ${shadeOf(vote, a.id)}`} aria-hidden />
                  <span className="rc-label">{t(a.label)}</span>
                  <span className="rc-n">{a.n}</span>
                </li>
              ))}
            </ul>
            {vote.id === "sentence" && (
              <label className="rc-toggle">
                <input type="checkbox" checked={withMailhe} onChange={(e) => setWithMailhe(e.target.checked)} />
                <T en="Count the 26 who asked for a debate as votes for death" ja="延期の議論を求めた26人を死刑の票に数える" />
              </label>
            )}
            <p className={got >= need ? "rc-verdict pass" : "rc-verdict"}>
              {vote.id === "sentence" ? (
                withMailhe ? (
                  <T en={`${got} for death, ${got - need} more than the ${need} needed.`} ja={`死刑は${got}票で、必要な${need}票より${got - need}票多くなります。`} />
                ) : (
                  <T
                    en={`${got} for death with no condition at all: exactly the ${need} needed, with no vote to spare. The story that the king died "by one vote" grew from this narrow count.`}
                    ja={`まったく条件をつけない死刑は${got}票で、必要な${need}票ちょうどです。1票の余裕もありません。国王は「1票差で」死刑になったという話は、この狭い数え方から生まれました。`}
                  />
                )
              ) : (
                <T en={`${got} of ${voting(vote)}. A majority needed ${need}.`} ja={`${voting(vote)}票中${got}票。過半数には${need}票が必要でした。`} />
              )}
            </p>
            <p className="rc-result">{t(vote.result)}</p>
          </div>
        </div>
        <p className="rc-source">
          <T
            en="Tallies as the editors of the Archives parlementaires checked them against the minutes and the newspapers. The figures announced at the time differ by a few votes."
            ja="数は、『議会古文書集（アルシーヴ・パルルマンテール）』の編者が議事録と新聞と照らし合わせたものです。当時発表された数とは数票ちがいます。"
          />{" "}
          {vote.id === "sentence" && (
            <T
              en="On this vote, the count announced on 17 January gave 366 for death and 23 for a debate on delay. The count checked the next day gave 361 and 26."
              ja="この投票では、1月17日に発表された数は死刑366票、延期の議論を求めた票23票でした。翌日に確かめ直した数では361票と26票です。"
            />
          )}
        </p>
      </div>
    </Stage>
  );
}
