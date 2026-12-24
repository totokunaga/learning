import { useState } from "react";
import { useReducedMotion } from "motion/react";
import { useTicker } from "../../../components/ui";
import { T, useT, type Bi } from "../../../i18n";
import { WIDTH, rippleTrace, settleTime, type FullAdderTrace, type Signal } from "./logic";

const BLOCK = 160;
const LEFT = 64;
const TOP = 20;
const VIEW_W = LEFT + WIDTH * BLOCK + 56;
const STEP_MS = 550;
const BITS_64_DELAY = 3 + 2 * 63;

type WireKey = Exclude<keyof FullAdderTrace, "carryOut"> | "carryOut";
type GateSpot = { kind: "XOR" | "AND" | "OR"; x: number; y: number; out: keyof FullAdderTrace };

const WIRES: Record<WireKey, readonly string[]> = {
  a: ["M40 34 V60", "M40 44 H100 V60"],
  b: ["M64 34 V60", "M64 50 H124 V60"],
  partial: ["M52 86 V100 H40 V120", "M52 100 H100 V120"],
  carryAB: ["M112 86 V92 H148 V164 H124 V170"],
  carryIn: ["M160 108 H64 V120", "M124 108 V120"],
  sum: ["M52 146 V216"],
  carryPartial: ["M112 146 V160 H100 V170"],
  carryOut: ["M112 196 V206 H0 V108"],
};
const JUNCTIONS: readonly { key: WireKey; x: number; y: number }[] = [
  { key: "a", x: 40, y: 44 },
  { key: "b", x: 64, y: 50 },
  { key: "partial", x: 52, y: 100 },
  { key: "carryIn", x: 124, y: 108 },
];
const GATE_SPOTS: readonly GateSpot[] = [
  { kind: "XOR", x: 28, y: 60, out: "partial" },
  { kind: "AND", x: 88, y: 60, out: "carryAB" },
  { kind: "XOR", x: 28, y: 120, out: "sum" },
  { kind: "AND", x: 88, y: 120, out: "carryPartial" },
  { kind: "OR", x: 88, y: 170, out: "carryOut" },
];

const blockX = (i: number) => LEFT + (WIDTH - 1 - i) * BLOCK;

function stroke(sig: Signal, now: number) {
  if (sig.t > now) return { stroke: "var(--line)", strokeWidth: 2, strokeDasharray: "4 4" };
  return sig.value
    ? { stroke: "var(--accent)", strokeWidth: 3.5, filter: "drop-shadow(0 0 3px var(--accent))" }
    : { stroke: "var(--muted)", strokeWidth: 2.5 };
}

function Chip({ x, y, sig, now, onClick, label }: { x: number; y: number; sig: Signal; now: number; onClick?: () => void; label?: string }) {
  const ready = sig.t <= now;
  const on = ready && sig.value;
  return (
    <g
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      aria-label={label}
      onClick={onClick}
      onKeyDown={onClick ? (e) => (e.key === "Enter" || e.key === " ") && onClick() : undefined}
      style={{ cursor: onClick ? "pointer" : undefined }}
    >
      <rect x={x - 11} y={y - 11} width={22} height={22} rx={6} fill={on ? "color-mix(in srgb, var(--accent) 30%, var(--panel))" : "var(--panel-2)"} stroke={on ? "var(--accent)" : "var(--line)"} strokeWidth={2} />
      <text x={x} y={y + 5} textAnchor="middle" fontSize={13} fontWeight={800} fontFamily="var(--mono)" fill={on ? "var(--accent)" : "var(--muted)"}>
        {ready ? Number(sig.value) : "?"}
      </text>
    </g>
  );
}

