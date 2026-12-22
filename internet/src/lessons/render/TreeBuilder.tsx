import { useState } from "react";
import { motion } from "motion/react";
import { useTicker } from "../../components/ui";
import { T, useT, type Bi } from "../../i18n";
import { PAGE_HTML } from "../shared/trip";
import { depths, parseSteps, tokenize, tokenText, type DomNode, type ParseStep } from "./parse";

const TOKENS = tokenize(PAGE_HTML);
const STEPS = parseSteps(TOKENS);

const DOCUMENT: Bi = { en: "the document", ja: "ドキュメント" };
const same = (s: string): Bi => ({ en: s, ja: s });
const nameIn = (n: DomNode) => (n.kind === "document" ? DOCUMENT : same(`<${n.label}>`));

const nodeText = (n: DomNode) => (n.kind === "element" ? `<${n.label}>` : n.kind === "text" ? `"${n.label}"` : n.label);

function explain(step: ParseStep): Bi {
  const tok = step.token;
  const parent = step.nodes[step.open.at(-1)!]!;
  const inside = nameIn(parent);
  if (!tok) return { en: "The tree starts with one node, the document. Every other node will hang below it.", ja: "木は「ドキュメント」という1つのノードから始まります。ほかのノードはすべて、この下にぶら下がります。" };
  switch (tok.kind) {
    case "doctype":
      return { en: "The doctype tells the browser to follow today's standard rules for this page.", ja: "doctype は、このページを今の標準のルールで読むようにブラウザに伝えます。" };
    case "start": {
      const added = step.nodes[step.added!]!;
      const where = nameIn(step.nodes[added.parent!]!);
      return {
        en: `<${tok.tag}> makes a new ${tok.tag} element inside ${where.en}. It stays open, so the next nodes go inside it.`,
        ja: `<${tok.tag}> で、${where.ja} の中に新しい ${tok.tag} 要素ができます。この要素は開いたままなので、次のノードはこの中に入ります。`,
      };
    }
    case "end":
      return {
        en: `</${tok.tag}> closes the ${tok.tag} element. New nodes now go inside ${inside.en}.`,
        ja: `</${tok.tag}> で ${tok.tag} 要素が閉じます。これからのノードは ${inside.ja} の中に入ります。`,
      };
    case "text":
      return {
        en: `The text "${tok.text}" becomes a text node inside ${inside.en}.`,
        ja: `文字「${tok.text}」が、${inside.ja} の中の文字のノードになります。`,
      };
  }
}

export function TreeBuilder() {
  const t = useT();
  const [at, setAt] = useState(0);
  const [running, setRunning] = useState(false);
  const step = STEPS[at]!;
  const depth = depths(step.nodes);
  const open = new Set(step.open);

  useTicker(running, 900, () => {
    if (at >= STEPS.length - 1) setRunning(false);
    else setAt(at + 1);
  });
  const go = (n: number) => {
    setRunning(false);
    setAt(Math.max(0, Math.min(STEPS.length - 1, n)));
  };

  return (
    <>
      <div className="render-parse">
        <div className="render-tokens">
          <div className="render-col-title">
            <T en="Tokens" ja="トークン（区切ったかたまり）" />
          </div>
          <div className="render-token-list">
            {TOKENS.map((tok, i) => (
              <button
                key={i}
                type="button"
                className={`render-token ${tok.kind}${i + 1 === at ? " now" : i + 1 < at ? " done" : ""}`}
                onClick={() => go(i + 1)}
              >
                {tokenText(tok)}
              </button>
            ))}
          </div>
        </div>
        <div className="render-tree">
          <div className="render-col-title">
            <T en="DOM tree" ja="DOMツリー" />
          </div>
          <ul className="render-tree-list">
            {step.nodes.map((n) => (
              <motion.li
                key={n.id}
                layout
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                className={`render-node ${n.kind}${open.has(n.id) ? " open" : ""}${n.id === step.added ? " new" : ""}`}
                style={{ paddingLeft: `${(depth.get(n.id) ?? 0) * 1.1}em` }}
              >
                <span className="render-node-box">{n.kind === "document" ? t({ en: "document", ja: "ドキュメント" }) : nodeText(n)}</span>
              </motion.li>
            ))}
          </ul>
        </div>
      </div>
      <div className="render-stack">
        <span className="render-stack-label">
          <T en="Open elements:" ja="開いている要素：" />
        </span>
        {step.open.map((id) => {
          const n = step.nodes[id]!;
          return (
            <motion.span key={id} className="render-stack-item mono" layout initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}>
              {n.kind === "document" ? t({ en: "document", ja: "ドキュメント" }) : n.label}
            </motion.span>
          );
        })}
      </div>
      <p className="render-caption" aria-live="polite">
        {t(explain(step))}
      </p>
      <div className="controls">
        <button type="button" className="btn primary" onClick={() => go(at + 1)} disabled={at >= STEPS.length - 1}>
          <T en="Next token" ja="次のトークンへ" />
        </button>
        <button type="button" className="btn" onClick={() => (at >= STEPS.length - 1 ? (setAt(0), setRunning(true)) : setRunning(!running))}>
          {running ? <T en="Pause" ja="一時停止" /> : <T en="Play" ja="再生" />}
        </button>
        <button type="button" className="btn" onClick={() => go(0)} disabled={at === 0}>
          <T en="Reset" ja="最初から" />
        </button>
      </div>
    </>
  );
}
