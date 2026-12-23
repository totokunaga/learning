import { useEffect, useState } from "react";
import { motion, useAnimationFrame, useMotionValue, useReducedMotion } from "motion/react";
import { T, useT, type Bi } from "../../../i18n";

type Level = { readonly y: number; readonly h: number; readonly w: number; readonly pitch: number; readonly start: number };
type Text = { readonly name: Bi; readonly material: Bi; readonly why: Bi };
type Shape =
  | { readonly kind: "transistors" }
  | { readonly kind: "contacts" }
  | { readonly kind: "insulation" }
  | { readonly kind: "wires"; readonly levels: readonly Level[] };
type Layer = Text & Shape;

const LAYERS: readonly Layer[] = [
  {
    kind: "transistors",
    name: { en: "Transistors", ja: "トランジスタ" },
    material: {
      en: "Doped silicon. Each gate sits on a thin insulating layer.",
      ja: "ドーピングしたシリコンです。それぞれのゲートは、薄い絶縁膜の上にのっています。",
    },
    why: {
      en: "These are the switches. Every logic gate, adder, and register later in this course is built from them. Lesson 2 shows how one switches.",
      ja: "これがスイッチです。このコースのあとで出てくる論理ゲート、加算器、レジスタは、すべてこれで作られています。スイッチの切りかわり方はレッスン2で学びます。",
    },
  },
  {
    kind: "contacts",
    name: { en: "Contacts", ja: "コンタクト" },
    material: { en: "Tungsten", ja: "タングステン" },
    why: {
      en: "These short vertical plugs connect each transistor to the first layer of wires. Tungsten fills narrow holes without leaving gaps, and it keeps copper away from the silicon. Copper atoms that reach the silicon would ruin the transistors.",
      ja: "トランジスタと1層目の配線をつなぐ、短い縦の柱です。タングステンは、細い穴をすき間なく埋められます。また、銅をシリコンから遠ざけておけます。銅の原子がシリコンに入りこむと、トランジスタがだめになってしまうからです。",
    },
  },
  {
    kind: "wires",
    name: { en: "Thin bottom wires", ja: "下の層の細い配線" },
    material: {
      en: "Copper, wrapped in a thin barrier that keeps copper atoms from leaving the wire",
      ja: "銅です。銅の原子が配線の外へ出ていかないように、薄いバリア膜で包まれています。",
    },
    why: {
      en: "These connect neighboring transistors into logic gates. They are the narrowest wires on the chip. On the newest chips they are less than 20 nanometers wide.",
      ja: "隣り合うトランジスタをつないで、論理ゲートを作ります。チップの中でいちばん細い配線で、最新のチップでは幅が20ナノメートルもありません。",
    },
    levels: [
      { y: 282, h: 14, w: 20, pitch: 38, start: 40 },
      { y: 254, h: 14, w: 20, pitch: 38, start: 40 },
      { y: 226, h: 14, w: 20, pitch: 38, start: 40 },
    ],
  },
  {
    kind: "wires",
    name: { en: "Middle wires", ja: "中間の層の配線" },
    material: { en: "Copper", ja: "銅" },
    why: {
      en: "These wider wires connect circuits in one region of the chip, such as an adder to a register. Small copper posts called vias link each layer to the next.",
      ja: "チップの同じ区域にある回路どうし、たとえば加算器とレジスタをつなぐ、もう少し太い配線です。ビアと呼ばれる小さな銅の柱が、上下の層をつないでいます。",
    },
    levels: [
      { y: 178, h: 26, w: 30, pitch: 76, start: 78 },
      { y: 136, h: 26, w: 30, pitch: 76, start: 78 },
    ],
  },
  {
    kind: "wires",
    name: { en: "Thick top wires", ja: "上の層の太い配線" },
    material: {
      en: "Copper, much wider and thicker than the bottom wires",
      ja: "銅です。下の層の配線よりずっと太く、厚くなっています。",
    },
    why: {
      en: "These long wires carry power, the clock signal, and data across the whole chip. A thicker wire has less resistance, so a signal can travel far without slowing down much.",
      ja: "電力、クロック信号、データを、チップ全体に運ぶ長い配線です。太い配線ほど抵抗が小さいので、信号は遠くまで、あまり遅くならずに届きます。",
    },
    levels: [
      { y: 76, h: 40, w: 56, pitch: 152, start: 78 },
      { y: 22, h: 42, w: 100, pitch: 190, start: 116 },
    ],
  },
  {
    kind: "insulation",
    name: { en: "Insulation", ja: "絶縁膜" },
    material: {
      en: "Silicon dioxide (SiO₂) and newer low-k materials",
      ja: "二酸化ケイ素（SiO₂）と、新しいlow-k材料",
    },
    why: {
      en: "It fills every gap around the wires and between the transistors, so each signal stays on its own wire. It also holds the wires in place. Low-k materials let a wire disturb its neighbor less, so signals switch faster.",
      ja: "配線のまわりやトランジスタの間のすき間を、すべて埋めています。そのおかげで、信号はそれぞれ自分の配線だけを通ります。配線を支えて動かないようにする役目もあります。low-k材料を使うと、配線が隣の配線に与える影響が小さくなり、信号が速く切りかわります。",
    },
  },
];

