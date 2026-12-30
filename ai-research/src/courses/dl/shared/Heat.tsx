import { range } from "../../../lib/math";
import { useT, type Bi } from "../../../i18n";
import { toneColor, type Frame } from "../../../components/viz";

/** Shades the plane by a model's answer from 0 to 1. Blue means closer to 0, orange closer to 1, and a pale cell means unsure. */
export function Heat({ frame: f, answer, cells = 30 }: { frame: Frame; answer: (x: number, y: number) => number; cells?: number }) {
  const px = (i: number) => Math.round(f.left + ((f.right - f.left) * i) / cells);
  const py = (i: number) => Math.round(f.top + ((f.bottom - f.top) * i) / cells);
  /** Neighbors in a row with the same shade become one rectangle, so a sharp boundary stays cheap with many cells. */
  const runs = range(cells).flatMap((r) => {
    const out: { from: number; to: number; r: number; shade: number; yes: boolean }[] = [];
    for (let c = 0; c < cells; c++) {
      const p = answer(f.xInv((px(c) + px(c + 1)) / 2), f.yInv((py(r) + py(r + 1)) / 2));
      const shade = Math.round((0.06 + Math.abs(p - 0.5) * 0.85) * 40) / 40;
      const last = out.at(-1);
      if (last && last.shade === shade && last.yes === p > 0.5) last.to = c + 1;
      else out.push({ from: c, to: c + 1, r, shade, yes: p > 0.5 });
    }
    return out;
  });
  return (
    <g shapeRendering="crispEdges">
      {[false, true].map((yes) => (
        <g key={String(yes)} style={{ fill: toneColor(yes ? 2 : 1) }}>
          {runs
            .filter((c) => c.yes === yes)
            .map((c) => (
              <rect key={`${c.r}-${c.from}`} x={px(c.from)} y={py(c.r)} width={px(c.to) - px(c.from)} height={py(c.r + 1) - py(c.r)} fillOpacity={c.shade} />
            ))}
        </g>
      ))}
    </g>
  );
}

/** The straight line where `a x + b y + c` is 0. Give the group it sits in a color. */
export function ZeroLine({ frame: f, a, b, c }: { frame: Frame; a: number; b: number; c: number }) {
  const n = a * a + b * b;
  if (n < 1e-9) return null;
  const [x, y, k] = [(-a * c) / n, (-b * c) / n, 10 / Math.sqrt(n)];
  return <line x1={f.x(x - b * k)} y1={f.y(y + a * k)} x2={f.x(x + b * k)} y2={f.y(y - a * k)} />;
}

/** A labeled example. Class 1 is an orange disc and class 0 a blue square, so shape tells them apart too. */
export function Example({ at: [x, y], label, size = 5 }: { at: readonly [number, number]; label: 0 | 1; size?: number }) {
  const style = { fill: toneColor(label ? 2 : 1), stroke: "var(--panel)", strokeWidth: 1.5 };
  return label ? (
    <circle cx={x} cy={y} r={size} style={style} />
  ) : (
    <rect x={x - size * 0.9} y={y - size * 0.9} width={size * 1.8} height={size * 1.8} rx={1} style={style} />
  );
}

/** Says what the two shades and the two shapes mean. */
export function ClassKey({ yes, no }: { yes: Bi; no: Bi }) {
  const t = useT();
  return (
    <div className="dl-key">
      {([1, 0] as const).map((label) => (
        <span key={label}>
          <svg width={16} height={16} aria-hidden>
            <Example at={[8, 8]} label={label} size={6} />
          </svg>
          {t(label ? yes : no)}
        </span>
      ))}
    </div>
  );
}
