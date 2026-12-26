import { useMemo, useState, type CSSProperties } from "react";
import { T, useT, type Bi } from "../../../i18n";
import { Stage } from "../../../components/ui";
import { useNarrow } from "../oldRegime/useNarrow";
import { ORDERS, seats, tally, type Joiners, type Order, type Rule } from "./vote";

const ORDER_NAME: Record<Order, Bi> = {
  clergy: { en: "Clergy", ja: "聖職者" },
  nobility: { en: "Nobles", ja: "貴族" },
  third: { en: "Third Estate", ja: "第三身分" },
};

/** 149 clergy joined on 22 June (Waresquiel 2020). Accounts of 25 June give "about forty" or 47 nobles, so the preset uses 47. */
const PRESETS: readonly { label: Bi; joiners: Joiners }[] = [
  { label: { en: "5 May: nobody joins", ja: "5月5日：だれも加わらない" }, joiners: { clergy: 0, nobility: 0 } },
  { label: { en: "22 June: 149 clergy", ja: "6月22日：聖職者149人" }, joiners: { clergy: 149, nobility: 0 } },
  { label: { en: "25 June: about 47 nobles too", ja: "6月25日：貴族約47人も" }, joiners: { clergy: 149, nobility: 47 } },
];

/** The yes pile fills with the Third Estate first, then the clergy and nobles who joined it. */
const PILE_ORDER: readonly Order[] = ["third", "clergy", "nobility"];

const GAP = 8;
const W = 480;
const BLOCK_COLS: Record<Order, number> = { clergy: 13, nobility: 12, third: 26 };
const PILE_GAP = 7;
const PILE_COLS = 33;
const TOP = 30;
const H = 256;
const STAMP_Y = 222;

/** On a phone the drawing shrinks to about 70%, so its labels are drawn larger to stay readable. */
const TEXT = { wide: { head: 13, stamp: 11.5, stampW: 80 }, narrow: { head: 18, stamp: 15, stampW: 100 } };
type Sizes = (typeof TEXT)["wide"];

type Dot = { key: string; order: Order; yes: boolean; shown: boolean; x: number; y: number; i: number };

/** Every deputy as a dot. Filled dots vote with the Third. "By order" keeps the orders apart; "by head" sorts every deputy into for and against. */
function layout(rule: Rule, doubled: boolean, joiners: Joiners): Dot[] {
  const all = seats(true);
  const now = seats(doubled);
  const t = tally(rule, doubled, joiners);
  const dots: Dot[] = [];
  const blockX: Record<Order, number> = { clergy: 0, nobility: 0, third: 0 };
  let x = 0;
  for (const o of ORDERS) {
    blockX[o] = x;
    x += BLOCK_COLS[o] * GAP + 24;
  }
  const offset = (W - (x - 24)) / 2;
  let pile = { yes: 0, no: 0 };
  for (const o of PILE_ORDER)
    for (let i = 0; i < all[o]; i++) {
      const shown = i < now[o];
      const yes = shown && i < t.byOrder[o].yes;
      let px: number, py: number;
      if (rule === "order" || !shown) {
        px = offset + blockX[o] + (i % BLOCK_COLS[o]) * GAP + GAP / 2;
        py = TOP + Math.floor(i / BLOCK_COLS[o]) * GAP + GAP / 2;
      } else {
        const side = yes ? "yes" : "no";
        const n = pile[side]++;
        px = (yes ? 4 : W / 2 + 4) + (n % PILE_COLS) * PILE_GAP + PILE_GAP / 2;
        py = TOP + Math.floor(n / PILE_COLS) * PILE_GAP + PILE_GAP / 2;
      }
      dots.push({ key: `${o}-${i}`, order: o, yes, shown, x: px, y: py, i: dots.length });
    }
  return dots;
}

