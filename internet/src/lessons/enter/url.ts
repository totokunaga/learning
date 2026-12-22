/** How a browser reads what you typed in the address bar: a web address, or words to search for. */

export const DEFAULT_PORT = { http: 80, https: 443 } as const;
export type Scheme = keyof typeof DEFAULT_PORT;

/** Parts the student may leave out, which the browser fills in. */
export type Fillable = "scheme" | "port" | "path";

export type UrlParts = {
  readonly scheme: Scheme;
  readonly host: string;
  readonly port: number;
  readonly path: string;
  /** Without the leading "?". Empty when there is none. */
  readonly query: string;
  /** Without the leading "#". Empty when there is none. */
  readonly fragment: string;
  readonly filled: readonly Fillable[];
};

export type Reading =
  | { readonly kind: "empty" }
  | { readonly kind: "url"; readonly parts: UrlParts }
  | { readonly kind: "search"; readonly query: string; readonly url: string };

/** A stand-in search engine. RFC 2606 reserves .example for examples like this one. */
export const SEARCH_ENGINE = "https://search.example/search";

const SCHEME = /^(https?):\/\//i;
/** A name with at least one dot, such as www.example.com, then a port, a path, or the end. */
const HOST_LIKE = /^[a-z0-9-]+(\.[a-z0-9-]+)+(:\d+)?([/?#]|$)/i;

const search = (query: string): Reading => ({
  kind: "search",
  query,
  url: `${SEARCH_ENGINE}?${new URLSearchParams({ q: query })}`,
});

/**
 * This demo's rule, simpler than a real browser's: text with a space, or text with no
 * scheme that does not look like a host name, is a search. Everything else is a URL.
 */
export function parseInput(text: string): Reading {
  const input = text.trim();
  if (input === "") return { kind: "empty" };
  if (/\s/.test(input)) return search(input);
  const typedScheme = SCHEME.test(input);
  if (!typedScheme && !HOST_LIKE.test(input)) return search(input);

  const full = typedScheme ? input : `https://${input}`;
  let url: URL;
  try {
    url = new URL(full);
  } catch {
    return search(input);
  }
  if (url.hostname === "") return search(input);

  const scheme = url.protocol.slice(0, -1) as Scheme;
  const afterHost = full.replace(/^https?:\/\/[^/?#]*/i, "");
  const filled: Fillable[] = [];
  if (!typedScheme) filled.push("scheme");
  if (!/^https?:\/\/[^/?#]*:\d+/i.test(full)) filled.push("port");
  if (!afterHost.startsWith("/")) filled.push("path");

  return {
    kind: "url",
    parts: {
      scheme,
      host: url.hostname,
      port: url.port === "" ? DEFAULT_PORT[scheme] : Number(url.port),
      path: url.pathname,
      query: url.search.slice(1),
      fragment: url.hash.slice(1),
      filled,
    },
  };
}
