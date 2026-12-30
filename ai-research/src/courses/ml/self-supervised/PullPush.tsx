import { useState } from "react";
import { T, useT, type Bi } from "../../../i18n";
import { Canvas, Choice, Legend, Readout, Stats, toneColor, useRun } from "../../../components/viz";
import { PICTURES, SHAPE_IDS, START, neighbors, represent, shares, trainContrast, type Ignore, type Moment } from "./contrast";
import { Pixels, SHAPE_NAME } from "./Picture";

const PAIRS: Readonly<Record<Ignore, Bi>> = {
  light: { en: "Same shape, new background", ja: "形は同じで、背景が違う" },
  shape: { en: "Same background, new shape", ja: "背景は同じで、形が違う" },
};

const place = (i: number) => ({ shape: Math.floor(i / 5), light: i % 5 });
const index = (shape: number, light: number) => shape * 5 + light;

/** The partner of a picture, and one picture from every other source. */
function rivals(i: number, ignore: Ignore): { partner: number; others: number[] } {
  const { shape, light } = place(i);
  return ignore === "light"
    ? { partner: index(shape, (light + 2) % 5), others: SHAPE_IDS.map((_, s) => index(s, light)).filter((o) => o !== i) }
    : { partner: index((shape + 1) % 4, light), others: [0, 1, 2, 3, 4].map((l) => index(shape, l)).filter((o) => o !== i) };
}

export function PullPush() {
  const t = useT();
  const [ignore, setIgnore] = useState<Ignore>("light");
  const [anchor, setAnchor] = useState(7);
  const run = useRun<Moment>(60);

  const w = run.frame?.w ?? START;
  const near = neighbors(w);
  const done = run.frame !== null && !run.running;
  const { partner, others } = rivals(anchor, ignore);
  const share = shares(w, anchor, [partner, ...others]);

  return (
    <div>
      <Choice
        label={{ en: "The two pictures in a pair", ja: "ペアの2枚" }}
        options={PAIRS}
        value={ignore}
        onChange={(v) => {
          setIgnore(v);
          run.clear();
        }}
      />
      <Canvas height={(width) => Math.min(430, width)} maxWidth={620} label={{ en: "20 small pictures placed by the direction of their representation", ja: "表現の向きに従って並べた20枚の小さな画像" }}>
        {({ w: width, h, narrow }) => {
          const reach = Math.min(width, h) / 2 - 20;
          const size = narrow ? 24 : 30;
          const at = (i: number) => {
            const { shape, light } = place(i);
            const [x, y] = represent(w, PICTURES[i]!);
            const ring = ignore === "light" ? (light + 1.6) / 5.6 : (shape * 2 + (light % 2) + 3) / 10;
            return { x: width / 2 + x! * reach * ring, y: h / 2 - y! * reach * ring };
          };
          const me = at(anchor);
          return (
            <>
              <circle cx={width / 2} cy={h / 2} r={reach + 18} fill="none" className="viz-grid" />
              {others.map((o, k) => {
                const { x, y } = at(o);
                return <line key={o} x1={me.x} y1={me.y} x2={x} y2={y} style={{ stroke: toneColor(2) }} strokeWidth={1.5 + 6 * share[k + 1]!} strokeDasharray="6 5" />;
              })}
              <line x1={me.x} y1={me.y} x2={at(partner).x} y2={at(partner).y} style={{ stroke: toneColor(3) }} strokeWidth={4} />
              {PICTURES.map((p, i) => {
                const { x, y } = at(i);
                return (
                  <g
                    key={i}
                    transform={`translate(${x} ${y})`}
                    className="ssl-picture"
                    role="button"
                    tabIndex={0}
                    aria-pressed={i === anchor}
                    aria-label={t({ en: `Picture ${i + 1}, a ${SHAPE_NAME[p.shape].en}`, ja: `画像${i + 1}（${SHAPE_NAME[p.shape].ja}）` })}
                    onClick={() => setAnchor(i)}
                    onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), setAnchor(i))}
                  >
                    <Pixels picture={p} size={size} />
                    {i === anchor && <rect x={-size / 2 - 3} y={-size / 2 - 3} width={size + 6} height={size + 6} fill="none" style={{ stroke: "var(--text)" }} strokeWidth={2.5} />}
                  </g>
                );
              })}
            </>
          );
        }}
      </Canvas>
      <Legend
        items={[
          { tone: 3, name: { en: "Pulled together", ja: "近づける" } },
          { tone: 2, dashed: true, name: { en: "Pushed apart, thicker when it is too close", ja: "遠ざける（近すぎるほど太い線）" } },
        ]}
      />
      <div className="controls">
        <button type="button" className="btn primary" disabled={run.running} onClick={() => run.start(trainContrast(ignore))}>
          <T en="Train" ja="学習する" />
        </button>
        <button type="button" className="btn" disabled={!run.frame} onClick={run.clear}>
          <T en="Back to random weights" ja="ランダムな重みに戻す" />
        </button>
      </div>
      <Stats
        items={[
          { name: { en: "Loss", ja: "損失" }, value: run.frame ? run.frame.loss.toFixed(2) : "–" },
          { name: { en: "Closest picture has the same shape", ja: "いちばん近い画像と、形が同じ" }, value: `${near.shape} / 20` },
          { name: { en: "Closest picture has a similar background", ja: "いちばん近い画像と、背景が近い" }, value: `${near.light} / 20` },
        ]}
      />
      <Readout>
        {!done ? (
          run.running ? (
            <T en={`Training step ${run.frame!.step}. Pairs move together, and everything else moves apart.`} ja={`学習の${run.frame!.step}ステップ目です。ペアどうしが近づき、それ以外は離れていきます。`} />
          ) : (
            <T
              en="The weights are random, so shapes and backgrounds both affect the direction, and the pictures are only partly sorted by either. Click a picture to see what will pull and push it."
              ja="重みがランダムなので、形と背景の両方が向きに影響し、どちらで見ても、画像は一部しかまとまっていません。画像をクリックすると、何に近づき、何から離れるかが見えます。"
            />
          )
        ) : ignore === "light" ? (
          <T
            en="Four directions, one per shape. The model learned to ignore the background, because the two pictures in every pair had different ones. The pairs said which pictures belong together, but no picture had a name on it."
            ja="形ごとに1つずつ、4つの向きに分かれました。どのペアも背景が違っていたので、モデルは背景を無視することを学んだのです。ペアが教えたのは「どれとどれが同じか」だけで、形の名前はどこにも書かれていません。"
          />
        ) : (
          <T
            en="Now the model sorts by background and ignores the shape. The pictures are the same as before. Only the choice of pairs changed, and that choice decided what the model keeps."
            ja="今度は、画像が背景ごとにまとまり、形は無視されています。画像は前と同じです。変えたのはペアの作り方だけですが、それによって、モデルが何を保持するかが決まりました。"
          />
        )}
      </Readout>
    </div>
  );
}
