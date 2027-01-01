import { useState } from "react";
import { clamp, range } from "../../../lib/math";
import { T, useT, type Bi } from "../../../i18n";
import { Choice, Handle, Legend, Readout, Slider, Stats, Tex, plain, toneColor, twoDecimals, type Frame } from "../../../components/viz";
import { PixelArrow, SquareMap } from "../shared/SquareMap";
import { eigen, lineOf, look, SHAPES, unit, type Eigen, type ShapeId } from "./eigen";
import type { V2 } from "./plane";

const LABELS: Readonly<Record<ShapeId, Bi>> = {
  stretch: { en: "Stretch", ja: "伸ばす" },
  symmetric: { en: "Symmetric", ja: "対称" },
  shear: { en: "Slant", ja: "傾ける" },
  rotate: { en: "Rotate", ja: "回す" },
};
const REACH = 3.3;
const ROUND = range(121).map((i) => (i * 360) / 120);
const snap = (deg: number) => ((Math.round(deg) % 360) + 360) % 360;
const degrees = (d: number) => `${plain(d)}°`;
/** Whole degrees, with two decimals close to a line, where "0°" would hide a small turn. */
const turnText = (turn: number) => degrees(Number(turn.toFixed(turn < 1 || turn > 179 ? 2 : 0)));
/** Folds 0 to 360 into one turn of the line, so 225° and 45° are the same direction. */
const key = (shape: ShapeId, deg: number) => `${shape}:${lineOf(deg)}`;

/** A line through the origin at `deg`, with its eigenvalue written at the end. */
function EigenLine({ f, e, found }: { f: Frame; e: Eigen; found: boolean }) {
  const t = useT();
  const [x, y] = unit(e.deg);
  const end = REACH * 0.98;
  const tip: V2 = [x * end, y * end];
  const label: V2 = [x * (REACH - 0.45), y * (REACH - 0.45)];
  return (
    <g>
      <g style={{ stroke: toneColor(3) }}>
        <line x1={f.x(-tip[0])} y1={f.y(-tip[1])} x2={f.x(tip[0])} y2={f.y(tip[1])} strokeWidth={found ? 2.5 : 1.5} strokeDasharray={found ? undefined : "4 4"} />
      </g>
      <text className="viz-tick mx-halo" x={clamp(f.x(label[0]), f.left + 30, f.right - 30)} y={clamp(f.y(label[1]) + (y > 0.2 ? 14 : -6), f.top + 12, f.bottom - 6)} textAnchor="middle" fontWeight={700}>
        {t({ en: `× ${twoDecimals(e.value)}`, ja: `${twoDecimals(e.value)}倍` })}
      </text>
    </g>
  );
}

