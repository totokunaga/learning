import { describe, expect, it } from "vitest";
import { PAGE_HTML } from "../shared/trip";
import { FILES, handle, header, requestLines, responseLines, type Request } from "./server";

const get = (path: string, ifNoneMatch: string | null = null): Request => ({ method: "GET", path, ifNoneMatch });

describe("the server", () => {
  it("sends the page with a Content-Length that counts UTF-8 bytes, not characters", () => {
    const res = handle(get("/hello.html"), FILES);
    expect(res.status).toBe(200);
    expect(res.body).toBe(PAGE_HTML);
    expect(header(res, "content-length")).toBe("119");
    expect([...PAGE_HTML]).toHaveLength(109);
    expect(header(res, "Content-Type")).toBe("text/html; charset=utf-8");
    expect(header(res, "Cache-Control")).toBe("max-age=3600");
  });

  it("answers 404 for a path it does not have", () => {
    const res = handle(get("/missing.html"), FILES);
    expect(res.status).toBe(404);
    expect(Number(header(res, "Content-Length"))).toBe(new TextEncoder().encode(res.body).length);
  });

  it("points a moved page at its new address", () => {
    const res = handle(get("/old-page"), FILES);
    expect(res.status).toBe(301);
    expect(header(res, "Location")).toBe("https://www.example.com/hello.html");
    expect(res.body).toBe("");
  });

  it("answers 304 with no body when the phone's copy matches the ETag", () => {
    const etag = header(handle(get("/hello.html"), FILES), "ETag")!;
    const res = handle(get("/hello.html", etag), FILES);
    expect(res.status).toBe(304);
    expect(res.body).toBe("");
    expect(handle(get("/hello.html", '"v0"'), FILES).status).toBe(200);
  });

  it("answers HEAD with the same headers as GET and no body", () => {
    const g = handle(get("/hello.html"), FILES);
    const h = handle({ method: "HEAD", path: "/hello.html", ifNoneMatch: null }, FILES);
    expect(h.headers).toEqual(g.headers);
    expect(h.body).toBe("");
  });
});

describe("HTTP/1.1 text", () => {
  it("writes the request line, the Host header, and a blank line", () => {
    expect(requestLines(get("/hello.html")).map((l) => l.text)).toEqual(["GET /hello.html HTTP/1.1", "Host: www.example.com", ""]);
    expect(requestLines(get("/hello.html", '"v1"')).map((l) => l.text)).toContain('If-None-Match: "v1"');
  });

  it("starts the response with the version, status code, and reason", () => {
    expect(responseLines(handle(get("/missing.html"), FILES))[0]!.text).toBe("HTTP/1.1 404 Not Found");
    const ok = responseLines(handle(get("/hello.html"), FILES));
    expect(ok.map((l) => l.kind)).toEqual(["start", "header", "header", "header", "header", "blank", "body"]);
  });
});
