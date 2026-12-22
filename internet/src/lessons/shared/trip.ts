/**
 * The one trip every lesson follows. Lessons read these values instead of inventing their own,
 * so the URL, the addresses, and the page bytes match from the first lesson to the last.
 *
 * The IP addresses come from the ranges RFC 5737 reserves for documentation, so they never
 * point at a real machine. example.com is reserved for examples by RFC 2606.
 */
export const TRIP = {
  url: "https://www.example.com/hello.html",
  scheme: "https",
  host: "www.example.com",
  path: "/hello.html",
  phoneIp: "192.168.1.23",
  routerIp: "192.168.1.1",
  resolverIp: "198.51.100.53",
  serverIp: "203.0.113.80",
  serverPort: 443,
} as const;

/** The file the server sends back. The Japanese line shows that one character can take several bytes. */
export const PAGE_HTML = `<!DOCTYPE html>
<html>
<head><title>Hello</title></head>
<body>
<h1>Hello!</h1>
<p>こんにちは</p>
</body>
</html>
`;

/** The places a request passes through, in order from the phone outward. */
export const PLACES = ["phone", "radio", "router", "fiber", "isp", "dns", "backbone", "server"] as const;
export type Place = (typeof PLACES)[number];