type Metal = "copper" | "aluminum";
const METALS: Record<Metal, { name: Bi; resistivity: number; color: string }> = {
  copper: { name: { en: "Copper", ja: "銅" }, resistivity: 1.7, color: "#d08b4f" },
  aluminum: { name: { en: "Aluminum", ja: "アルミニウム" }, resistivity: 2.7, color: "#c3c9d2" },
};
const COPPER_CROSS_SECONDS = 1.4;
const PAUSE_SECONDS = 0.9;
const crossSeconds = (metal: Metal) => (COPPER_CROSS_SECONDS * METALS[metal].resistivity) / METALS.copper.resistivity;

const LEFT = 16;
const RIGHT = 624;
const SILICON_TOP = 334;
const INSULATION_COLOR = "var(--accent-2)";
const TUNGSTEN = "#9ca3af";
const SILICON = "#8b9dc3";

const wireXs = (lv: Level) =>
  Array.from({ length: Math.floor((RIGHT - lv.start) / lv.pitch) + 1 }, (_, k) => lv.start + k * lv.pitch).filter(
    (x) => x + lv.w / 2 <= RIGHT - 4,
  );

const ALL_LEVELS = LAYERS.flatMap((layer) => (layer.kind === "wires" ? layer.levels : []));

type Via = { x: number; y: number; w: number; h: number };
function viasBelow(upper: Level, j: number): readonly Via[] {
  const lower = ALL_LEVELS[j - 1];
  if (!lower) return [];
  return wireXs(upper).flatMap((xu, k) => {
    if ((k + j) % 3 !== 0) return [];
    return wireXs(lower).flatMap((xl) => {
      const from = Math.max(xu - upper.w / 2, xl - lower.w / 2);
      const to = Math.min(xu + upper.w / 2, xl + lower.w / 2);
      if (to - from < 12) return [];
      const w = Math.min(upper.w, lower.w) * 0.45;
      return [{ x: (from + to) / 2 - w / 2, y: upper.y + upper.h, w, h: lower.y - upper.y - upper.h }];
    });
  });
}
const VIAS = new Map(ALL_LEVELS.map((lv, j) => [lv, viasBelow(lv, j)]));

const CONTACT_XS = wireXs(ALL_LEVELS[0]!);
const TRANSISTORS = Array.from({ length: CONTACT_XS.length / 2 }, (_, i) => ({ source: CONTACT_XS[2 * i]!, drain: CONTACT_XS[2 * i + 1]! }));
const TRENCHES = TRANSISTORS.slice(1).map((tr, i) => (TRANSISTORS[i]!.drain + tr.source) / 2);

const SHORT = { a: 268, b: 306 } as const;
const SHORT_SHIFT = (SHORT.b - SHORT.a - ALL_LEVELS[0]!.w) / 2;

function Transistors() {
  return (
    <g>
      <rect x={LEFT} y={SILICON_TOP} width={RIGHT - LEFT} height={58} fill={SILICON} />
      {TRANSISTORS.map(({ source, drain }) => {
        const gate = (source + drain) / 2;
        return (
          <g key={source}>
            <rect x={source - 13} y={SILICON_TOP} width={26} height={14} rx={4} fill="var(--electron)" opacity={0.85} />
            <rect x={drain - 13} y={SILICON_TOP} width={26} height={14} rx={4} fill="var(--electron)" opacity={0.85} />
            <rect x={gate - 9} y={SILICON_TOP - 3} width={18} height={3} fill={INSULATION_COLOR} />
            <rect x={gate - 8} y={SILICON_TOP - 16} width={16} height={13} rx={2} fill="#e2e8f0" />
          </g>
        );
      })}
    </g>
  );
}

