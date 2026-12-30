import { useState } from "react";
import { motion } from "motion/react";
import { range } from "../../../lib/math";
import { T, useT, type Bi } from "../../../i18n";
import { Canvas, Choice, Readout, Slider, plain, toneColor } from "../../../components/viz";
import { PRESETS, apply, rank, type M2, type PresetId, type V2 } from "./plane";

type Pick = PresetId | "own";
const LABELS: Readonly<Record<Pick, Bi>> = {
  stay: { en: "Do nothing", ja: "何もしない" },
  stretch: { en: "Stretch", ja: "伸ばす" },
  rotate: { en: "Rotate", ja: "回す" },
  shear: { en: "Slant", ja: "傾ける" },
  flatten: { en: "Flatten", ja: "つぶす" },
  own: { en: "Your own", ja: "自分で作る" },
};
const CELLS = [
  { r: 0, c: 0, label: { en: "Row 1, column 1", ja: "1行1列" } },
  { r: 0, c: 1, label: { en: "Row 1, column 2", ja: "1行2列" } },
  { r: 1, c: 0, label: { en: "Row 2, column 1", ja: "2行1列" } },
  { r: 1, c: 1, label: { en: "Row 2, column 2", ja: "2行2列" } },
] as const;

const REACH = 3;
const LINES = range(REACH * 2 + 1).map((i) => i - REACH);
/** The letter F, because it looks different when it is turned or flipped. */
const F: readonly V2[] = [[0, 0], [0, 2], [1.2, 2], [1.2, 1.6], [0.4, 1.6], [0.4, 1.2], [1, 1.2], [1, 0.8], [0.4, 0.8], [0.4, 0]];
const move = { type: "spring", stiffness: 90, damping: 18 } as const;

const STORY: Readonly<Record<0 | 1 | 2, Bi>> = {
  2: {
    en: "Lines stay straight, the origin stays put, and the grid still covers the plane. Both directions survive, so the rank is 2.",
    ja: "直線は直線のまま、原点も動きません。格子も平面全体をおおったままです。2つの方向がどちらもつぶれずに残るので、ランクは2です。",
  },
  1: {
    en: "The whole plane is squashed onto one line. Many points land on the same spot, so you cannot undo this. Only one direction survives, so the rank is 1.",
    ja: "平面全体が1本の直線につぶれました。たくさんの点が同じ場所に重なるので、元には戻せません。つぶれずに残る方向は1つだけなので、ランクは1です。",
  },
  0: { en: "Everything lands on the origin. No direction survives, so the rank is 0.", ja: "すべてが原点に集まりました。残る方向が1つもないので、ランクは0です。" },
};

export function MovePlane() {
  const t = useT();
  const [pick, setPick] = useState<Pick>("stay");
  const [m, setM] = useState<M2>(PRESETS.stay);

  return (
    <div>
      <Choice
        label={{ en: "Matrix", ja: "行列" }}
        options={LABELS}
        value={pick}
        onChange={(p) => {
          setPick(p);
          if (p !== "own") setM(PRESETS[p]);
        }}
      />
      <Canvas height={(w) => Math.min(380, w * 0.8)} label={{ en: "A grid and the letter F, moved by the matrix", ja: "行列によって動く格子と文字F" }}>
        {({ w, h }) => {
          const unit = Math.min(w, h) / 8.5;
          const px = (v: V2): V2 => {
            const [x, y] = apply(m, v);
            return [w / 2 + x * unit, h / 2 - y * unit];
          };
          const line = (a: V2, b: V2) => {
            const [[x1, y1], [x2, y2]] = [px(a), px(b)];
            return { x1, y1, x2, y2 };
          };
          const shape = `M${F.map((p) => px(p).map((v) => v.toFixed(1)).join(" ")).join("L")}Z`;
          return (
            <>
              {LINES.flatMap((k) => [
                { id: `v${k}`, at: line([k, -REACH], [k, REACH]), axis: k === 0 },
                { id: `h${k}`, at: line([-REACH, k], [REACH, k]), axis: k === 0 },
              ]).map((l) => (
                <g key={l.id} style={{ stroke: l.axis ? "var(--muted)" : "var(--line)" }}>
                  <motion.line initial={false} animate={l.at} transition={move} strokeWidth={l.axis ? 2 : 1.2} />
                </g>
              ))}
              <g style={{ fill: toneColor(4), fillOpacity: 0.75 }}>
                <motion.path initial={false} animate={{ d: shape }} transition={move} />
              </g>
              <g style={{ stroke: toneColor(1) }}>
                <motion.line initial={false} animate={line([0, 0], [1, 0])} transition={move} strokeWidth={4} strokeLinecap="round" />
              </g>
              <g style={{ stroke: toneColor(2) }}>
                <motion.line initial={false} animate={line([0, 0], [0, 1])} transition={move} strokeWidth={4} strokeLinecap="round" />
              </g>
            </>
          );
        }}
      </Canvas>
      <div className="controls la-matrix">
        {CELLS.map(({ r, c, label }) => (
          <Slider
            key={label.en}
            label={label}
            min={-2}
            max={2}
            step={0.25}
            value={m[r][c]}
            onChange={(v) => {
              setPick("own");
              setM(m.map((row, i) => row.map((old, j) => (i === r && j === c ? v : old))) as unknown as M2);
            }}
          />
        ))}
      </div>
      <Readout>
        <T
          en={`Column 1 says where the blue arrow lands: (${plain(m[0][0])}, ${plain(m[1][0])}). Column 2 says where the orange arrow lands: (${plain(m[0][1])}, ${plain(m[1][1])}). `}
          ja={`1列目は青い矢印の行き先 (${plain(m[0][0])}, ${plain(m[1][0])}) を、2列目はオレンジの矢印の行き先 (${plain(m[0][1])}, ${plain(m[1][1])}) を表します。`}
        />
        {t(STORY[rank(m)])}
      </Readout>
    </div>
  );
}
