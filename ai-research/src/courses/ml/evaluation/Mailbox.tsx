import { useState } from "react";
import { clamp, range } from "../../../lib/math";
import { T, useT, type Bi } from "../../../i18n";
import { Canvas, Choice, Handle, Plot, Readout, Stats, percent, plural, toneColor, type Point, type Series } from "../../../components/viz";
import { Mark, MarkLegend } from "../shared/marks";
import { BIN, BINS, MAILBOX, count, scores, type Counts, type MailboxId, type Message } from "./threshold";

const SPAM = { shape: "triangle", tone: 2, name: { en: "Spam", ja: "迷惑メール" } } as const;
const ORDINARY = { shape: "circle", tone: 1, name: { en: "Ordinary mail", ja: "ふつうのメール" } } as const;

const BOXES: Readonly<Record<MailboxId, Bi>> = {
  half: { en: "Half is spam (100 of 200)", ja: "半分が迷惑メール（200通中100通）" },
  rare: { en: "Spam is rare (10 of 200)", ja: "迷惑メールは少ない（200通中10通）" },
};

const CELLS: readonly { id: keyof Counts; name: Bi; good: boolean }[] = [
  { id: "missed", name: { en: "Spam, missed", ja: "見逃した迷惑メール" }, good: false },
  { id: "caught", name: { en: "Spam, caught", ja: "捕まえた迷惑メール" }, good: true },
  { id: "leftAlone", name: { en: "Ordinary, left alone", ja: "通したふつうのメール" }, good: true },
  { id: "falseAlarms", name: { en: "Ordinary, false alarm", ja: "誤って捕まえたふつうのメール" }, good: false },
];

/** Stacks messages of the same bin on top of each other. */
const stacked = (messages: readonly Message[]) => {
  const height = new Map<string, number>();
  return messages.map((m) => {
    const key = `${m.spam}-${m.bin}`;
    const level = height.get(key) ?? 0;
    height.set(key, level + 1);
    return { ...m, level };
  });
};
const DOTS: Readonly<Record<MailboxId, ReturnType<typeof stacked>>> = { half: stacked(MAILBOX.half), rare: stacked(MAILBOX.rare) };

/** The same side margins as the `Plot` below it, so a dot sits right above its threshold on the axis. */
const LEFT = 14 + 4 * 7;
const RIGHT = 14;