function Contacts() {
  const top = ALL_LEVELS[0]!.y + ALL_LEVELS[0]!.h;
  return (
    <g fill={TUNGSTEN}>
      {CONTACT_XS.map((x) => (
        <rect key={x} x={x - 4} y={top} width={8} height={SILICON_TOP - top} />
      ))}
    </g>
  );
}

function Wires({ levels, color, shorted }: { levels: readonly Level[]; color: string; shorted: boolean }) {
  return (
    <g fill={color} style={{ transition: "fill .4s" }}>
      {levels.map((lv) => (
        <g key={lv.y}>
          {VIAS.get(lv)!.map((v) => (
            <rect key={v.x} x={v.x} y={v.y} width={v.w} height={v.h} />
          ))}
          {wireXs(lv).map((x) => {
            const role = lv === ALL_LEVELS[0] ? (x === SHORT.a ? "a" : x === SHORT.b ? "b" : null) : null;
            const shift = shorted && role ? (role === "a" ? SHORT_SHIFT : -SHORT_SHIFT) : 0;
            const outline = role === "a" ? "var(--accent)" : role === "b" ? (shorted ? "var(--bad)" : "var(--text)") : "none";
            return (
              <g key={x} stroke={outline} strokeWidth={2.5}>
                <motion.rect
                  y={lv.y}
                  width={lv.w}
                  height={lv.h}
                  rx={2}
                  initial={false}
                  animate={{ x: x - lv.w / 2 + shift }}
                  transition={{ type: "spring", stiffness: 140, damping: 16 }}
                />
              </g>
            );
          })}
        </g>
      ))}
    </g>
  );
}

const STRIP = { x0: 64, x1: 584, a: 44, b: 78, h: 14, pulse: 56 } as const;
const MEET_X = (STRIP.x0 + STRIP.x1) / 2;
const GAP = STRIP.b - STRIP.a - STRIP.h;
function wireBPath(lift: number) {
  const [l, r, m] = [MEET_X - 44, MEET_X + 44, MEET_X];
  const top = STRIP.b;
  const bottom = STRIP.b + STRIP.h;
  return [
    `M${STRIP.x0} ${top} H${l} C${m - 22} ${top} ${m - 22} ${top - lift} ${m} ${top - lift} C${m + 22} ${top - lift} ${m + 22} ${top} ${r} ${top}`,
    `H${STRIP.x1} V${bottom} H${r} C${m + 22} ${bottom} ${m + 22} ${bottom - lift} ${m} ${bottom - lift} C${m - 22} ${bottom - lift} ${m - 22} ${bottom} ${l} ${bottom}`,
    `H${STRIP.x0} Z`,
  ].join(" ");
}
const B_STRAIGHT = wireBPath(0);
const B_SHORTED = wireBPath(GAP);

