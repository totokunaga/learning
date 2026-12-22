import { useLayoutEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { T, useT, type Bi } from "../../i18n";
import { degree, heir, kinPath, LAST_KING, PEOPLE, standing, type PersonId, type Rule, type Standing } from "./succession";

type Point = readonly [number, number];
type Box = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
type Layout = {
  readonly narrow: boolean;
  readonly width: number;
  readonly height: number;
  readonly box: Record<PersonId, Box>;
  /** The corner points of the line from a parent down to a child. */
  readonly elbow: (parent: PersonId, child: PersonId) => readonly Point[];
  readonly crown: (id: PersonId) => readonly [number, number];
};

const centered = (cx: number, cy: number): Box => ({ x: cx - 59, y: cy - 31, w: 118, h: 62 });

/** A family tree with generations going down the page, for a wide stage. */
const TREE: Layout = {
  narrow: false,
  width: 680,
  height: 372,
  box: {
    philip3: centered(400, 42),
    philip4: centered(250, 136),
    charlesValois: centered(612, 136),
    louis10: centered(64, 230),
    philip5: centered(188, 230),
    charles4: centered(312, 230),
    isabella: centered(436, 230),
    philip6: centered(612, 230),
    joan: centered(64, 324),
    edward3: centered(436, 324),
  },
  elbow(parent, child) {
    const a = this.box[parent];
    const b = this.box[child];
    const [ax, bx] = [a.x + a.w / 2, b.x + b.w / 2];
    const mid = (a.y + a.h + b.y) / 2;
    return [[ax, a.y + a.h], [ax, mid], [bx, mid], [bx, b.y]];
  },
  crown(id) {
    const b = this.box[id];
    return [b.x + b.w / 2, b.y - 4];
  },
};

/** The same tree as an indented outline, one person per row, for a narrow stage. */
const OUTLINE_ORDER: readonly PersonId[] = [
  "philip3", "philip4", "louis10", "joan", "philip5", "charles4", "isabella", "edward3", "charlesValois", "philip6",
];
const OUTLINE_W = 340;
const ROW = 48;
const depth = (id: PersonId): number => {
  const parent = PEOPLE.find((p) => p.id === id)!.parent;
  return parent ? depth(parent) + 1 : 0;
};
const OUTLINE: Layout = {
  narrow: true,
  width: OUTLINE_W,
  height: OUTLINE_ORDER.length * ROW,
  box: Object.fromEntries(
    OUTLINE_ORDER.map((id, row) => {
      const x = 4 + depth(id) * 22;
      return [id, { x, y: row * ROW + 3, w: OUTLINE_W - 4 - x, h: ROW - 6 }];
    }),
  ) as Record<PersonId, Box>,
  elbow(parent, child) {
    const a = this.box[parent];
    const b = this.box[child];
    const y = b.y + b.h / 2;
    return [[a.x + 11, a.y + a.h], [a.x + 11, y], [b.x, y]];
  },
  crown(id) {
    const b = this.box[id];
    return [b.x + b.w - 24, b.y + b.h / 2 + 9];
  },
};

/** The line between two relatives, drawn in the direction the claim travels: up to a parent or down to a child. */
const link = (L: Layout, from: PersonId, to: PersonId) => {
  const up = PEOPLE.find((p) => p.id === from)!.parent === to;
  const points = up ? [...L.elbow(to, from)].reverse() : L.elbow(from, to);
  return points.map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join(" ");
};

/** Switch to the outline when the stage is too narrow for the tree's text to stay readable. */
function useNarrow(min: number) {
  const ref = useRef<HTMLDivElement>(null);
  const [narrow, setNarrow] = useState(false);
  useLayoutEffect(() => {
    const el = ref.current!;
    const check = () => setNarrow(el.clientWidth < min);
    check();
    const observer = new ResizeObserver(check);
    observer.observe(el);
    return () => observer.disconnect();
  }, [min]);
  return [ref, narrow] as const;
}

const RULES: Record<Rule, { label: Bi; who: Bi }> = {
  "male-line": {
    label: { en: "Only through men", ja: "男性を通してだけ" },
    who: { en: "The answer of the French lords", ja: "フランスの諸侯の答え" },
  },
  "through-mother": {
    label: { en: "Through a mother too", ja: "母親を通してもよい" },
    who: { en: "The answer of Edward III", ja: "エドワード3世の答え" },
  },
};

const STANDING: Record<Standing, Bi> = {
  "last-king": { en: "Died 1328, no son", ja: "1328年死去、息子なし" },
  dead: { en: "Died before 1328", ja: "1328年より前に死去" },
  woman: { en: "Woman: cannot reign", ja: "女性は王になれない" },
  "through-woman": { en: "Claim via his mother", ja: "母親を通した権利" },
  farther: { en: "More distant kin", ja: "より遠い親族" },
  heir: { en: "Heir under this rule", ja: "このルールでの継承者" },
};

const KIN: Record<number, Bi> = {
  3: { en: "his nephew, 3 steps away in the family tree", ja: "甥で、家系図の上で3歩の距離" },
  4: { en: "his cousin, 4 steps away in the family tree", ja: "いとこで、家系図の上で4歩の距離" },
};

const lifespan = (p: (typeof PEOPLE)[number]) => `${p.bornCirca ? "c. " : ""}${p.born}–${p.died}`;
const lifespanJa = (p: (typeof PEOPLE)[number]) => `${p.born}${p.bornCirca ? "ごろ" : ""}〜${p.died}`;

export function SuccessionTree() {
  const t = useT();
  const [rule, setRule] = useState<Rule>("male-line");
  const chosen = heir(rule);
  const status = standing(rule);
  const path = kinPath(chosen);
  const [ref, narrow] = useNarrow(560);
  const L = narrow ? OUTLINE : TREE;
  const [cx, cy] = L.crown(chosen);
  const pathNames = path.map((id) => t(PEOPLE.find((p) => p.id === id)!.name));

  return (
    <div className="hy-tree" ref={ref}>
      <div className="hy-rules" role="radiogroup" aria-label={t({ en: "Succession rule", ja: "継承のルール" })}>
        {(Object.keys(RULES) as Rule[]).map((r) => (
          <button
            key={r}
            type="button"
            role="radio"
            aria-checked={r === rule}
            className={r === rule ? "hy-rule active" : "hy-rule"}
            onClick={() => setRule(r)}
          >
            <strong>{t(RULES[r].label)}</strong>
            <span>{t(RULES[r].who)}</span>
          </button>
        ))}
      </div>

      <svg viewBox={`0 0 ${L.width} ${L.height}`} className={narrow ? "narrow" : undefined} role="img" aria-label={t({ en: "Family tree of the French kings in 1328", ja: "1328年のフランス王家の家系図" })}>
        {PEOPLE.filter((p) => p.parent).map((p) => (
          <path key={p.id} className="hy-edge" d={link(L, p.parent!, p.id)} />
        ))}
        <g className="hy-claim">
          {path.slice(1).map((id, i) => (
            <motion.path
              key={`${rule}-${id}`}
              d={link(L, path[i]!, id)}
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.35, delay: 0.35 * i, ease: "easeInOut" }}
            />
          ))}
        </g>
        {PEOPLE.map((p) => {
          const b = L.box[p.id];
          const s = status[p.id];
          const years = t({ en: lifespan(p), ja: lifespanJa(p) });
          const note = p.id === LAST_KING || s !== "dead" ? t(STANDING[s]) : t(p.title);
          return (
            <g key={p.id} className={`hy-person ${s}${path.includes(p.id) ? " on-path" : ""}`}>
              <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={9} />
              {L.narrow ? (
                <>
                  <text x={b.x + 10} y={b.y + 17} className="hy-person-name">
                    {t(p.name)}
                    <tspan className="hy-person-years" dx={8}>
                      {years}
                    </tspan>
                  </text>
                  <text x={b.x + 10} y={b.y + 33} className="hy-person-status">
                    {note}
                  </text>
                </>
              ) : (
                <>
                  <text x={b.x + b.w / 2} y={b.y + 19} textAnchor="middle" className="hy-person-name">
                    {t(p.name)}
                  </text>
                  <text x={b.x + b.w / 2} y={b.y + 35} textAnchor="middle" className="hy-person-years">
                    {years}
                  </text>
                  <text x={b.x + b.w / 2} y={b.y + 52} textAnchor="middle" className="hy-person-status">
                    {note}
                  </text>
                </>
              )}
            </g>
          );
        })}
        <motion.g
          className="hy-crown"
          initial={false}
          animate={{ x: cx, y: cy }}
          transition={{ type: "spring", stiffness: 90, damping: 14, delay: 0.35 * (path.length - 1) }}
        >
          <path d="M-14 0 L-16 -16 L-7 -8 L0 -20 L7 -8 L16 -16 L14 0 Z" />
        </motion.g>
      </svg>

      <p className="hy-tree-result" aria-live="polite">
        <T
          en={
            <>
              Under this rule the crown goes to <strong>{t(PEOPLE.find((p) => p.id === chosen)!.name)}</strong>,{" "}
              {t(KIN[degree(chosen)]!)} from Charles IV: {pathNames.join(", then ")}.
            </>
          }
          ja={
            <>
              このルールでは、王冠は<strong>{t(PEOPLE.find((p) => p.id === chosen)!.name)}</strong>
              のものになります。シャルル4世から見て{t(KIN[degree(chosen)]!)}です（{pathNames.join(" → ")}）。
            </>
          }
        />
      </p>
    </div>
  );
}
