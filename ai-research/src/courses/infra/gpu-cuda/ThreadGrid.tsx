import { useState, type KeyboardEvent } from "react";
import { motion } from "motion/react";
import { clamp } from "../../../lib/math";
import { T, useT, type Bi } from "../../../i18n";
import { Canvas, Choice, Readout, Slider, Stats, plural, toneAt, toneColor } from "../../../components/viz";
import { DEMO_WARP, idleInWarp, launch, owner, type Slot } from "./grid";

type Size = "4" | "8" | "16";
const SIZES: Readonly<Record<Size, Bi>> = { "4": { en: "4", ja: "4" }, "8": { en: "8", ja: "8" }, "16": { en: "16", ja: "16" } };
const tint = (block: number) => `color-mix(in srgb, ${toneColor(toneAt(block))} 32%, var(--panel-2))`;
const move = { type: "spring", stiffness: 160, damping: 22 } as const;

type Layout = {
  height: number;
  cell: number;
  element: (i: number) => { x: number; y: number };
  thread: (s: Slot) => { x: number; y: number };
  block: (b: number) => { x: number; y: number; w: number; h: number };
  dataTitle: number;
  blockTitle: number;
};

/** Where everything goes at width `w`: the data as rows of cells, then the blocks of threads, several to a row. */
function place(w: number, n: number, perBlock: number): Layout {
  const narrow = w < 480;
  const cell = narrow ? 24 : 30;
  const gap = 3;
  const perRow = Math.max(1, Math.min(narrow ? 10 : 20, Math.floor((w + gap) / (cell + gap))));
  const dataTop = 24;
  const dataRows = Math.ceil(n / perRow);
  const t = narrow ? 16 : 24;
  const warps = Math.ceil(perBlock / DEMO_WARP);
  const inner = perBlock * t + (perBlock - 1) * 2 + (warps - 1) * 6;
  const bw = inner + 12;
  const bh = 22 + t + 8;
  const perLine = Math.max(1, Math.floor((w + 10) / (bw + 10)));
  const blockTitle = dataTop + dataRows * (cell + gap) + 22;
  const blocksTop = blockTitle + 10;
  const blocks = Math.ceil(n / perBlock);
  const block = (b: number) => ({ x: (b % perLine) * (bw + 10), y: blocksTop + Math.floor(b / perLine) * (bh + 10), w: bw, h: bh });
  return {
    height: blocksTop + Math.ceil(blocks / perLine) * (bh + 10),
    cell,
    element: (i) => ({ x: (i % perRow) * (cell + gap), y: dataTop + Math.floor(i / perRow) * (cell + gap) }),
    thread: (s) => {
      const b = block(s.block);
      return { x: b.x + 6 + s.thread * (t + 2) + s.warp * 4, y: b.y + 22 };
    },
    block,
    dataTitle: 14,
    blockTitle,
  };
}

