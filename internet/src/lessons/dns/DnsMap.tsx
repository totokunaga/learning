import { motion } from "motion/react";
import { useT, type Bi } from "../../i18n";
import { TRIP } from "../shared/trip";
import { NODES, ZONE, type Node, type Step } from "./resolve";

type Box = { readonly x: number; readonly y: number; readonly w: number; readonly h: number; readonly name: Bi; readonly sub: string };

/** Where each machine sits in the drawing. The three servers stack on the right, from the top of the name down. */
export const BOX: Readonly<Record<Node, Box>> = {
  phone: { x: 6, y: 112, w: 64, h: 56, name: { en: "Phone", ja: "スマホ" }, sub: "📱" },
  resolver: { x: 112, y: 106, w: 112, h: 68, name: { en: "Resolver", ja: "リゾルバー" }, sub: TRIP.resolverIp },
  root: { x: 268, y: 14, w: 146, h: 56, name: { en: "Root server", ja: "ルートサーバー" }, sub: ZONE.root },
  tld: { x: 268, y: 112, w: 146, h: 56, name: { en: ".com server", ja: ".com サーバー" }, sub: ZONE.tld },
  auth: { x: 268, y: 210, w: 146, h: 56, name: { en: "Authoritative", ja: "権威サーバー" }, sub: ZONE.auth },
};

const LINKS: readonly [Node, Node][] = [
  ["phone", "resolver"],
  ["resolver", "root"],
  ["resolver", "tld"],
  ["resolver", "auth"],
];

/** The point on a box's edge where a link to `other` starts. */
function anchor(n: Node, other: Node) {
  const a = BOX[n];
  const b = BOX[other];
  const toRight = b.x > a.x;
  return { x: toRight ? a.x + a.w : a.x, y: a.y + a.h / 2 };
}

const GLYPH: Record<Step["kind"], string> = { question: "?", referral: "↪", answer: "✓" };

/** The phone, the resolver, and the three servers, with one message in flight. */
export function DnsMap({ step, run, lit = [] }: { step: Step | null; run: number; lit?: readonly Node[] }) {
  const t = useT();
  const active = new Set<Node>(step ? [step.from, step.to] : []);
  const from = step && anchor(step.from, step.to);
  const to = step && anchor(step.to, step.from);
  return (
    <svg
      className="dns-map"
      viewBox="0 0 420 280"
      role="img"
      aria-label={t({ en: "The phone, its resolver, and three DNS servers", ja: "スマホ、リゾルバー、3台のDNSサーバー" })}
    >
      {LINKS.map(([a, b]) => {
        const p = anchor(a, b);
        const q = anchor(b, a);
        const on = step !== null && active.has(a) && active.has(b);
        return <line key={`${a}-${b}`} className={on ? "dns-link on" : "dns-link"} x1={p.x} y1={p.y} x2={q.x} y2={q.y} />;
      })}
      {NODES.map((n) => {
        const b = BOX[n];
        const cls = `dns-node ${n}${active.has(n) ? " on" : ""}${lit.includes(n) ? " lit" : ""}`;
        return (
          <g key={n} className={cls}>
            <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={10} />
            <text className="dns-node-name" x={b.x + b.w / 2} y={b.y + b.h / 2 - 3} textAnchor="middle">
              {t(b.name)}
            </text>
            <text className="dns-node-sub" x={b.x + b.w / 2} y={b.y + b.h / 2 + 15} textAnchor="middle">
              {b.sub}
            </text>
          </g>
        );
      })}
      {step && from && to && (
        <g className={`dns-token ${step.kind}`}>
          <motion.g
            key={run}
            initial={{ x: from.x, y: from.y, opacity: 0 }}
            animate={{ x: to.x, y: to.y, opacity: [0, 1, 1] }}
            transition={{ duration: 0.7, ease: "easeInOut" }}
          >
            <circle r={11} />
            <text y={5} textAnchor="middle">
              {GLYPH[step.kind]}
            </text>
          </motion.g>
        </g>
      )}
    </svg>
  );
}
