import { useState, type KeyboardEvent, type PointerEvent } from "react";
import { motion } from "motion/react";
import { T, useLang, useT, type Bi } from "../../../i18n";
import { dayNumber, formatShort, type IsoDate } from "../../../geo/dates";
import { nearest } from "../../../geo/timeline";
import { Stage, useTicker } from "../../../components/ui";
import { MARKERS, QUOTES, paperPerCoin, type MarkerId } from "./assignat";
import { useWidth } from "./useWidth";

const MARKER_NAMES: Record<MarkerId, Bi> = {
  maximum: { en: "Maximum", ja: "最高価格令" },
  thermidor: { en: "9 Thermidor", ja: "テルミドール9日" },
  repeal: { en: "Maximum ends", ja: "最高価格令の廃止" },
  germinal: { en: "Germinal", ja: "ジェルミナール" },
  prairial: { en: "Prairial", ja: "プレリアル" },
  vendemiaire: { en: "Vendémiaire", ja: "ヴァンデミエール" },
};

/** The markers with a name on the chart. The others are thin lines that the notes below explain. */
const NAMED: ReadonlySet<MarkerId> = new Set(["maximum", "thermidor", "repeal"]);

/** What was happening in each quoted month, in the order of QUOTES. */
const NOTES: readonly Bi[] = [
  {
    en: "The assignat was first issued in 1790, backed by the Church lands that the state had taken over. Everyone had to accept it as money.",
    ja: "アシニャは1790年、国が取り上げた教会の土地を裏づけにして発行されました。だれもがお金として受け取らなければなりませんでした。",
  },
  {
    en: "War with Austria began in April 1792. People spent paper quickly and held on to coin and goods.",
    ja: "1792年4月にオーストリアとの戦争が始まりました。人々は紙幣を急いで使い、硬貨や品物は手元に残そうとしました。",
  },
  {
    en: "Victories at Valmy and Jemappes in the autumn of 1792 lifted confidence for a while.",
    ja: "1792年秋のヴァルミーとジュマップの勝利で、しばらくのあいだ信用が回復しました。",
  },
  {
    en: "France faced civil war and revolt in the provinces, and a flood of new notes poured out. In September 1793 the Convention answered with the General Maximum.",
    ja: "内戦と地方の反乱が起き、新しい紙幣が洪水のように出回りました。1793年9月、国民公会は一般最高価格令でこれに応えました。",
  },
  {
    en: "Under the Terror it was a crime to refuse assignats or to charge more in paper than in coin. So the paper's value in coin rose.",
    ja: "恐怖政治のもとでは、アシニャを受け取らないことや、紙幣で払う客に硬貨より高い値段をつけることは犯罪でした。そのため、硬貨に換えたときの紙幣の値打ちは上がりました。",
  },
  {
    en: "Robespierre fell at the end of the month. The fear that had propped up the paper went with him.",
    ja: "月末にロベスピエールが倒れました。紙幣を支えていた恐怖も、彼とともに消えました。",
  },
  {
    en: "The new leaders stopped enforcing price controls but kept printing notes to pay for the war.",
    ja: "新しい指導者たちは価格の統制を守らせなくなりましたが、戦費のために紙幣は刷りつづけました。",
  },
  {
    en: "The Jacobin Club was closed on 12 November 1794.",
    ja: "1794年11月12日、ジャコバン・クラブが閉鎖されました。",
  },
  {
    en: "The Maximum ended on 24 December 1794, at the start of a bitterly cold winter. Bread prices soared.",
    ja: "1794年12月24日に最高価格令が廃止され、その直後にきびしい寒さの冬が来ました。パンの値段ははね上がりました。",
  },
  {
    en: "Hungry crowds invaded the Convention in Germinal (April) and Prairial (May) 1795, crying for bread.",
    ja: "1795年のジェルミナール（4月）とプレリアル（5月）に、飢えた群衆が「パンを」と叫んで国民公会に押しかけました。",
  },
  {
    en: "The Convention adopted the Constitution of Year III on 22 August 1795.",
    ja: "1795年8月22日、国民公会は共和暦3年憲法を採択しました。",
  },
  {
    en: "The Directory took office in November 1795. In February 1796 it stopped the presses and burned the printing plates.",
    ja: "1795年11月に総裁政府が発足しました。1796年2月、政府は印刷を止め、印刷用の版を焼きました。",
  },
];