function caption(now: number, end: number, trace: readonly FullAdderTrace[]): Bi {
  if (now === 0)
    return {
      en: "Press Add to send A and B into the gates. Each step is one gate delay, the time one gate takes to react to its inputs.",
      ja: "「足し算する」を押すと、AとBがゲートに入ります。1ステップは1ゲート遅延、つまりゲート1つが入力に反応するのにかかる時間です。",
      fr: "Appuyez sur Additionner pour envoyer A et B dans les portes. Chaque étape dure un délai de porte : le temps qu’il faut à une porte pour réagir à ses entrées.",
    };
  const ready = trace.filter((c) => c.sum.t <= now).length;
  if (now < end && now === 1)
    return {
      en: "1 gate delay. The first XOR and AND in every column work at the same moment, because A and B are there from the start.",
      ja: "1ゲート遅延。どの桁でも、最初のXORとANDは同時に動きます。AとBは最初からそろっているからです。",
      fr: "1 délai de porte. Dans chaque colonne, le premier XOR et le premier AND travaillent au même moment, car A et B sont là dès le départ.",
    };
  if (now < end)
    return {
      en: `${now} gate delays. ${ready} of ${WIDTH} sum bits are ready. The columns further left are still waiting for their carry.`,
      ja: `${now}ゲート遅延。和のビット${WIDTH}つのうち${ready}つが決まりました。それより左の桁は、まだ繰り上がりを待っています。`,
      fr: `${now} délais de porte. ${ready} bits de somme sur ${WIDTH} sont prêts. Les colonnes plus à gauche attendent encore leur retenue.`,
    };
  const lost = trace.at(-1)!.carryOut.value;
  return {
    en: `Done after ${end} gate delays. Each column finished 2 gate delays after the column on its right, because it had to wait for that column's carry.${lost ? " The last carry has nowhere to go, so it is lost." : ""} A 64-bit adder built this way would need ${BITS_64_DELAY} gate delays.`,
    ja: `${end}ゲート遅延で完了。どの桁も右隣の桁からの繰り上がりを待つので、右隣より2ゲート遅延あとに終わりました。${lost ? "最後の繰り上がりは入る桁がないので消えます。" : ""}この作りの64ビット加算器なら、${BITS_64_DELAY}ゲート遅延かかります。`,
    fr: `Terminé après ${end} délais de porte. Chaque colonne a fini 2 délais de porte après sa voisine de droite, car elle devait attendre sa retenue.${lost ? " La dernière retenue n'a nulle part où aller : elle est perdue." : ""} Un additionneur de 64 bits construit ainsi demanderait ${BITS_64_DELAY} délais de porte.`,
  };
}