export function Mailbox() {
  const t = useT();
  const [box, setBox] = useState<MailboxId>("half");
  const [from, setFrom] = useState(BINS / 2);
  const [tried, setTried] = useState<readonly [number, number]>([BINS / 2, BINS / 2]);

  const dots = DOTS[box];
  const counts = count(MAILBOX[box], from);
  const { accuracy, precision, recall } = scores(counts);
  const flagged = counts.caught + counts.falseAlarms;
  const spam = counts.caught + counts.missed;

  const move = (x: number) => {
    const to = clamp(Math.round(x / BIN), 0, BINS);
    setFrom(to);
    setTried([Math.min(tried[0], to), Math.max(tried[1], to)]);
  };
  const line = (pick: (from: number) => number | null): Point[] => range(tried[1] - tried[0] + 1).flatMap((i) => {
    const v = pick(tried[0] + i);
    return v === null ? [] : [[(tried[0] + i) * BIN, v] as const];
  });
  const at = (b: number) => scores(count(MAILBOX[box], b));
  const series: Series[] = [
    { id: "precision", tone: 3, name: { en: "Precision", ja: "適合率" }, y: line((b) => at(b).precision) },
    { id: "recall", tone: 5, name: { en: "Recall", ja: "再現率" }, y: line((b) => at(b).recall) },
    { id: "accuracy", tone: 4, name: { en: "Accuracy", ja: "正解率" }, y: line((b) => at(b).accuracy), dashed: true },
  ];

  return (
    <div>
      <Choice
        label={{ en: "Mailbox", ja: "受信箱" }}
        options={BOXES}
        value={box}
        onChange={(b) => {
          setBox(b);
          setTried([from, from]);
        }}
      />
      <Canvas height={330} label={{ en: "Two hundred messages by score. Everything to the right of the threshold is flagged.", ja: "200通のメールをスコア順に並べた図。しきい値より右は、迷惑メールと判定される" }}>
        {({ w, h }) => {
          const width = w - LEFT - RIGHT;
          const x = (v: number) => LEFT + (v / 100) * width;
          const [top, bottom] = [40, h - 4];
          const tallest = (kind: boolean) => Math.max(...dots.filter((d) => d.spam === kind).map((d) => d.level + 1));
          const gap = Math.min((bottom - top - 12) / (tallest(true) + tallest(false)), 13);
          const base = top + 6 + tallest(true) * gap;
          const r = Math.min((width / BINS) * 0.46, gap * 0.42);
          const cut = from * BIN;
          return (
            <>
              <rect x={x(cut)} y={top} width={x(100) - x(cut)} height={bottom - top} style={{ fill: "var(--muted)", fillOpacity: 0.16 }} />
              <line className="viz-axis" x1={x(0)} x2={x(100)} y1={base} y2={base} />
              {dots.map((d, i) => {
                const wrong = d.spam !== d.bin >= from;
                const look = d.spam ? SPAM : ORDINARY;
                const y = base + (d.spam ? -1 : 1) * (d.level + 0.65) * gap;
                return <Mark key={i} x={x((d.bin + 0.5) * BIN)} y={y} shape={look.shape} tone={look.tone} r={r} hollow={wrong} />;
              })}
              <line x1={x(cut)} x2={x(cut)} y1={22} y2={bottom} style={{ stroke: "var(--text)" }} strokeWidth={2.5} pointerEvents="none" />
              {cut > 22 && (
                <text x={x(cut) - 16} y={16} textAnchor="end">
                  {t({ en: "← let through", ja: "← 通す" })}
                </text>
              )}
              {cut < 80 && (
                <text x={x(cut) + 16} y={16}>
                  {t({ en: "flag as spam →", ja: "迷惑メールと判定 →" })}
                </text>
              )}
              <g className="ev-threshold">
                <Handle
                  frame={{ x, y: (v) => v, xInv: (px) => ((px - LEFT) / width) * 100, yInv: (py) => py }}
                  at={[cut, 14]}
                  step={BIN}
                  label={{ en: "Threshold", ja: "しきい値" }}
                  onMove={move}
                />
              </g>
            </>
          );
        }}
      </Canvas>
      <MarkLegend items={[SPAM, ORDINARY, { shape: "triangle", tone: 2, hollow: true, name: { en: "Hollow: a mistake", ja: "中抜きの印：間違い" } }]} />
      <div className="ev-scores">
        <Plot
          x={[0, 100]}
          y={[0, 1.04]}
          height={210}
          xLabel={{ en: "Threshold (score from 0 to 100)", ja: "しきい値（スコアは0〜100）" }}
          yLabel={{ en: "Share", ja: "割合" }}
          yFormat={percent}
          label={{ en: "Precision, recall, and accuracy at each threshold you have tried", ja: "試したしきい値ごとの、適合率・再現率・正解率" }}
          series={series}
        >
          {(f) => (
            <g pointerEvents="none">
              <line x1={f.x(from * BIN)} x2={f.x(from * BIN)} y1={f.top} y2={f.bottom} style={{ stroke: "var(--text)" }} strokeWidth={1.5} strokeOpacity={0.6} />
              {([[precision, 3], [recall, 5], [accuracy, 4]] as const).map(([v, tone]) => v !== null && <circle key={tone} cx={f.x(from * BIN)} cy={f.y(v)} r={5} style={{ fill: toneColor(tone), stroke: "var(--panel)", strokeWidth: 2 }} />)}
            </g>
          )}
        </Plot>
      </div>
      <dl className="ev-cells">
        {CELLS.map((c) => (
          <div key={c.id} className={c.good ? "ev-cell" : "ev-cell bad"}>
            <dt>{t(c.name)}</dt>
            <dd>
              {counts[c.id]} <span aria-hidden>{c.good ? "✓" : "✗"}</span>
            </dd>
          </div>
        ))}
      </dl>
      <Stats
        items={[
          { name: { en: "Precision", ja: "適合率" }, value: precision === null ? "–" : percent(precision) },
          { name: { en: "Recall", ja: "再現率" }, value: percent(recall) },
          { name: { en: "Accuracy", ja: "正解率" }, value: percent(accuracy) },
        ]}
      />
      <Readout>
        {flagged === 0 ? (
          <T
            en={`The filter flags nothing, so it catches no spam at all. Its accuracy is still ${percent(accuracy)}.`}
            ja={`フィルタは何も迷惑メールと判定しないので、1通も捕まえられません。それでも、正解率は${percent(accuracy)}です。`}
          />
        ) : (
          <>
            <T
              en={`Of the ${flagged} flagged ${plural(flagged, "message")}, ${counts.caught} really ${plural(counts.caught, "is", "are")} spam. Of the ${spam} spam messages, ${counts.caught} ${plural(counts.caught, "was", "were")} caught. `}
              ja={`迷惑メールと判定した${flagged}通のうち、本物は${counts.caught}通です。また、${spam}通の迷惑メールのうち、捕まえたのは${counts.caught}通です。`}
            />
            {recall >= 0.9 && precision! < 0.6 ? (
              <T en="Almost nothing slips through, but much of what you flag is innocent." ja="見逃しはほとんどありませんが、捕まえたものの多くはふつうのメールです。" />
            ) : recall < 0.6 && precision! >= 0.9 ? (
              <T en="When the filter flags a message, you can trust it, but it misses a lot of spam." ja="判定が出たときは信用できますが、多くの迷惑メールを見逃しています。" />
            ) : (
              <T en="Move the threshold left to catch more, or right to be surer." ja="もっと捕まえたいなら左へ、もっと確実にしたいなら右へ、しきい値を動かします。" />
            )}
          </>
        )}
      </Readout>
    </div>
  );
}
