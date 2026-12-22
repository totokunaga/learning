import { TRIP } from "../shared/trip";

/** The layers that wrap the request on the phone, from the inside out. */
export const LAYER_IDS = ["http", "tls", "tcp", "ip", "wifi"] as const;
export type LayerId = (typeof LAYER_IDS)[number];

/**
 * Bytes each wrapper adds. All are the smallest sizes the standards allow.
 * TLS 1.3 (RFC 8446): a 5-byte record header, then 1 byte for the hidden content type and a 16-byte tag after the data.
 * TCP (RFC 9293) and IPv4 (RFC 791): 20-byte headers with no options.
 * Wi-Fi (IEEE 802.11): a 24-byte data frame header and a 4-byte frame check sequence at the end.
 */
export const WRAPPERS: Readonly<Record<Exclude<LayerId, "http">, { header: number; trailer: number }>> = {
  tls: { header: 5, trailer: 17 },
  tcp: { header: 20, trailer: 0 },
  ip: { header: 20, trailer: 0 },
  wifi: { header: 24, trailer: 4 },
};

/** The phone's port for this connection, from the dynamic range 49152 to 65535 (RFC 6335). */
export const PHONE_PORT = 51234;
/** Hardware addresses from the block RFC 7042 reserves for documentation. */
export const PHONE_MAC = "00:00:5e:00:53:23";
export const ROUTER_MAC = "00:00:5e:00:53:01";
/** The starting TTL that IANA recommends. */
export const START_TTL = 64;

/** The shortest request HTTP/1.1 allows: a request line, the Host header, and a blank line. */
export const REQUEST = `GET ${TRIP.path} HTTP/1.1\r\nHost: ${TRIP.host}\r\n\r\n`;
export const REQUEST_BYTES = new TextEncoder().encode(REQUEST).length;

export type Layer = {
  id: LayerId;
  header: number;
  trailer: number;
  /** Bytes of this layer and everything inside it. */
  size: number;
};

/** Wraps a payload in every layer, inside out. `layers[i].size` is what layer i hands to the layer below it. */
export function encapsulate(payloadBytes: number): readonly Layer[] {
  const out: Layer[] = [{ id: "http", header: 0, trailer: 0, size: payloadBytes }];
  for (const id of LAYER_IDS.slice(1) as Exclude<LayerId, "http">[]) {
    const { header, trailer } = WRAPPERS[id];
    out.push({ id, header, trailer, size: out.at(-1)!.size + header + trailer });
  }
  return out;
}

export type FieldKey =
  | "method"
  | "path"
  | "host"
  | "tlsType"
  | "tlsLength"
  | "tlsTag"
  | "srcPort"
  | "dstPort"
  | "srcIp"
  | "dstIp"
  | "ttl"
  | "protocol"
  | "ipLength"
  | "dstMac"
  | "srcMac"
  | "fcs";

export type Field = { key: FieldKey; value: string };

/** The fields a student can read in each layer's label, with the values for the trip's request. */
export function fieldsOf(layers: readonly Layer[]): Readonly<Record<LayerId, readonly Field[]>> {
  const size = (id: LayerId) => layers.find((l) => l.id === id)!.size;
  return {
    http: [
      { key: "method", value: "GET" },
      { key: "path", value: TRIP.path },
      { key: "host", value: TRIP.host },
    ],
    tls: [
      { key: "tlsType", value: "23" },
      { key: "tlsLength", value: String(size("tls") - WRAPPERS.tls.header) },
      { key: "tlsTag", value: "16 B" },
    ],
    tcp: [
      { key: "srcPort", value: String(PHONE_PORT) },
      { key: "dstPort", value: String(TRIP.serverPort) },
    ],
    ip: [
      { key: "srcIp", value: TRIP.phoneIp },
      { key: "dstIp", value: TRIP.serverIp },
      { key: "ttl", value: String(START_TTL) },
      { key: "protocol", value: "6" },
      { key: "ipLength", value: String(size("ip")) },
    ],
    wifi: [
      { key: "dstMac", value: ROUTER_MAC },
      { key: "srcMac", value: PHONE_MAC },
      { key: "fcs", value: "4 B" },
    ],
  };
}

/** What someone on the way sees of the request once TLS has encrypted it: bytes that look random. */
export function scramble(text: string, seed = 7): string {
  const glyphs = "0123456789abcdef";
  let s = seed;
  return [...text]
    .map((c) => {
      if (c === "\r") return "";
      if (c === "\n") return "\n";
      s = (s * 1103515245 + 12345) & 0x7fffffff;
      return glyphs[(s >>> 16) % 16];
    })
    .join("");
}
