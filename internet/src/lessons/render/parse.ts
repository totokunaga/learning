/**
 * A tiny HTML tokenizer and tree builder for well-formed pages like PAGE_HTML.
 * The real HTML standard's parser also repairs broken HTML and keeps whitespace text. This one skips
 * whitespace between tags.
 */

export type Token =
  | { readonly kind: "doctype"; readonly text: string }
  | { readonly kind: "start"; readonly tag: string }
  | { readonly kind: "end"; readonly tag: string }
  | { readonly kind: "text"; readonly text: string };

export function tokenize(html: string): readonly Token[] {
  const tokens: Token[] = [];
  for (const m of html.matchAll(/<!([^>]*)>|<\/([a-z0-9]+)\s*>|<([a-z0-9]+)[^>]*>|([^<]+)/gi)) {
    const [, doctype, end, start, text] = m;
    if (doctype !== undefined) tokens.push({ kind: "doctype", text: `<!${doctype}>` });
    else if (end !== undefined) tokens.push({ kind: "end", tag: end.toLowerCase() });
    else if (start !== undefined) tokens.push({ kind: "start", tag: start.toLowerCase() });
    else if (text !== undefined && text.trim() !== "") tokens.push({ kind: "text", text: text.trim() });
  }
  return tokens;
}

export const tokenText = (t: Token) =>
  t.kind === "start" ? `<${t.tag}>` : t.kind === "end" ? `</${t.tag}>` : t.kind === "text" ? `"${t.text}"` : t.text;

/** The text right after an element's start tag, such as "Hello" for <title>. */
export function textInside(tokens: readonly Token[], tag: string): string {
  const i = tokens.findIndex((t) => t.kind === "start" && t.tag === tag);
  const next = tokens[i + 1];
  return i >= 0 && next?.kind === "text" ? next.text : "";
}

export type DomNode = {
  readonly id: number;
  readonly kind: "document" | "doctype" | "element" | "text";
  /** The tag name for an element, the text for a text node. */
  readonly label: string;
  readonly parent: number | null;
};

export type ParseStep = {
  /** The token just read, or null for the empty document before the first token. */
  readonly token: Token | null;
  /** Every node so far, in document order. */
  readonly nodes: readonly DomNode[];
  /** Ids of the elements still open, from the document at the bottom to the newest on top. */
  readonly open: readonly number[];
  /** The node this token created, if any. */
  readonly added: number | null;
};

export function parseSteps(tokens: readonly Token[]): readonly ParseStep[] {
  const nodes: DomNode[] = [{ id: 0, kind: "document", label: "document", parent: null }];
  let open: number[] = [0];
  const steps: ParseStep[] = [{ token: null, nodes: [...nodes], open: [...open], added: null }];

  for (const token of tokens) {
    const parent = open.at(-1)!;
    let added: number | null = null;
    const add = (kind: DomNode["kind"], label: string) => {
      const id = nodes.length;
      nodes.push({ id, kind, label, parent });
      return id;
    };
    switch (token.kind) {
      case "doctype":
        added = add("doctype", token.text);
        break;
      case "start":
        added = add("element", token.tag);
        open = [...open, added];
        break;
      case "end": {
        const matches = (id: number) => nodes[id]!.kind === "element" && nodes[id]!.label === token.tag;
        let at = open.length - 1;
        while (at > 0 && !matches(open[at]!)) at--;
        if (at > 0) open = open.slice(0, at);
        break;
      }
      case "text":
        added = add("text", token.text);
        break;
    }
    steps.push({ token, nodes: [...nodes], open, added });
  }
  return steps;
}

/** How deep each node sits below the document. */
export function depths(nodes: readonly DomNode[]): ReadonlyMap<number, number> {
  const depth = new Map<number, number>();
  for (const n of nodes) depth.set(n.id, n.parent === null ? 0 : depth.get(n.parent)! + 1);
  return depth;
}