export function OnlyStretch() {
  const [shape, setShape] = useState<ShapeId>("stretch");
  const [deg, setDeg] = useState(30);
  const [found, setFound] = useState<ReadonlySet<string>>(new Set());
  const [shown, setShown] = useState(false);
  const m = SHAPES[shape];
  const now = look(m, deg);
  const answer = eigen(m);
  const all = answer === "every" ? [] : answer;
  const mine = all.filter((e) => found.has(key(shape, e.deg)));

  const turnTo = (next: number) => {
    const d = snap(next);
    setDeg(d);
    if (look(m, d).value !== null) setFound(new Set([...found, key(shape, d)]));
  };
  const [[a, b], [c, d]] = m;

  return (
    <div>
      <Choice
        label={{ en: "Matrix", ja: "行列" }}
        options={LABELS}
        value={shape}
        onChange={(s) => {
          setShape(s);
          setShown(false);
          if (look(SHAPES[s], deg).value !== null) setFound(new Set([...found, key(s, deg)]));
        }}
      />
      <p className="la-which">
        <Tex tex={`M = \\begin{bmatrix} ${a} & ${b} \\\\ ${c} & ${d} \\end{bmatrix}`} />
      </p>
      <SquareMap
        x={[-REACH, REACH]}
        y={[-REACH, REACH]}
        xLabel={{ en: "First number", ja: "1つ目の数" }}
        yLabel={{ en: "Second number", ja: "2つ目の数" }}
        label={{ en: "An arrow v of length 1 that you can turn, and the arrow Mv that the matrix makes from it", ja: "回せる長さ1の矢印vと、行列がそこから作る矢印Mv" }}
      >
        {(f) => {
          const o: V2 = [f.x(0), f.y(0)];
          const px = ([x, y]: V2): V2 => [f.x(x), f.y(y)];
          const oval = ROUND.map((r) => px(look(m, r).mv));
          const circle = ROUND.map((r) => px(unit(r)));
          const path = (ps: readonly V2[]) => `M${ps.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}Z`;
          const tipV = px(now.v);
          const tipM = px(now.mv);
          const away = (p: V2, v: V2, by: number): V2 => {
            const len = Math.hypot(v[0], v[1]) || 1;
            return [clamp(p[0] + (v[0] / len) * by, f.left + 14, f.right - 14), clamp(p[1] - (v[1] / len) * by + 5, f.top + 14, f.bottom - 6)];
          };
          const [vx, vy] = away(tipV, now.v, 22);
          const [mx, my] = away(tipM, now.mv, 24);
          return (
            <g clipPath={f.clip}>
              <line className="viz-axis" x1={f.left} x2={f.right} y1={o[1]} y2={o[1]} />
              <line className="viz-axis" x1={o[0]} x2={o[0]} y1={f.top} y2={f.bottom} />
              {all.map((e) => (shown || found.has(key(shape, e.deg))) && <EigenLine key={e.deg} f={f} e={e} found={found.has(key(shape, e.deg))} />)}
              <path d={path(circle)} fill="none" style={{ stroke: "var(--muted)" }} strokeWidth={1.2} strokeDasharray="3 4" />
              <path d={path(oval)} fill="none" style={{ stroke: toneColor(2) }} strokeWidth={1.5} strokeDasharray="6 5" strokeOpacity={0.8} />
              <PixelArrow from={o} to={tipM} tone={2} width={4} />
              <PixelArrow from={o} to={tipV} tone={1} width={3} />
              <text className="mx-halo" x={vx} y={vy} textAnchor="middle" fontWeight={700}>
                v
              </text>
              <text className="mx-halo" x={mx} y={my} textAnchor="middle" fontWeight={700}>
                Mv
              </text>
              <Handle frame={f} at={now.v} step={0.1} tone={1} label={{ en: "Tip of arrow v", ja: "矢印vの先" }} onMove={(x, y) => turnTo((Math.atan2(y, x) * 180) / Math.PI)} />
            </g>
          );
        }}
      </SquareMap>
      <Legend
        items={[
          { tone: 1, name: { en: "v, length 1", ja: "v（長さ1）" } },
          { tone: 2, name: { en: "Mv", ja: "Mv" } },
          { tone: 2, dashed: true, name: { en: "Where Mv can land", ja: "Mvの行き先になりうる場所" } },
        ]}
      />
      <div className="controls">
        <Slider label={{ en: "Direction of v", ja: "vの向き" }} min={0} max={359} step={1} value={deg} format={degrees} onChange={turnTo} />
        <button type="button" className="btn" aria-pressed={shown} onClick={() => setShown(!shown)}>
          {shown ? <T en="Hide the answer" ja="答えを隠す" /> : <T en="Show the answer" ja="答えを見る" />}
        </button>
      </div>
      <Stats
        items={[
          { name: { en: "Turn from v to Mv", ja: "vからMvへの回転" }, value: now.turn === null ? "–" : turnText(now.turn) },
          { name: { en: "Length of Mv", ja: "Mvの長さ" }, value: twoDecimals(Math.hypot(...now.mv)) },
          { name: { en: "Directions you found", ja: "見つけた方向" }, value: mine.length ? mine.map((e) => degrees(e.deg)).join(", ") : "–" },
        ]}
      />
      <Readout>
        {now.value === null ? (
          <T
            en={`Mv is turned ${turnText(now.turn!)} away from v, so v is not an eigenvector. ${shown ? "" : "Keep turning v until Mv lies on the same line, pointing the same way or the opposite way. "}`}
            ja={`Mvはvから${turnText(now.turn!)}回っているので、vは固有ベクトルではありません。${shown ? "" : "Mvが同じ直線の上に乗るまで、vを回し続けましょう。同じ向きでも、反対向きでもかまいません。"}`}
          />
        ) : Math.abs(now.value - 1) < 1e-9 ? (
          <T
            en="Mv lies along v and is just as long. The matrix left v as it was, so v is an eigenvector with eigenvalue 1. "
            ja="Mvはvと同じ向きで、長さも同じです。行列はvをそのままにしたので、vは固有ベクトルで、固有値は1です。"
          />
        ) : Math.abs(now.value + 1) < 1e-9 ? (
          <T
            en="Mv points exactly the opposite way and is just as long. That still counts. v is an eigenvector with eigenvalue −1, and the minus sign means the matrix flips it. "
            ja="Mvはちょうど反対向きで、長さは同じです。これも数に入ります。vは固有ベクトルで、固有値は−1です。マイナスは、行列がvを反対向きにすることを表します。"
          />
        ) : now.value > 0 ? (
          <T
            en={`Mv lies along v and is ${twoDecimals(now.value)} times as long. The matrix only stretched v, so v is an eigenvector with eigenvalue ${twoDecimals(now.value)}. `}
            ja={`Mvはvと同じ向きで、長さは${twoDecimals(now.value)}倍です。行列はvを伸び縮みさせただけなので、vは固有ベクトルで、固有値は${twoDecimals(now.value)}です。`}
          />
        ) : now.value < 0 ? (
          <T
            en={`Mv points exactly the opposite way and is ${twoDecimals(-now.value)} times as long. That still counts. v is an eigenvector with eigenvalue ${twoDecimals(now.value)}, and the minus sign means the matrix flips it. `}
            ja={`Mvはちょうど反対向きで、長さは${twoDecimals(-now.value)}倍です。これも数に入ります。vは固有ベクトルで、固有値は${twoDecimals(now.value)}です。マイナスは、行列がvを反対向きにすることを表します。`}
          />
        ) : (
          <T en="Mv has no length at all. v is an eigenvector with eigenvalue 0. " ja="Mvの長さは0です。vは固有ベクトルで、固有値は0です。" />
        )}
        {shown &&
          (all.length === 0 ? (
            <T en="This matrix has no eigenvector. No arrow stays on its own line." ja="この行列には、固有ベクトルがありません。自分の直線の上にとどまる矢印が1本もないのです。" />
          ) : all.length === 1 ? (
            <T
              en={`This matrix has only one eigenvector direction, ${degrees(all[0]!.deg)} with eigenvalue ${twoDecimals(all[0]!.value)}.`}
              ja={`この行列の固有ベクトルの方向は、${degrees(all[0]!.deg)}の1つだけで、固有値は${twoDecimals(all[0]!.value)}です。`}
            />
          ) : (
            <T
              en={`This matrix has two eigenvector directions: ${all.map((e) => `${degrees(e.deg)} with eigenvalue ${twoDecimals(e.value)}`).join(", and ")}.`}
              ja={`この行列の固有ベクトルの方向は2つあり、${all.map((e) => `${degrees(e.deg)}では固有値が${twoDecimals(e.value)}`).join("、")}です。`}
            />
          ))}
      </Readout>
    </div>
  );
}