export function GateRipple({ a, b, onA, onB }: { a: number; b: number; onA: (n: number) => void; onB: (n: number) => void }) {
  const t = useT();
  const reduce = useReducedMotion();
  const trace = rippleTrace(a, b);
  const end = settleTime(trace);
  const [now, setNow] = useState(0);
  const [running, setRunning] = useState(false);
  useTicker(running, STEP_MS, () => {
    if (now < end) setNow(now + 1);
    else setRunning(false);
  });

  const reset = (set: (n: number) => void) => (n: number) => {
    set(n);
    setNow(0);
    setRunning(false);
  };
  const start = () => {
    setNow(reduce ? end : 0);
    setRunning(!reduce);
  };
  const lastCarry = trace.at(-1)!.carryOut;

  return (
    <>
      <div style={{ overflowX: "auto", contain: "inline-size" }}>
        <svg
          viewBox={`0 0 ${VIEW_W} 268`}
          width="100%"
          style={{ minWidth: 560, display: "block" }}
          role="img"
          aria-label={t({
            en: `Ripple-carry adder made of gates, ${a} + ${b}, after ${now} gate delays`,
            ja: `ゲートでできたリップルキャリー加算器、${a} + ${b}、${now}ゲート遅延後`,
            fr: `Additionneur à propagation de retenue fait de portes, ${a} + ${b}, après ${now} délais de porte`,
          })}
        >
          <text x={6} y={TOP + 28} fontSize={13} fontWeight={800} fill="var(--text)">
            A, B
          </text>
          <text x={6} y={TOP + 231} fontSize={13} fontWeight={800} fill="var(--text)">
            <T en="Sum" ja="和" fr="Somme" />
          </text>
          {trace.map((col, i) => {
            const x0 = blockX(i);
            const place = 2 ** i;
            const flip = (n: number, set: (v: number) => void) => () => reset(set)(n ^ place);
            return (
              <g key={i} transform={`translate(${x0} ${TOP})`}>
                <rect x={6} y={-16} width={BLOCK - 12} height={262} rx={12} fill="none" stroke="var(--line)" strokeDasharray="2 5" />
                <text x={BLOCK / 2} y={-2} textAnchor="middle" fontSize={12} fontWeight={700} fontFamily="var(--mono)" fill="var(--accent-2)">
                  {t({ en: `${place}s`, ja: `${place}の位`, fr: `les ${place}` })}
                </text>
                {(Object.keys(WIRES) as WireKey[]).flatMap((key) =>
                  WIRES[key].map((d) => (
                    <path key={key + d} d={d} fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ ...stroke(col[key], now), transition: "stroke .25s" }} />
                  )),
                )}
                {JUNCTIONS.map((j) => (
                  <circle key={j.key} cx={j.x} cy={j.y} r={3.5} style={{ fill: stroke(col[j.key], now).stroke }} />
                ))}
                {GATE_SPOTS.map((g) => {
                  const sig = col[g.out];
                  const firing = sig.t === now;
                  const ready = sig.t <= now;
                  return (
                    <g key={g.out} style={{ filter: firing ? "drop-shadow(0 0 8px var(--accent-2))" : "none", transition: "filter .2s" }}>
                      <rect
                        x={g.x}
                        y={g.y}
                        width={48}
                        height={26}
                        rx={7}
                        style={{
                          fill: "var(--panel-2)",
                          stroke: firing ? "var(--accent-2)" : ready && sig.value ? "var(--accent)" : "var(--line)",
                          strokeWidth: firing ? 3 : 2,
                          transition: "stroke .2s",
                        }}
                      />
                      <text x={g.x + 24} y={g.y + 17} textAnchor="middle" fontSize={11} fontWeight={800} fontFamily="var(--mono)" fill="var(--muted)">
                        {g.kind}
                      </text>
                    </g>
                  );
                })}
                <Chip x={40} y={24} sig={col.a} now={Infinity} onClick={flip(a, onA)} label={t({ en: `A ${place}s = ${Number(col.a.value)}`, ja: `A ${place}の位 = ${Number(col.a.value)}`, fr: `A, colonne des ${place} = ${Number(col.a.value)}` })} />
                <Chip x={64} y={24} sig={col.b} now={Infinity} onClick={flip(b, onB)} label={t({ en: `B ${place}s = ${Number(col.b.value)}`, ja: `B ${place}の位 = ${Number(col.b.value)}`, fr: `B, colonne des ${place} = ${Number(col.b.value)}` })} />
                <Chip x={52} y={227} sig={col.sum} now={now} />
              </g>
            );
          })}
          <g transform={`translate(${LEFT + WIDTH * BLOCK} ${TOP})`}>
            <Chip x={30} y={108} sig={trace[0]!.carryIn} now={Infinity} />
            <text x={30} y={136} textAnchor="middle" fontSize={10} fill="var(--muted)">
              <tspan x={30}>
                <T en="no" ja="繰り上がり" fr="pas de" />
              </tspan>
              <tspan x={30} dy={12}>
                <T en="carry" ja="なし" fr="retenue" />
              </tspan>
            </text>
          </g>
          <g transform={`translate(${LEFT} ${TOP})`}>
            <path d="M0 108 H-30" fill="none" style={stroke(lastCarry, now)} />
            <Chip x={-40} y={108} sig={lastCarry} now={now} />
            {lastCarry.value && lastCarry.t <= now && (
              <text x={-40} y={136} textAnchor="middle" fontSize={10} fontWeight={700} fill="var(--bad)">
                <T en="lost" ja="消えた" fr="perdue" />
              </text>
            )}
          </g>
        </svg>
      </div>
      <p aria-live="polite" style={{ minHeight: "3.2em", margin: "14px 0 0" }}>
        {t(caption(now, end, trace))}
      </p>
      <div className="controls">
        <button className="btn primary" onClick={start} disabled={running}>
          {t({ en: "Add", ja: "足し算する", fr: "Additionner" })}
        </button>
        <span className="mono" style={{ color: "var(--muted)" }}>
          {t({ en: `gate delays: ${now} / ${end}`, ja: `ゲート遅延：${now} / ${end}`, fr: `délais de porte : ${now} / ${end}` })}
        </span>
      </div>
    </>
  );
}
