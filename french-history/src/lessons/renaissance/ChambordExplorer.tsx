import { useState, type ReactNode } from "react";
import { AnimatePresence, motion, useAnimationFrame, useMotionValue, useReducedMotion, useTransform, type MotionValue } from "motion/react";
import { T, useT, type Bi } from "../../i18n";
import { climbers, HELIX, onFlight, PARTS, type Flight, type Origin, type PartId, type Point3 } from "./chambord";

const TEXT: Record<PartId, { name: Bi; body: Bi<ReactNode> }> = {
  towers: {
    name: { en: "Round towers and a moat", ja: "丸い塔と堀" },
    body: {
      en: "Round towers at the corners and a moat around the walls are what a medieval French castle looked like. At Chambord they are for show. The château was a hunting lodge, never a fortress, and Francis I spent only about seven weeks there in all.",
      ja: "角に立つ丸い塔と、壁を囲む堀は、中世フランスの城の姿です。でもシャンボールでは見せるための飾りでした。この城館は要塞ではなく狩りのための館で、フランソワ1世が実際に過ごしたのは合計で7週間ほどでした。",
    },
  },
  plan: {
    name: { en: "A plan that is the same on every side", ja: "どの方向から見ても同じ設計" },
    body: {
      en: "Inside the central keep, each floor has four great halls that form a cross. The staircase stands where they meet, and a set of rooms fills each corner. Italian architects of the time admired buildings planned around a center like this.",
      ja: "中央の天守の中では、どの階にも4つの大広間が十字の形に並んでいます。十字が交わる中心に階段があり、四隅にはそれぞれ部屋がまとまっています。当時のイタリアの建築家は、このように中心から左右対称に設計した建物を理想としていました。",
    },
  },
  staircase: {
    name: { en: "The double staircase", ja: "二重らせん階段" },
    body: {
      en: "Two staircases wind around the same core, one above the other. A person going up and a person coming down can see each other through the openings, but they never meet. Some historians think Leonardo da Vinci had the idea, because he sketched double spiral staircases. No document proves he designed this one, and he died in May 1519, months before building began.",
      ja: "2つのらせん階段が、同じ柱のまわりを上下に重なって回っています。上る人と下りる人は、すき間から互いの姿が見えますが、決して出会いません。レオナルド・ダ・ヴィンチは二重らせん階段のスケッチを残しているので、この発想は彼のものだと考える歴史家もいます。ただし彼が設計したと示す記録はなく、彼は工事が始まる数か月前の1519年5月に亡くなっています。",
    },
  },
  roof: {
    name: { en: "A roof like a small town", ja: "小さな町のような屋根" },
    body: {
      en: "The roof is a crowd of 11 kinds of towers and 3 kinds of chimneys, with no symmetry. The steep roofs and spires are French. The columns and patterned panels on them follow Italian models. The lantern tower in the middle lets daylight down into the staircase.",
      ja: "屋根の上には、11種類の塔と3種類の煙突が、左右対称にならずにひしめいています。急な屋根やとがった塔はフランス流です。そこについている柱や模様の飾りは、イタリアの手本にならったものです。中央の明かり塔は、日の光を階段まで届けます。",
    },
  },
  salamander: {
    name: { en: "Francis I's salamander", ja: "フランソワ1世のサラマンダー" },
    body: {
      en: (
        <>
          Francis I's emblem was a salamander in flames, carved again and again on Chambord's walls and ceilings. People then believed salamanders could live in fire. His motto was <i>Nutrisco et extinguo</i>, Latin for "I feed on it and I put it out."
        </>
      ),
      ja: (
        <>
          フランソワ1世の紋章は炎の中のサラマンダーで、シャンボールの壁や天井に何度もくり返し彫られています。当時、サラマンダーは火の中でも生きられると信じられていました。彼の標語はラテン語の<i>Nutrisco et extinguo</i>で、「私は火を食べ、火を消す」という意味です。
        </>
      ),
    },
  },
};

