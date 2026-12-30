import { useMemo, useState } from "react";
import { clamp } from "../../../lib/math";
import { T, useT, type Bi } from "../../../i18n";
import { Choice, Handle, Plot, Readout, type Point } from "../../../components/viz";
import { Mark } from "../shared/marks";
import { drawn, labelings, separate, type Labeling } from "./shatter";

const SIZE = 10;
type Count = "2" | "3" | "4";
const COUNTS: Readonly<Record<Count, Bi>> = { "2": { en: "2 points", ja: "2点" }, "3": { en: "3 points", ja: "3点" }, "4": { en: "4 points", ja: "4点" } };
const FIRST: readonly Point[] = [[2.5, 2.5], [7.5, 3], [5, 7.5], [2.5, 7]];
const snap = (v: number) => clamp(Math.round(v * 2) / 2, 0.5, SIZE - 0.5);
const LOOK = [{ shape: "circle", tone: 1 }, { shape: "triangle", tone: 2 }] as const;
const look = (on: boolean | undefined) => LOOK[on ? 1 : 0];

export function ShatterPoints() {
  const t = useT();
  const [count, setCount] = useState<Count>("3");
  const [all, setAll] = useState<readonly Point[]>(FIRST);
  const [picked, setPicked] = useState(3);

  const points = useMemo(() => all.slice(0, Number(count)), [all, count]);
  const cases = useMemo(() => labelings(points.length).map((labels) => ({ labels, border: separate(points, labels) })), [points]);
  const done = cases.filter((c) => c.border).length;
  const shown = cases[Math.min(picked, cases.length - 1)]!;
  const line = shown.border && drawn(shown.border, SIZE);

  const mini = (labels: Labeling, segment: readonly [Point, Point] | null, ok: boolean) => (
    <svg viewBox="0 0 60 60" width={60} height={60} aria-hidden>
      {segment && <line x1={segment[0][0] * 6} y1={60 - segment[0][1] * 6} x2={segment[1][0] * 6} y2={60 - segment[1][1] * 6} style={{ stroke: "var(--text)" }} strokeWidth={1.5} />}
      {points.map(([x, y], i) => (
        <Mark key={i} x={x * 6} y={60 - y * 6} r={4.5} {...look(labels[i])} />
      ))}
      {!ok && <path d="M20 20L40 40M40 20L20 40" style={{ stroke: "var(--bad)" }} strokeWidth={3} strokeLinecap="round" />}
    </svg>
  );

  return (
    <div>
      <Choice
        label={{ en: "Number of points", ja: "点の数" }}
        options={COUNTS}
        value={count}
        onChange={(c) => {
          setCount(c);
          setPicked(c === "4" ? 5 : 3);
        }}
      />
      <div className="lt-pair">
        <Plot
          x={[0, SIZE]}
          y={[0, SIZE]}
          height={300}
          xLabel={{ en: "First feature", ja: "1つ目の特徴量" }}
          yLabel={{ en: "Second feature", ja: "2つ目の特徴量" }}
          label={{ en: "Points you can drag, with one labeling and a line that separates it", ja: "ドラッグできる点と、選んだ色分けを分ける直線" }}
        >
          {(f) => (
            <>
              {line && <line x1={f.x(line[0][0])} y1={f.y(line[0][1])} x2={f.x(line[1][0])} y2={f.y(line[1][1])} style={{ stroke: "var(--text)" }} strokeWidth={2.5} clipPath={f.clip} />}
              {points.map((p, i) => (
                <g key={i}>
                  <Handle frame={f} at={p} step={0.5} tone={look(shown.labels[i]).tone} label={{ en: `Point ${i + 1}`, ja: `点${i + 1}` }} onMove={(x, y) => setAll(all.map((old, j) => (j === i ? [snap(x), snap(y)] : old)))} />
                  <circle cx={f.x(p[0])} cy={f.y(p[1])} r={9} pointerEvents="none" style={{ fill: "var(--panel)" }} />
                  <Mark x={f.x(p[0])} y={f.y(p[1])} r={9} {...look(shown.labels[i])} />
                </g>
              ))}
            </>
          )}
        </Plot>
        <div>
          <div className="lt-count">
            <b>
              {done} / {cases.length}
            </b>{" "}
            {t({ en: "labelings can be split by a line", ja: "通りの色分けを、直線で分けられる" })}
          </div>
          <div className={cases.length === 16 ? "lt-cases wide" : "lt-cases"}>
            {cases.map((c, i) => (
              <button
                key={i}
                type="button"
                className={i === Math.min(picked, cases.length - 1) ? "lt-case on" : c.border ? "lt-case" : "lt-case bad"}
                aria-pressed={i === picked}
                aria-label={t({ en: `Labeling ${i + 1}, ${c.border ? "possible" : "impossible"}`, ja: `色分け${i + 1}（${c.border ? "分けられる" : "分けられない"}）` })}
                onClick={() => setPicked(i)}
              >
                {mini(c.labels, c.border && drawn(c.border, SIZE), c.border !== null)}
              </button>
            ))}
          </div>
        </div>
      </div>
      <Readout>
        {done === cases.length ? (
          <T
            en={`A line can produce all ${cases.length} ways to color these ${count} points. It shatters them, so examples like these could never prove a line wrong.`}
            ja={`この${count}点の色分けは${cases.length}通りあり、直線はそのすべてを作れます。つまり、直線はこの${count}点を粉砕します。このとき、どんなラベルがついても直線で説明できてしまいます。`}
          />
        ) : count === "4" ? (
          <T
            en={`Out of ${cases.length} colorings, ${cases.length - done} are impossible for a line. Wherever you put four points, at least 2 stay impossible. So lines can shatter 3 points but never 4, and their VC dimension is 3.`}
            ja={`${cases.length}通りの色分けのうち、${cases.length - done}通りは直線では作れません。4つの点をどこに置いても、少なくとも2通りは作れないままです。直線が粉砕できるのは3点までなので、直線のVC次元は3です。`}
          />
        ) : (
          <T
            en={`Out of ${cases.length} colorings, ${cases.length - done} are impossible here, because the points are in a row or on top of each other. The VC dimension only asks for some position that works, so move them apart.`}
            ja={`点が一直線に並んでいるか、重なっているため、${cases.length}通りのうち${cases.length - done}通りは作れません。ただし、VC次元では、うまくいく置き方が1つでもあればかまいません。点を動かしてみましょう。`}
          />
        )}
      </Readout>
    </div>
  );
}