function SignalStrip({ metal, shorted }: { metal: Metal; shorted: boolean }) {
  const t = useT();
  const reduce = useReducedMotion();
  const cross = crossSeconds(metal);
  const elapsed = useMotionValue(reduce ? cross : 0);
  const pulseX = useMotionValue(STRIP.x1 - STRIP.pulse);
  const copperX = useMotionValue(STRIP.x1 - STRIP.pulse);
  const leakWidth = useMotionValue(0);
  const arrived = useMotionValue(0);
  const along = (seconds: number, total: number) => STRIP.x0 + Math.min(seconds / total, 1) * (STRIP.x1 - STRIP.x0 - STRIP.pulse);

  const show = (seconds: number) => {
    const x = along(seconds, cross);
    pulseX.set(x);
    copperX.set(along(seconds, crossSeconds("copper")));
    leakWidth.set(shorted ? Math.max(0, x + STRIP.pulse - MEET_X) : 0);
    arrived.set(seconds >= cross ? 1 : 0.15);
  };

  useEffect(() => {
    elapsed.set(reduce ? cross : 0);
    show(elapsed.get());
  }, [reduce, cross, shorted]);

  useAnimationFrame((_, delta) => {
    if (reduce) return;
    let s = elapsed.get() + Math.min(delta, 50) / 1000;
    if (s > cross + PAUSE_SECONDS) s = 0;
    elapsed.set(s);
    show(s);
  });

  const color = METALS[metal].color;
  return (
    <svg viewBox="0 0 640 112" width="100%" role="img" aria-label={t({ en: "Wires A and B seen from above, with a signal pulse on wire A", ja: "上から見た配線AとB。配線Aを信号のパルスが進む" })}>
      <defs>
        <filter id="si-pulse-glow" x="-50%" y="-200%" width="200%" height="500%">
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <text x={STRIP.x0} y={24} fontSize={17} fill="var(--muted)">
        <T en="Wires A and B, seen from above" ja="上から見た配線AとB" />
      </text>
      <text x={40} y={STRIP.a + 12} textAnchor="middle" fontSize={18} fontWeight={800} fill="var(--text)">
        A
      </text>
      <text x={40} y={STRIP.b + 12} textAnchor="middle" fontSize={18} fontWeight={800} fill="var(--text)">
        B
      </text>
      <g fill={color} style={{ transition: "fill .4s" }}>
        <rect x={STRIP.x0} y={STRIP.a} width={STRIP.x1 - STRIP.x0} height={STRIP.h} rx={3} />
        <motion.path initial={false} animate={{ d: shorted ? B_SHORTED : B_STRAIGHT }} transition={{ type: "spring", stiffness: 120, damping: 14 }} />
      </g>
      <g fill="var(--bad)" opacity={shorted ? 0.85 : 0}>
        <motion.rect x={MEET_X} y={STRIP.b} height={STRIP.h} width={leakWidth} rx={3} filter="url(#si-pulse-glow)" />
      </g>
      {metal !== "copper" && (
        <g fill="none" stroke={METALS.copper.color} strokeWidth={2.5} strokeDasharray="5 4">
          <motion.rect x={copperX} y={STRIP.a - 4} width={STRIP.pulse} height={STRIP.h + 8} rx={6} />
        </g>
      )}
      <g fill="var(--accent)">
        <motion.rect x={pulseX} y={STRIP.a} width={STRIP.pulse} height={STRIP.h} rx={4} filter="url(#si-pulse-glow)" />
      </g>
      {shorted && (
        <g fill="var(--warn)">
          <circle cx={MEET_X} cy={STRIP.a + STRIP.h + GAP / 2} r={5} filter="url(#si-pulse-glow)" />
        </g>
      )}
      <g fill="var(--accent)">
        <motion.circle cx={606} cy={STRIP.a + STRIP.h / 2} r={9} style={{ opacity: arrived }} />
      </g>
      <g fill="var(--bad)" opacity={shorted ? 1 : 0}>
        <motion.circle cx={606} cy={STRIP.b + STRIP.h / 2} r={9} style={{ opacity: arrived }} />
      </g>
      <circle cx={606} cy={STRIP.a + STRIP.h / 2} r={9} fill="none" stroke="var(--line)" strokeWidth={2} />
      <circle cx={606} cy={STRIP.b + STRIP.h / 2} r={9} fill="none" stroke="var(--line)" strokeWidth={2} />
    </svg>
  );
}

const INSULATION = LAYERS.findIndex((layer) => layer.kind === "insulation");

