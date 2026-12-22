/**
 * What the browser does with a saved copy, following the Cache-Control rules in RFC 9111.
 * A copy is fresh while its age is less than max-age. A stale copy is checked with the server
 * first, and the server answers 304 Not Modified when the page has not changed.
 */
import { PAGE_HTML, TRIP } from "../shared/trip";

export type Directive =
  { readonly kind: "max-age"; readonly seconds: number } | { readonly kind: "no-cache" } | { readonly kind: "no-store" };

export const DIRECTIVES: readonly Directive[] = [
  { kind: "max-age", seconds: 60 },
  { kind: "max-age", seconds: 3600 },
  { kind: "max-age", seconds: 86400 },
  { kind: "no-cache" },
  { kind: "no-store" },
];

/** The header value as the server writes it, such as max-age=3600. */
export const headerValue = (d: Directive) => (d.kind === "max-age" ? `max-age=${d.seconds}` : d.kind);

/** Ages the slider can pick, in seconds: from a moment ago to two days. */
export const AGES: readonly number[] = [0, 10, 30, 60, 300, 600, 1800, 3600, 7200, 21600, 43200, 86400, 172800];

/** The page's size in bytes, as UTF-8. */
export const PAGE_BYTES = new TextEncoder().encode(PAGE_HTML).length;

export type Visit =
  /** Fresh: the browser shows the copy and sends nothing. */
  | { readonly kind: "use-copy" }
  /** Stale or no-cache: the browser asks whether the page changed since its copy. */
  | { readonly kind: "revalidate"; readonly status: 304 | 200; readonly bodyBytes: number }
  /** no-store: there is no copy, so the browser downloads the whole page. */
  | { readonly kind: "download"; readonly status: 200; readonly bodyBytes: number };

export function visit(ageSec: number, d: Directive, pageChanged: boolean): Visit {
  if (d.kind === "no-store") return { kind: "download", status: 200, bodyBytes: PAGE_BYTES };
  if (d.kind === "max-age" && ageSec < d.seconds) return { kind: "use-copy" };
  return pageChanged ? { kind: "revalidate", status: 200, bodyBytes: PAGE_BYTES } : { kind: "revalidate", status: 304, bodyBytes: 0 };
}

/** The version label the server gave the saved copy, and the one it gives a changed page. */
export const COPY_ETAG = '"v1"';
export const NEW_ETAG = '"v2"';

export type Message = { readonly dir: "to-server" | "to-phone"; readonly lines: readonly string[]; readonly bodyBytes: number };

/** The HTTP messages a visit sends, in order. A fresh copy sends none. */
export function exchange(v: Visit, d: Directive): readonly Message[] {
  const get = `GET ${TRIP.path} HTTP/1.1`;
  switch (v.kind) {
    case "use-copy":
      return [];
    case "revalidate":
      return [
        { dir: "to-server", lines: [get, `If-None-Match: ${COPY_ETAG}`], bodyBytes: 0 },
        v.status === 304
          ? { dir: "to-phone", lines: ["HTTP/1.1 304 Not Modified", `ETag: ${COPY_ETAG}`], bodyBytes: 0 }
          : {
              dir: "to-phone",
              lines: ["HTTP/1.1 200 OK", `Cache-Control: ${headerValue(d)}`, `ETag: ${NEW_ETAG}`],
              bodyBytes: v.bodyBytes,
            },
      ];
    case "download":
      return [
        { dir: "to-server", lines: [get], bodyBytes: 0 },
        { dir: "to-phone", lines: ["HTTP/1.1 200 OK", `Cache-Control: ${headerValue(d)}`], bodyBytes: v.bodyBytes },
      ];
  }
}