const ORIGIN: Record<Origin, Bi> = {
  italian: { en: "Italian idea", ja: "イタリアの発想" },
  french: { en: "French tradition", ja: "フランスの伝統" },
  both: { en: "French and Italian mixed", ja: "フランスとイタリアのまざりあい" },
};

const ORIGIN_OF = new Map(PARTS.map((p) => [p.id, p.origin]));

const WINDOW_ROWS = [178, 222, 262] as const;

function Windows({ from, to, rows = WINDOW_ROWS }: { from: number; to: number; rows?: readonly number[] }) {
  const xs = Array.from({ length: Math.floor((to - from) / 24) }, (_, i) => from + 8 + i * 24);
  return (
    <g className="rn-windows">
      {rows.map((y) => xs.map((x) => <rect key={`${x}-${y}`} x={x} y={y} width={10} height={20} rx={1} />))}
    </g>
  );
}

/** A round tower seen from the front: a shaded column under a cone. */
function Tower({ x, top, w = 50, roof = 46 }: { x: number; top: number; w?: number; roof?: number }) {
  return (
    <g>
      <rect x={x} y={top} width={w} height={300 - top} />
      <rect x={x} y={top} width={w} height={300 - top} fill="url(#rn-round)" stroke="none" />
      <path d={`M${x - 4} ${top} L${x + w / 2} ${top - roof} L${x + w + 4} ${top} Z`} className="rn-roof" />
    </g>
  );
}

function Part({ id, on, tint, pick, children }: { id: PartId; on: boolean; tint: boolean; pick: (id: PartId) => void; children: ReactNode }) {
  const t = useT();
  return (
    <g
      role="button"
      tabIndex={0}
      aria-pressed={on}
      aria-label={t(TEXT[id].name)}
      className={`rn-part${on ? " on" : ""}${tint ? ` rn-tint-${ORIGIN_OF.get(id)}` : ""}`}
      onClick={() => pick(id)}
      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), pick(id))}
    >
      {children}
    </g>
  );
}

function Facade({ selected, tint, pick }: { selected: PartId; tint: boolean; pick: (id: PartId) => void }) {
  const t = useT();
  const part = (id: PartId, children: ReactNode) => (
    <Part id={id} on={selected === id} tint={tint} pick={pick}>
      {children}
    </Part>
  );
  return (
    <svg viewBox="0 0 640 340" className="rn-facade" role="group" aria-label={t({ en: "Chambord, simplified front view", ja: "シャンボール城を正面から見た簡単な図" })}>
      <defs>
        <linearGradient id="rn-round" x1="0" x2="1">
          <stop offset="0" stopColor="#000" stopOpacity={0.28} />
          <stop offset="0.35" stopColor="#fff" stopOpacity={0.12} />
          <stop offset="1" stopColor="#000" stopOpacity={0.38} />
        </linearGradient>
      </defs>
      <rect x={0} y={300} width={640} height={40} className="rn-water" />
      {part(
        "towers",
        <>
          <rect x={60} y={214} width={150} height={86} />
          <rect x={430} y={214} width={150} height={86} />
          <Windows from={62} to={210} rows={[226, 262]} />
          <Windows from={432} to={580} rows={[226, 262]} />
          <Tower x={20} top={196} />
          <Tower x={570} top={196} />
          <Tower x={186} top={150} w={64} roof={40} />
          <Tower x={390} top={150} w={64} roof={40} />
          <rect x={0} y={300} width={640} height={8} className="rn-moat-edge" />
        </>,
      )}
      {part(
        "plan",
        <>
          <rect x={250} y={160} width={140} height={140} />
          <Windows from={250} to={300} />
          <Windows from={342} to={392} />
          <path d="M306 300 V272 a14 14 0 0 1 28 0 V300 Z" className="rn-door" />
        </>,
      )}
      {part(
        "roof",
        <>
          <path d="M246 160 L262 124 H378 L394 160 Z" className="rn-roof" />
          {[262, 284, 352, 372].map((x, i) => (
            <g key={x}>
              <rect x={x} y={92 + (i % 2) * 10} width={10} height={36} />
              <rect x={x - 2} y={88 + (i % 2) * 10} width={14} height={5} />
            </g>
          ))}
          {[296, 340].map((x) => (
            <path key={x} d={`M${x - 6} 124 V104 L${x} 84 L${x + 6} 104 V124 Z`} className="rn-roof" />
          ))}
          <rect x={308} y={50} width={24} height={74} />
          <path d="M304 50 Q320 28 336 50 Z" className="rn-roof" />
          <path d="M320 14 V30 M314 20 Q320 24 326 20" className="rn-finial" />
        </>,
      )}
      {part(
        "staircase",
        <>
          <rect x={300} y={168} width={40} height={96} rx={3} className="rn-cutaway" />
          <path d="M304 256 C336 248 336 236 304 228 C336 220 336 208 304 200 C336 192 336 180 304 172" className="rn-flight a" />
          <path d="M336 256 C304 248 304 236 336 228 C304 220 304 208 336 200 C304 192 304 180 336 172" className="rn-flight b" />
        </>,
      )}
      {part(
        "salamander",
        <>
          <circle cx={372} cy={206} r={13} className="rn-medal" />
          <path d="M364 210 C366 200 376 214 380 202 M368 214 l-3 4 M376 210 l2 5" className="rn-salamander" />
        </>,
      )}
    </svg>
  );
}

