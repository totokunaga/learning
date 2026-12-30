import { useRef, useState, type PointerEvent } from "react";
import { range, type Mat } from "../../../lib/math";
import { T, type Bi } from "../../../i18n";
import { Canvas, Choice, PlayerControls, Readout, Stats, plain, toneColor, usePlayer } from "../../../components/viz";
import { num } from "../shared/GradientTag";
import { FILTERS, K, OUT, PICTURES, SIZE, WEIGHTS, best, convolve, maxPool, patchSum, shift, type FilterId, type PictureId } from "./conv";

const FILTER_NAMES: Readonly<Record<FilterId, Bi>> = {
  upright: { en: "Upright line", ja: "縦の線" },
  flat: { en: "Flat line", ja: "横の線" },
  diagonal: { en: "Slanted line", ja: "斜めの線" },
  blur: { en: "Blur", ja: "ぼかし" },
};
const PICTURE_NAMES: Readonly<Record<PictureId, Bi>> = {
  seven: { en: "A 7", ja: "数字の7" },
  cross: { en: "A cross", ja: "十字" },
  blank: { en: "Blank", ja: "白紙" },
};
type View = "map" | "pooled";
const VIEWS: Readonly<Record<View, Bi>> = {
  map: { en: "What the filter found", ja: "フィルターが見つけたもの" },
  pooled: { en: "After max pooling", ja: "最大値プーリングのあと" },
};

/** The picture. Press and drag to draw or erase. The frame is the filter. */
function Picture({ image, at: [r, c], onPaint }: { image: Mat; at: readonly [number, number]; onPaint: (r: number, c: number, v: 0 | 1) => void }) {
  const brush = useRef<0 | 1 | null>(null);
  return (
    <Canvas
      height={(w) => w}
      maxWidth={252}
      label={{ en: "A small picture that you can draw on, with the filter on top", ja: "絵を描ける小さな画像と、その上にあるフィルター" }}
    >
      {({ w }) => {
        const s = w / SIZE;
        const cellAt = (e: PointerEvent<SVGGElement>) => {
          const box = e.currentTarget.ownerSVGElement!.getBoundingClientRect();
          const [x, y] = [Math.floor((e.clientX - box.left) / s), Math.floor((e.clientY - box.top) / s)];
          return x >= 0 && y >= 0 && x < SIZE && y < SIZE ? ([y, x] as const) : null;
        };
        return (
          <g
            className="ar-paint"
            onPointerDown={(e) => {
              const at = cellAt(e);
              if (!at) return;
              e.currentTarget.setPointerCapture(e.pointerId);
              brush.current = image[at[0]]![at[1]] ? 0 : 1;
              onPaint(at[0], at[1], brush.current);
            }}
            onPointerMove={(e) => {
              const at = cellAt(e);
              if (at && brush.current !== null) onPaint(at[0], at[1], brush.current);
            }}
            onPointerUp={() => (brush.current = null)}
            onPointerCancel={() => (brush.current = null)}
          >
            {range(SIZE * SIZE).map((i) => {
              const [y, x] = [Math.floor(i / SIZE), i % SIZE];
              return (
                <rect
                  key={i}
                  x={x * s + 0.75}
                  y={y * s + 0.75}
                  width={Math.max(0, s - 1.5)}
                  height={Math.max(0, s - 1.5)}
                  rx={2}
                  style={{ fill: image[y]![x] ? "var(--text)" : "var(--panel-2)" }}
                />
              );
            })}
            <rect className="ar-window" x={c * s} y={r * s} width={K * s} height={K * s} rx={4} fill="none" style={{ stroke: "var(--accent)" }} strokeWidth={3} />
          </g>
        );
      }}
    </Canvas>
  );
}

function Found({ map, max, at, onPick }: { map: Mat; max: number; at: (r: number, c: number) => "now" | "done" | "later"; onPick?: (r: number, c: number) => void }) {
  const n = map.length;
  return (
    <Canvas
      height={(w) => w}
      maxWidth={252}
      label={{ en: "Where the filter matched. Brighter means a stronger match", ja: "フィルターが一致した場所。明るいほど一致が強い" }}
    >
      {({ w }) => {
        const s = w / n;
        return (
          <g style={{ fill: toneColor(1) }}>
            {map.flatMap((row, r) =>
              row.map((v, c) => {
                const state = at(r, c);
                return (
                  <g key={`${r}-${c}`} className={onPick ? "ar-pick" : undefined} onClick={onPick && (() => onPick(r, c))} opacity={state === "later" ? 0.35 : 1}>
                    <rect x={c * s + 0.75} y={r * s + 0.75} width={Math.max(0, s - 1.5)} height={Math.max(0, s - 1.5)} rx={3} style={{ fill: "var(--panel-2)" }} />
                    <rect x={c * s + 0.75} y={r * s + 0.75} width={Math.max(0, s - 1.5)} height={Math.max(0, s - 1.5)} rx={3} opacity={Math.min(1, v / max)} />
                    {n <= 5 && (
                      <text x={(c + 0.5) * s} y={(r + 0.5) * s + 5} textAnchor="middle">
                        {plain(v)}
                      </text>
                    )}
                    {state === "now" && (
                      <rect
                        x={c * s + 1.5}
                        y={r * s + 1.5}
                        width={Math.max(0, s - 3)}
                        height={Math.max(0, s - 3)}
                        rx={3}
                        fill="none"
                        style={{ stroke: "var(--accent)" }}
                        strokeWidth={3}
                      />
                    )}
                  </g>
                );
              }),
            )}
          </g>
        );
      }}
    </Canvas>
  );
}