const FIRST = dayNumber(QUOTES[0]!.month) - 40;
const LAST = dayNumber("1796-02-19");
const PAD = { left: 34, right: 12 };
const VALUE_H = 190;
const NOTES_H = 70;
const MAX_NOTES = 20_000;

export function AssignatChart() {
  const t = useT();
  const lang = useLang();
  const [box, width] = useWidth<HTMLDivElement>();
  const [index, setIndex] = useState(5);
  const [playing, setPlaying] = useState(false);
  const last = QUOTES.length - 1;
  const quote = QUOTES[index]!;

  const x = (iso: IsoDate) => PAD.left + ((dayNumber(iso) - FIRST) / (LAST - FIRST)) * (width - PAD.left - PAD.right);
  const yValue = (v: number) => 22 + (1 - v / 100) * (VALUE_H - 44);
  const xs = QUOTES.map((q) => x(q.month));
  const line = QUOTES.map((q, i) => `${i ? "L" : "M"}${xs[i]!.toFixed(1)} ${yValue(q.value).toFixed(1)}`).join("");

  const go = (i: number) => setIndex(Math.max(0, Math.min(last, i)));
  useTicker(playing, 1500, () => {
    if (index >= last) return setPlaying(false);
    go(index + 1);
  });
  const play = () => {
    if (playing) return setPlaying(false);
    if (index >= last) setIndex(0);
    setPlaying(true);
  };
  const pick = (e: PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setPlaying(false);
    go(nearest(xs, e.clientX - r.left));
  };
  const onKey = (e: KeyboardEvent) => {
    const step: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1 };
    if (!(e.key in step)) return;
    e.preventDefault();
    setPlaying(false);
    go(index + step[e.key]!);
  };

  const years = ["1792-01-01", "1793-01-01", "1794-01-01", "1795-01-01", "1796-01-01"] as const;
  const coins = Math.round(quote.value * 10) / 10;
  const month = formatShort(quote.month, "month", lang);

  return (
    <Stage
      title={{ en: "What a 100-livre note was worth in coin", ja: "100リーヴル紙幣は硬貨でいくらになったか" }}
      hint={{
        en: "Drag across the chart, use the arrow keys, or press play. The line is what 100 livres of paper bought in coin, and the bars are how much paper was in circulation. Notice where the line rose in late 1793, and how fast it fell after the Maximum ended in December 1794.",
        ja: "グラフの上をドラッグするか、矢印キーか再生ボタンを使ってみましょう。線は100リーヴルの紙幣が硬貨でいくらになったかを、棒は出回っている紙幣の量を示します。1793年の終わりに線が上がったところと、1794年12月に最高価格令がなくなってから線がどれほど速く下がったかに注目してください。",
      }}
    >
      <div className="th-chart" ref={box}>
        <svg
          width={width}
          height={VALUE_H + NOTES_H + 28}
          role="slider"
          tabIndex={0}
          aria-label={t({ en: "Value of the assignat by month", ja: "月ごとのアシニャの値打ち" })}
          aria-valuemin={1}
          aria-valuemax={QUOTES.length}
          aria-valuenow={index + 1}
          aria-valuetext={`${month}: ${coins}`}
          onKeyDown={onKey}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            pick(e);
          }}
          onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && pick(e)}
        >
          {[0, 25, 50, 75, 100].map((v) => (
            <g key={v} className="th-grid">
              <line x1={PAD.left} x2={width - PAD.right} y1={yValue(v)} y2={yValue(v)} />
              <text x={PAD.left - 6} y={yValue(v)} textAnchor="end" dominantBaseline="middle">
                {v}
              </text>
            </g>
          ))}
          {MARKERS.map((m, i) => (
            <g key={m.id} className={NAMED.has(m.id) ? "th-marker named" : "th-marker"}>
              <line x1={x(m.date)} x2={x(m.date)} y1={12} y2={VALUE_H + NOTES_H} />
              {NAMED.has(m.id) && (
                <text x={x(m.date) + 4} y={14 + (i % 2) * 13} dominantBaseline="middle">
                  {t(MARKER_NAMES[m.id])}
                </text>
              )}
            </g>
          ))}
          <g className="th-line">
            <motion.path
              d={line}
              initial={{ pathLength: 0 }}
              whileInView={{ pathLength: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 1.6, ease: "easeInOut" }}
            />
          </g>
          <g className="th-dots">
            {QUOTES.map((q, i) => (
              <circle key={q.month} cx={xs[i]} cy={yValue(q.value)} r={i === index ? 6 : 3.5} className={i === index ? "now" : ""} />
            ))}
          </g>
          <text className="th-axis-title" x={PAD.left} y={VALUE_H + 10}>
            {t({ en: "Paper in circulation", ja: "出回っている紙幣の量" })}
          </text>
          <g className="th-bars">
            {QUOTES.map((q, i) =>
              q.notes === undefined ? null : (
                <rect
                  key={q.month}
                  className={i === index ? "now" : ""}
                  x={xs[i]! - 4}
                  width={8}
                  y={VALUE_H + NOTES_H - (q.notes / MAX_NOTES) * (NOTES_H - 22)}
                  height={(q.notes / MAX_NOTES) * (NOTES_H - 22)}
                  rx={2}
                />
              ),
            )}
          </g>
          <line className="th-baseline" x1={PAD.left} x2={width - PAD.right} y1={VALUE_H + NOTES_H} y2={VALUE_H + NOTES_H} />
          <g className="th-cursor">
            <motion.line
              animate={{ x1: xs[index], x2: xs[index] }}
              initial={false}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              y1={12}
              y2={VALUE_H + NOTES_H}
            />
          </g>
          {years.map((iso) => (
            <text key={iso} className="th-year" x={x(iso)} y={VALUE_H + NOTES_H + 18} textAnchor="middle">
              {formatShort(iso, "year", lang)}
            </text>
          ))}
        </svg>
      </div>

      <div className="th-readout" aria-live="polite">
        <div className="th-note-pair" aria-hidden>
          <div className="th-paper">
            <span>100</span>
            <small>
              <T en="livres in paper" ja="リーヴルの紙幣" />
            </small>
          </div>
          <span className="th-equals">=</span>
          <div className="th-coin-track">
            <motion.div className="th-coin-fill" initial={false} animate={{ width: `${quote.value}%` }} transition={{ type: "spring", stiffness: 120, damping: 20 }} />
            <span className="th-coin-label">
              <T en={`${coins} livres in coin`} ja={`硬貨で${coins}リーヴル`} />
            </span>
          </div>
        </div>
        <div className="th-month">
          <strong>{month}</strong>
          <span>
            <T
              en={`It took ${Math.round(paperPerCoin(quote) * 10) / 10} livres of paper to buy 1 livre in coin.`}
              ja={`硬貨1リーヴルを買うのに、紙幣${Math.round(paperPerCoin(quote) * 10) / 10}リーヴルが必要でした。`}
            />
            {quote.notes !== undefined && (
              <T
                en={` Paper in circulation: ${(quote.notes / 1000).toFixed(1)} billion livres.`}
                ja={`出回っている紙幣は${quote.notes / 100}億リーヴルです。`}
              />
            )}
          </span>
        </div>
        <p className="th-note">{t(NOTES[index]!)}</p>
      </div>

      <div className="controls">
        <button type="button" className="btn" onClick={() => (setPlaying(false), go(index - 1))} disabled={index === 0}>
          <T en="◀ Earlier" ja="◀ 前へ" />
        </button>
        <button type="button" className="btn primary" onClick={play}>
          {playing ? <T en="Pause" ja="一時停止" /> : <T en="▶ Play" ja="▶ 再生" />}
        </button>
        <button type="button" className="btn" onClick={() => (setPlaying(false), go(index + 1))} disabled={index === last}>
          <T en="Later ▶" ja="次へ ▶" />
        </button>
      </div>
      <p className="th-source">
        <T
          en="Source: Seymour E. Harris, The Assignats (1930), pages 166 to 186, from the Treasury's tables, which the government built from the price of gold and silver in Paris. Tables built from the prices of goods in each department give somewhat higher values but the same collapse."
          ja="出典：Seymour E. Harris『The Assignats』（1930年）166〜186ページ。政府がパリでの金と銀の値段をもとに作った財務省の表によります。各県の品物の値段から作った表では値打ちがやや高く出ますが、暴落のようすは同じです。"
        />
      </p>
    </Stage>
  );
}
