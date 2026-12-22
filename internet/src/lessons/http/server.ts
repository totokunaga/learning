import { PAGE_HTML, TRIP } from "../shared/trip";

/** HTTP semantics from RFC 9110, written out in the HTTP/1.1 text form of RFC 9112. */

export const METHODS = ["GET", "HEAD"] as const;
export type Method = (typeof METHODS)[number];

export const PATHS = ["/hello.html", "/missing.html", "/old-page"] as const;

export type Request = {
  readonly method: Method;
  readonly path: string;
  /** The ETag of a copy the phone already holds, sent as If-None-Match. */
  readonly ifNoneMatch: string | null;
};

export type FileEntry =
  | { readonly kind: "page"; readonly body: string; readonly type: string; readonly etag: string; readonly maxAge: number }
  | { readonly kind: "moved"; readonly to: string };

export type Files = Readonly<Record<string, FileEntry>>;

/** What the server at www.example.com holds. */
export const FILES: Files = {
  "/hello.html": { kind: "page", body: PAGE_HTML, type: "text/html; charset=utf-8", etag: '"v1"', maxAge: 3600 },
  "/old-page": { kind: "moved", to: TRIP.path },
};

export type Status = 200 | 301 | 304 | 404;

export const REASONS: Readonly<Record<Status, string>> = {
  200: "OK",
  301: "Moved Permanently",
  304: "Not Modified",
  404: "Not Found",
};

export type Header = readonly [name: string, value: string];

export type Response = {
  readonly status: Status;
  readonly headers: readonly Header[];
  readonly body: string;
};

export const byteLength = (s: string) => new TextEncoder().encode(s).length;

export const NOT_FOUND_PAGE = "<!DOCTYPE html>\n<h1>404 Not Found</h1>\n";

/** The server's whole job in this lesson: read the request, look up the path, answer. */
export function handle(req: Request, files: Files): Response {
  const file = files[req.path];
  const bodyFor = (body: string) => (req.method === "HEAD" ? "" : body);

  if (!file) {
    return {
      status: 404,
      headers: [
        ["Content-Type", "text/html; charset=utf-8"],
        ["Content-Length", String(byteLength(NOT_FOUND_PAGE))],
      ],
      body: bodyFor(NOT_FOUND_PAGE),
    };
  }
  if (file.kind === "moved") {
    return {
      status: 301,
      headers: [
        ["Location", `${TRIP.scheme}://${TRIP.host}${file.to}`],
        ["Content-Length", "0"],
      ],
      body: "",
    };
  }
  const cache: Header[] = [
    ["Cache-Control", `max-age=${file.maxAge}`],
    ["ETag", file.etag],
  ];
  if (req.ifNoneMatch === file.etag) return { status: 304, headers: cache, body: "" };
  return {
    status: 200,
    headers: [["Content-Type", file.type], ["Content-Length", String(byteLength(file.body))], ...cache],
    body: bodyFor(file.body),
  };
}

/** One line of an HTTP/1.1 message. Every line ends with the two bytes CR LF. */
export type Line =
  | { readonly kind: "start"; readonly text: string }
  | { readonly kind: "header"; readonly name: string; readonly text: string }
  | { readonly kind: "blank"; readonly text: "" }
  | { readonly kind: "body"; readonly text: string };

const headerLine = ([name, value]: Header): Line => ({ kind: "header", name, text: `${name}: ${value}` });

export function requestLines(req: Request): readonly Line[] {
  const headers: Header[] = [["Host", TRIP.host]];
  if (req.ifNoneMatch) headers.push(["If-None-Match", req.ifNoneMatch]);
  return [{ kind: "start", text: `${req.method} ${req.path} HTTP/1.1` }, ...headers.map(headerLine), { kind: "blank", text: "" }];
}

export function responseLines(res: Response): readonly Line[] {
  const lines: Line[] = [
    { kind: "start", text: `HTTP/1.1 ${res.status} ${REASONS[res.status]}` },
    ...res.headers.map(headerLine),
    { kind: "blank", text: "" },
  ];
  if (res.body) lines.push({ kind: "body", text: res.body });
  return lines;
}

/** The status code's first digit names its family (RFC 9110, section 15). */
export const family = (status: number) => Math.floor(status / 100);

export const header = (res: Response, name: string) =>
  res.headers.find(([n]) => n.toLowerCase() === name.toLowerCase())?.[1] ?? null;