export function ChipLayers() {
  const t = useT();
  const [selected, setSelected] = useState(0);
  const [insulated, setInsulated] = useState(true);
  const [metal, setMetal] = useState<Metal>("copper");
  const layer = LAYERS[selected]!;
  const color = METALS[metal].color;

  const pick = (i: number) => ({
    onClick: () => setSelected(i),
    opacity: i === selected ? 1 : 0.45,
    style: { cursor: "pointer", transition: "opacity .25s" },
  });

  return (
    <>
      <div className="si-pills" role="group" aria-label={t({ en: "Chip layers", ja: "チップの層" })}>
        {LAYERS.map((l, i) => (
          <button key={l.name.en} type="button" className={i === selected ? "si-pill active" : "si-pill"} onClick={() => setSelected(i)} aria-pressed={i === selected}>
            <span className="si-pill-num">{i + 1}</span> {t(l.name)}
          </button>
        ))}
      </div>
      <svg viewBox="0 0 640 400" width="100%" role="img" aria-label={t({ en: `Cross-section of a chip, ${layer.name.en} selected`, ja: `チップの断面図。「${layer.name.ja}」を選択中` })}>
        <g {...pick(INSULATION)}>
          <motion.rect x={LEFT} y={14} width={RIGHT - LEFT} height={SILICON_TOP - 14} rx={6} fill={INSULATION_COLOR} initial={false} animate={{ opacity: insulated ? 0.28 : 0 }} />
        </g>
        {LAYERS.map((l, i) => {
          if (l.kind === "insulation") return null;
          return (
            <g key={l.name.en} {...pick(i)}>
              {l.kind === "transistors" ? <Transistors /> : l.kind === "contacts" ? <Contacts /> : <Wires levels={l.levels} color={color} shorted={!insulated} />}
            </g>
          );
        })}
        <g {...pick(INSULATION)}>
          <g fill={INSULATION_COLOR} opacity={insulated ? 1 : 0} style={{ transition: "opacity .4s" }}>
            {TRENCHES.map((x) => (
              <rect key={x} x={x - 6} y={SILICON_TOP} width={12} height={24} />
            ))}
          </g>
        </g>
        {!insulated && (
          <g fill="var(--warn)">
            <circle cx={(SHORT.a + SHORT.b) / 2} cy={ALL_LEVELS[0]!.y + ALL_LEVELS[0]!.h / 2} r={7} opacity={0.9} />
          </g>
        )}
        <text x={RIGHT - 8} y={388} textAnchor="end" fontSize={15} fill="#0b1020" opacity={0.75}>
          <T en="not to scale" ja="実際の比率とは違います" />
        </text>
      </svg>
      <SignalStrip metal={metal} shorted={!insulated} />
      <div className="controls">
        <button type="button" className={insulated ? "btn" : "btn primary"} onClick={() => setInsulated((v) => !v)} aria-pressed={!insulated}>
          {insulated ? <T en="Remove the insulation" ja="絶縁膜を取り除く" /> : <T en="Put the insulation back" ja="絶縁膜を元に戻す" />}
        </button>
        <button type="button" className={metal === "aluminum" ? "btn primary" : "btn"} onClick={() => setMetal((m) => (m === "copper" ? "aluminum" : "copper"))} aria-pressed={metal === "aluminum"}>
          {metal === "copper" ? <T en="Use aluminum instead of copper" ja="銅の代わりにアルミニウムを使う" /> : <T en="Back to copper" ja="銅に戻す" />}
        </button>
      </div>
      <ul className="si-effects">
        <li className={insulated ? "pro" : "con"}>
          <span aria-hidden>{insulated ? "✓" : "✗"}</span>{" "}
          {insulated ? (
            <T en="Insulation keeps the wires apart. The signal stays on wire A, and wire B gets no signal." ja="絶縁膜が配線どうしを離しています。信号は配線Aだけを進み、配線Bには届きません。" />
          ) : (
            <T
              en="Short circuit. Without insulation, nothing holds the wires apart. Wires A and B touch, so the signal meant for A leaks into B."
              ja="ショート（短絡）です。絶縁膜がないと、配線を離しておくものがありません。配線AとBが触れてしまい、Aに送ったはずの信号がBにも漏れます。"
            />
          )}
        </li>
        <li className={metal === "copper" ? "pro" : "con"}>
          <span aria-hidden>{metal === "copper" ? "✓" : "✗"}</span>{" "}
          {metal === "copper" ? (
            <T
              en="Copper wires. Resistivity measures how strongly a material resists current. Copper's is 1.7 µΩ·cm, so the pulse crosses quickly."
              ja="銅の配線です。抵抗率は、材料の電流の流れにくさを表す値です。銅の抵抗率は1.7 µΩ·cmと小さいので、パルスはすばやく端まで届きます。"
            />
          ) : (
            <T
              en={`Aluminum wires. Aluminum's resistivity is 2.7 µΩ·cm and copper's is 1.7, so the same pulse takes about ${(METALS.aluminum.resistivity / METALS.copper.resistivity).toFixed(1)} times as long to cross. The dashed box shows where a pulse on copper would be.`}
              ja={`アルミニウムの配線です。アルミニウムの抵抗率は2.7 µΩ·cm、銅は1.7 µΩ·cmです。そのため、同じパルスが端まで届くのに約${(METALS.aluminum.resistivity / METALS.copper.resistivity).toFixed(1)}倍の時間がかかります。点線の枠は、銅の配線ならパルスがどこまで進んでいるかを表しています。`}
            />
          )}
        </li>
      </ul>
      <div className="si-card">
        <div className="si-card-head">
          <span className="si-pill-num">{selected + 1}</span>
          <strong>{t(layer.name)}</strong>
        </div>
        <dl className="si-facts">
          <div>
            <dt>
              <T en="Made of" ja="材料" />
            </dt>
            <dd>{t(layer.material)}</dd>
          </div>
          <div>
            <dt>
              <T en="Why it is there" ja="なぜ必要か" />
            </dt>
            <dd>{t(layer.why)}</dd>
          </div>
        </dl>
      </div>
    </>
  );
}