export function VoteStage() {
  const t = useT();
  const [rule, setRule] = useState<Rule>("order");
  const [doubled, setDoubled] = useState(true);
  const [joiners, setJoiners] = useState<Joiners>({ clergy: 0, nobility: 0 });
  const result = tally(rule, doubled, joiners);
  const dots = useMemo(() => layout(rule, doubled, joiners), [rule, doubled, joiners]);
  const s = result.seats;
  const [wrap, narrow] = useNarrow(560);
  const size = narrow ? TEXT.narrow : TEXT.wide;

  const score: Bi =
    rule === "order"
      ? { en: `${result.yes} order${result.yes === 1 ? "" : "s"} to ${result.no}`, ja: `${result.yes}身分 対 ${result.no}身分` }
      : { en: `${result.yes} deputies to ${result.no}`, ja: `${result.yes}票 対 ${result.no}票` };

  return (
    <Stage
      title={{ en: "Count the vote two ways", ja: "2通りの数え方で票を数える" }}
      hint={{ en: "Switch how the votes are counted, then drag the sliders or pick a date to see how many privileged deputies had to change sides.", ja: "票の数え方を切りかえてから、スライダーを動かすか日付を選んで、特権身分の議員が何人味方につけば結果が変わるかを確かめましょう。" }}
    >
      <div className="s89-vote-controls">
        <div className="s89-seg" role="group" aria-label={t({ en: "How votes are counted", ja: "票の数え方" })}>
          {(["order", "head"] as const).map((r) => (
            <button key={r} type="button" className={rule === r ? "active" : ""} aria-pressed={rule === r} onClick={() => setRule(r)}>
              {r === "order" ? <T en="One vote per order" ja="身分ごとに1票" /> : <T en="One vote per deputy" ja="議員1人に1票" />}
            </button>
          ))}
        </div>
        <label className="s89-check">
          <input type="checkbox" checked={doubled} onChange={(e) => setDoubled(e.target.checked)} />
          <T en="The Third Estate's seats doubled" ja="第三身分の議席を2倍にする" />
        </label>
      </div>

      <div ref={wrap}>
      <svg className="s89-vote-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={t({ en: `Deputies: ${s.clergy} clergy, ${s.nobility} nobles, ${s.third} Third Estate`, ja: `議員：聖職者${s.clergy}人、貴族${s.nobility}人、第三身分${s.third}人` })}>
        {rule === "head" ? (
          <>
            <text className="s89-vote-head" x={W / 4} y={18} fontSize={size.head} textAnchor="middle">
              {t({ en: `With the Third: ${result.yes}`, ja: `第三身分の側：${result.yes}` })}
            </text>
            <text className="s89-vote-head" x={(W * 3) / 4} y={18} fontSize={size.head} textAnchor="middle">
              {t({ en: `Against: ${result.no}`, ja: `反対：${result.no}` })}
            </text>
          </>
        ) : (
          <OrderHeads seats={s} size={size} />
        )}
        {dots.map((d) => (
          <circle
            key={d.key}
            className={`s89-dot s89-${d.order}${d.yes ? " yes" : ""}`}
            r={2.9}
            style={{ transform: `translate(${d.x}px, ${d.y}px)`, opacity: d.shown ? 1 : 0, transitionDelay: `${(d.i % 60) * 6}ms` } as CSSProperties}
          />
        ))}
        {rule === "order" && <OrderVerdicts result={result} size={size} />}
      </svg>
      </div>

      <div className={result.passes ? "s89-verdict pass" : "s89-verdict fail"} aria-live="polite">
        <strong>{result.passes ? <T en="The Third Estate wins" ja="第三身分の勝ち" /> : <T en="The privileged orders win" ja="特権身分の勝ち" />}</strong>
        <span>{t(score)}</span>
      </div>

      <div className="s89-sliders">
        {(["clergy", "nobility"] as const).map((o) => (
          <label key={o} className="s89-slider">
            <span>
              {t({ en: `${ORDER_NAME[o].en} who join the Third`, ja: `第三身分に加わる${ORDER_NAME[o].ja}` })}
              <b>{t({ en: `${joiners[o]} of ${s[o]}`, ja: `${s[o]}人中${joiners[o]}人` })}</b>
            </span>
            <input type="range" min={0} max={s[o]} value={joiners[o]} onChange={(e) => setJoiners({ ...joiners, [o]: Number(e.target.value) })} />
          </label>
        ))}
      </div>
      <div className="s89-presets">
        {PRESETS.map((p) => (
          <button key={p.label.en} type="button" className="btn" onClick={() => setJoiners(p.joiners)}>
            {t(p.label)}
          </button>
        ))}
      </div>
      <p className="s89-note">
        <T
          en="Seats as elected: 291 clergy, 270 nobles, 578 Third Estate (Jouanna). On 19 June the clergy voted 141 to 134 to join the Third, and 149 of them came over on 22 June. Accounts of 25 June give about 40 or 47 nobles. With the box unticked, you see the seats the Third would have had without the doubling, a case that never happened."
          ja="議席は選ばれたときの数で、聖職者291、貴族270、第三身分578です（ジュアンナ）。6月19日、聖職者は141票対134票で第三身分への合流を決め、6月22日に149人が加わりました。6月25日に加わった貴族は、記録によって約40人とも47人ともいわれます。チェックを外すと、実際にはなかった「倍増なし」の場合の、第三身分の議席が表示されます。"
        />
      </p>
    </Stage>
  );
}

function blockCenters(): Record<Order, number> {
  let x = 0;
  const out = {} as Record<Order, number>;
  for (const o of ORDERS) {
    out[o] = x + (BLOCK_COLS[o] * GAP) / 2;
    x += BLOCK_COLS[o] * GAP + 24;
  }
  const offset = (W - (x - 24)) / 2;
  for (const o of ORDERS) out[o] += offset;
  return out;
}

function OrderHeads({ seats: s, size }: { seats: Record<Order, number>; size: Sizes }) {
  const t = useT();
  const at = blockCenters();
  return (
    <>
      {ORDERS.map((o) => (
        <text key={o} className="s89-vote-head" x={at[o]} y={18} fontSize={size.head} textAnchor="middle">
          {t({ en: `${ORDER_NAME[o].en} ${s[o]}`, ja: `${ORDER_NAME[o].ja} ${s[o]}` })}
        </text>
      ))}
    </>
  );
}

function OrderVerdicts({ result, size }: { result: ReturnType<typeof tally>; size: Sizes }) {
  const t = useT();
  const at = blockCenters();
  return (
    <>
      {ORDERS.map((o) => {
        const yes = result.byOrder[o].yes > result.byOrder[o].no;
        return (
          <g key={o} className={yes ? "s89-stamp yes" : "s89-stamp"}>
            <rect x={at[o] - size.stampW / 2} y={STAMP_Y} width={size.stampW} height={size.stamp + 12} rx={6} />
            <text x={at[o]} y={STAMP_Y + size.stamp + 4} fontSize={size.stamp} textAnchor="middle">
              {yes ? t({ en: "1 vote: yes", ja: "1票：賛成" }) : t({ en: "1 vote: no", ja: "1票：反対" })}
            </text>
          </g>
        );
      })}
    </>
  );
}