const PLAN = { size: 150, tower: 20, hall: 34 } as const;

function FloorPlan() {
  const t = useT();
  const { size, tower, hall } = PLAN;
  const mid = size / 2;
  return (
    <svg viewBox={`-24 -24 ${size + 48} ${size + 48}`} className="rn-inset" role="img" aria-label={t({ en: "Floor plan of the keep: four halls in a cross around the central staircase", ja: "天守の平面図。中央の階段のまわりに4つの広間が十字に並ぶ" })}>
      <rect x={0} y={0} width={size} height={size} className="rn-plan-wall" />
      {[0, size].flatMap((x) => [0, size].map((y) => <circle key={`${x}-${y}`} cx={x} cy={y} r={tower} className="rn-plan-wall" />))}
      <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2, duration: 0.6 }}>
        <rect x={mid - hall / 2} y={0} width={hall} height={size} className="rn-plan-hall" />
        <rect x={0} y={mid - hall / 2} width={size} height={hall} className="rn-plan-hall" />
      </motion.g>
      <motion.circle cx={mid} cy={mid} r={13} className="rn-plan-stair" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.6, type: "spring" }} />
    </svg>
  );
}

const SPIRAL = { width: 200, height: 280, rx: 54, tilt: 12, base: 262 } as const;
const zScale = (SPIRAL.base - 22) / HELIX.height;

const toScreen = (p: Point3) => ({ x: SPIRAL.width / 2 + p.x * SPIRAL.rx, y: SPIRAL.base - p.z * zScale + p.y * SPIRAL.tilt });

/** Each flight split into runs in front of the core (y > 0) and behind it, so the core can sit between them. */
function flightRuns(flight: Flight) {
  const steps = 240;
  const runs: { front: boolean; d: string }[] = [];
  for (let i = 0; i <= steps; i++) {
    const p = onFlight(flight, (i / steps) * HELIX.height);
    const s = toScreen(p);
    const front = p.y > 0;
    const last = runs.at(-1);
    if (!last || last.front !== front) runs.push({ front, d: `M${s.x.toFixed(1)} ${s.y.toFixed(1)}` });
    else last.d += ` L${s.x.toFixed(1)} ${s.y.toFixed(1)}`;
  }
  return runs;
}

const RUNS = { a: flightRuns("a"), b: flightRuns("b") };
const LOOP_SECONDS = 7;