export function SlideFilter() {
  const [picture, setPicture] = useState<PictureId | "own">("seven");
  const [image, setImage] = useState<Mat>(PICTURES.seven);
  const [id, setId] = useState<FilterId>("upright");
  const [view, setView] = useState<View>("map");
  const player = usePlayer(OUT * OUT, 70);
  const [r, c] = [Math.floor(player.i / OUT), player.i % OUT];
  const filter = FILTERS[id];
  const map = convolve(image, filter);
  const sum = patchSum(image, filter, r, c);
  const top = best(filter);
  const step = (a: number, b: number) => (a < b ? "done" : a === b ? "now" : "later");

  return (
    <div>
      <Choice label={{ en: "Picture", ja: "画像" }} options={PICTURE_NAMES} value={picture as PictureId} onChange={(p) => (setPicture(p), setImage(PICTURES[p]))} />
      <Choice label={{ en: "Filter looks for", ja: "フィルターが探すもの" }} options={FILTER_NAMES} value={id} onChange={setId} />
      <Choice label={{ en: "Right side", ja: "右側の表示" }} options={VIEWS} value={view} onChange={setView} />
      <div className="ar-slide">
        <div>
          <p className="dl-cap">
            <T en="Picture. Draw on it." ja="画像（自由に描けます）" />
          </p>
          <Picture
            image={image}
            at={[r, c]}
            onPaint={(y, x, v) => {
              setPicture("own");
              setImage((old) => old.map((row, i) => (i === y ? row.map((o, j) => (j === x ? v : o)) : row)));
            }}
          />
        </div>
        <div>
          <p className="dl-cap">
            <T en="Filter" ja="フィルター" />
          </p>
          <table className="ar-filter">
            <tbody>
              {filter.map((row, i) => (
                <tr key={i}>
                  {row.map((v, j) => (
                    <td key={j} className={image[r + i]![c + j] ? "lit" : undefined}>
                      {plain(v)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div>
          <p className="dl-cap">
            <T en={VIEWS[view].en} ja={VIEWS[view].ja} />
          </p>
          {view === "map" ? (
            <Found map={map} max={top} at={(y, x) => step(y * OUT + x, player.i)} onPick={(y, x) => player.go(y * OUT + x)} />
          ) : (
            <Found map={maxPool(map)} max={top} at={(y, x) => (y === Math.floor(r / 2) && x === Math.floor(c / 2) ? "now" : "done")} />
          )}
        </div>
      </div>
      <Readout>
        <T
          en={`Multiply each filter number by the pixel under it, 1 if it is drawn and 0 if it is empty, and add them up: ${num(sum)}. The most this filter can reach is ${top}. ${sum >= top * 0.99 ? "This is a perfect match." : sum > 0 ? "This is a partial match." : "There is no match here, so ReLU makes it 0."}`}
          ja={`フィルターの各数に、その下の画素の値（描いてあれば1、なければ0）を掛けて足し合わせると、${num(sum)}になります。このフィルターで得られる最大の値は${top}です。${sum >= top * 0.99 ? "完全に一致しています。" : sum > 0 ? "一部だけ一致しています。" : "ここでは一致しないので、ReLUによって0になります。"}`}
        />
      </Readout>
      <PlayerControls player={player} />
      <div className="controls">
        <button type="button" className="btn" onClick={() => (setPicture("own"), setImage(shift(image)))}>
          <T en="Move the picture 1 to the right" ja="画像を右に1つずらす" />
        </button>
      </div>
      <Stats
        items={[
          { name: { en: "Weights in this filter", ja: "このフィルターの重みの数" }, value: WEIGHTS.filter },
          { name: { en: "Weights if every output had its own for every pixel", ja: "出力ごとに全画素分の重みを持つ場合" }, value: WEIGHTS.mlp.toLocaleString("en-US") },
        ]}
      />
    </div>
  );
}