export function ThreadGrid() {
  const t = useT();
  const [n, setN] = useState(20);
  const [size, setSize] = useState<Size>("8");
  const perBlock = Number(size);
  const run = launch(n, perBlock);
  const [pick, setPick] = useState({ block: 1, thread: 5 });
  const at = run.slots.find((s) => s.block === pick.block && s.thread === pick.thread) ?? run.slots.find((s) => s.index === Math.min(13, n - 1))!;
  const idle = idleInWarp(at, n, perBlock);
  const warpEnd = Math.min(perBlock, (at.warp + 1) * DEMO_WARP) - 1;
  const choose = (s: Slot) => setPick({ block: s.block, thread: s.thread });
  const key = (s: Slot) => (e: KeyboardEvent) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), choose(s));
  const threadSize = (w: number) => (w < 480 ? 16 : 24);

  return (
    <div>
      <div className="ix-two">
        <Slider label={{ en: "Numbers to add, n", ja: "足す数の個数 n" }} value={n} min={1} max={40} step={1} onChange={setN} />
        <Choice label={{ en: "Threads per block", ja: "1ブロックのスレッド数" }} options={SIZES} value={size} onChange={setSize} />
      </div>
      <Canvas height={(w) => place(w, n, perBlock).height} label={{ en: "The data as numbered cells, and the blocks of threads that compute them", ja: "番号つきのマスで表したデータと、それを計算するスレッドのブロック" }}>
        {({ w }) => {
          const L = place(w, n, perBlock);
          const tw = threadSize(w);
          const from = L.element(at.index);
          const to = L.thread(at);
          return (
            <>
              <text x={0} y={L.dataTitle} className="gk-title">
                {t({ en: `Data: c[0] to c[${n - 1}]`, ja: `データ：c[0]〜c[${n - 1}]` })}
              </text>
              {Array.from({ length: n }, (_, i) => {
                const p = L.element(i);
                const b = owner(i, perBlock).block;
                const on = i === at.index && at.active;
                const slot = run.slots[i]!;
                return (
                  <g key={i} role="button" tabIndex={0} aria-label={t({ en: `Element ${i}`, ja: `要素${i}` })} className="gk-hit" onClick={() => choose(slot)} onKeyDown={key(slot)}>
                    <rect x={p.x} y={p.y} width={L.cell} height={L.cell} rx={5} style={{ fill: tint(b), stroke: on ? "var(--text)" : toneColor(toneAt(b)) }} strokeWidth={on ? 2.5 : 1} />
                    <text x={p.x + L.cell / 2} y={p.y + L.cell / 2 + 4} textAnchor="middle" className="gk-num">
                      {i}
                    </text>
                  </g>
                );
              })}
              <text x={0} y={L.blockTitle} className="gk-title">
                {t({ en: `The grid: ${run.blocks} ${plural(run.blocks, "block")} of ${perBlock} threads`, ja: `グリッド：${perBlock}スレッドのブロックが${run.blocks}個` })}
              </text>
              {Array.from({ length: run.blocks }, (_, b) => {
                const r = L.block(b);
                return (
                  <g key={b}>
                    <rect x={r.x} y={r.y} width={r.w} height={r.h} rx={8} style={{ fill: "var(--panel)", stroke: toneColor(toneAt(b)) }} strokeWidth={1.5} />
                    <text x={r.x + 7} y={r.y + 15} className="gk-label">
                      {t({ en: `block ${b}`, ja: `ブロック${b}` })}
                    </text>
                  </g>
                );
              })}
              {run.slots.map((s) => {
                const p = L.thread(s);
                const on = s === at;
                return (
                  <g key={`${s.block}-${s.thread}`} role="button" tabIndex={0} aria-label={t({ en: `Thread ${s.thread} of block ${s.block}`, ja: `ブロック${s.block}のスレッド${s.thread}` })} className="gk-hit" onClick={() => choose(s)} onKeyDown={key(s)}>
                    <rect
                      x={p.x}
                      y={p.y}
                      width={tw}
                      height={tw}
                      rx={4}
                      className={s.active ? undefined : "gk-idle"}
                      style={{ fill: s.active ? tint(s.block) : "var(--panel-2)", stroke: on ? "var(--text)" : s.active ? toneColor(toneAt(s.block)) : "var(--muted)" }}
                      strokeWidth={on ? 2.5 : 1}
                    />
                    <text x={p.x + tw / 2} y={p.y + tw / 2 + 4} textAnchor="middle" className="gk-tnum">
                      {s.thread}
                    </text>
                  </g>
                );
              })}
              {at.active && (
                <g style={{ stroke: "var(--text)" }} pointerEvents="none">
                  <motion.line
                    initial={false}
                    animate={{ x1: from.x + L.cell / 2, y1: from.y + L.cell, x2: clamp(to.x + tw / 2, 0, w), y2: to.y }}
                    transition={move}
                    strokeWidth={1.5}
                    strokeDasharray="4 3"
                  />
                </g>
              )}
            </>
          );
        }}
      </Canvas>
      <p className="ix-note">
        <T
          en={`The small gaps cut each block into warps of ${DEMO_WARP} threads, so that the picture fits. A real warp has 32. Faded cells are threads whose i is n or more. They start, check i < n, and stop.`}
          ja={`ブロックの中の小さなすき間は、${DEMO_WARP}スレッドずつのワープの区切りです。図に収めるために${DEMO_WARP}にしていますが、本物のワープは32スレッドです。薄いマスは、iがn以上になるスレッドです。起動はしますが、i < n を確かめた時点で何もせずに終わります。`}
        />
      </p>
      <Stats
        items={[
          { name: { en: "Blocks in the grid", ja: "グリッドのブロック数" }, value: run.blocks },
          { name: { en: "Threads launched", ja: "起動したスレッド" }, value: run.slots.length },
          { name: { en: "Threads with nothing to do", ja: "仕事のないスレッド" }, value: run.idle },
        ]}
      />
      <Readout>
        {at.active && idle ? (
          <T
            en={`Element ${at.index} belongs to thread ${at.thread} of block ${at.block}: ${at.block} × ${perBlock} + ${at.thread} = ${at.index}. That thread sits in warp ${at.warp} of its block, with threads ${at.warp * DEMO_WARP} to ${warpEnd}. ${idle[0] === idle[1] ? `Thread ${idle[0]} fails the check i < n, so it waits` : `Threads ${idle[0]} to ${idle[1]} fail the check i < n, so they wait`} while the rest of the warp adds.`}
            ja={`要素${at.index}を計算するのは、ブロック${at.block}のスレッド${at.thread}です。${at.block} × ${perBlock} + ${at.thread} = ${at.index} となるからです。このスレッドはブロックの中のワープ${at.warp}に属していて、このワープにはスレッド${at.warp * DEMO_WARP}〜${warpEnd}が入っています。そのうちスレッド${idle[0] === idle[1] ? idle[0] : `${idle[0]}〜${idle[1]}`}は i < n が成り立たないので、ワープのほかのスレッドが足し算をする間、待っています。`}
          />
        ) : at.active ? (
          <T
            en={`Element ${at.index} belongs to thread ${at.thread} of block ${at.block}: ${at.block} × ${perBlock} + ${at.thread} = ${at.index}. That thread sits in warp ${at.warp} of its block, with threads ${at.warp * DEMO_WARP} to ${warpEnd}, and all of them run each instruction together.`}
            ja={`要素${at.index}を計算するのは、ブロック${at.block}のスレッド${at.thread}です。${at.block} × ${perBlock} + ${at.thread} = ${at.index} となるからです。このスレッドはブロックの中のワープ${at.warp}に属していて、このワープに入るスレッド${at.warp * DEMO_WARP}〜${warpEnd}は、どの命令も一緒に実行します。`}
          />
        ) : (
          <T
            en={`Thread ${at.thread} of block ${at.block} gets i = ${at.block} × ${perBlock} + ${at.thread} = ${at.index}. That is past the last element, c[${n - 1}], so the check i < n is false and it writes nothing.`}
            ja={`ブロック${at.block}のスレッド${at.thread}は、i = ${at.block} × ${perBlock} + ${at.thread} = ${at.index} になります。これは最後の要素 c[${n - 1}] より先なので、i < n が成り立たず、何も書き込みません。`}
          />
        )}
      </Readout>
    </div>
  );
}