function Walker({ t, who }: { t: MotionValue<number>; who: "up" | "down" }) {
  const cx = useTransform(t, (v) => toScreen(climbers(v)[who]).x);
  const cy = useTransform(t, (v) => toScreen(climbers(v)[who]).y - 7);
  const opacity = useTransform(t, (v) => (climbers(v)[who].y > 0 ? 1 : 0.35));
  return <motion.circle cx={cx} cy={cy} r={6.5} style={{ opacity }} className={`rn-walker ${who}`} />;
}

function DoubleHelix() {
  const t = useT();
  const reduce = useReducedMotion();
  const progress = useMotionValue(0.3);
  useAnimationFrame((time) => {
    if (reduce) return;
    const phase = (time / 1000 / LOOP_SECONDS) % 2;
    progress.set(phase < 1 ? phase : 2 - phase);
  });
  return (
    <div className="rn-helix">
      <svg viewBox={`0 0 ${SPIRAL.width} ${SPIRAL.height}`} className="rn-inset" role="img" aria-label={t({ en: "Two people on the double staircase. One goes up flight A while the other comes down flight B.", ja: "二重らせん階段の2人。1人がAの階段を上り、もう1人がBの階段を下りる。" })}>
        {(["a", "b"] as const).map((f) => RUNS[f].filter((r) => !r.front).map((r, i) => <path key={`${f}${i}`} d={r.d} className={`rn-flight ${f} back`} />))}
        <rect x={SPIRAL.width / 2 - 9} y={10} width={18} height={SPIRAL.base} rx={4} className="rn-core" />
        {(["a", "b"] as const).map((f) => RUNS[f].filter((r) => r.front).map((r, i) => <path key={`${f}${i}`} d={r.d} className={`rn-flight ${f}`} />))}
        <Walker t={progress} who="up" />
        <Walker t={progress} who="down" />
      </svg>
      <ul className="rn-helix-key">
        <li>
          <span className="rn-dot up" /> <T en="Going up flight A" ja="Aの階段を上る人" />
        </li>
        <li>
          <span className="rn-dot down" /> <T en="Coming down flight B" ja="Bの階段を下りる人" />
        </li>
      </ul>
    </div>
  );
}

export function ChambordExplorer() {
  const t = useT();
  const [selected, setSelected] = useState<PartId>("staircase");
  const [tint, setTint] = useState(false);
  const origin = ORIGIN_OF.get(selected)!;
  return (
    <div className="rn-chambord">
      <Facade selected={selected} tint={tint} pick={setSelected} />
      <div className="rn-chips" role="group" aria-label={t({ en: "Parts of Chambord", ja: "シャンボール城の部分" })}>
        {PARTS.map((p) => (
          <button
            key={p.id}
            type="button"
            className={`rn-chip${p.id === selected ? " on" : ""}${tint ? ` rn-tint-${p.origin}` : ""}`}
            aria-pressed={p.id === selected}
            onClick={() => setSelected(p.id)}
          >
            {t(TEXT[p.id].name)}
          </button>
        ))}
        <label className="rn-toggle">
          <input type="checkbox" checked={tint} onChange={(e) => setTint(e.target.checked)} />
          <T en="Color by origin" ja="由来で色分け" />
        </label>
      </div>
      {tint && (
        <ul className="rn-legend">
          {(["italian", "french", "both"] as const).map((o) => (
            <li key={o}>
              <span className={`rn-swatch rn-tint-${o}`} /> {t(ORIGIN[o])}
            </li>
          ))}
        </ul>
      )}
      <AnimatePresence mode="wait">
        <motion.div
          key={selected}
          className="rn-info"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.25 }}
        >
          <div className="rn-info-text">
            <h3>{t(TEXT[selected].name)}</h3>
            <span className={`rn-tag rn-tint-${origin}`}>{t(ORIGIN[origin])}</span>
            <p>{t(TEXT[selected].body)}</p>
          </div>
          {selected === "staircase" && <DoubleHelix />}
          {selected === "plan" && <FloorPlan />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
