import type { Side } from "./handshake";

/** A simplified TLS 1.3 handshake (RFC 8446, section 2), one message or check per step. */
export type TlsStepId = "client-hello" | "server-hello" | "server-proof" | "check" | "finished" | "data";

export type TlsStep = {
  readonly id: TlsStepId;
  /** Who sends a message in this step. Null when one side only works on its own. */
  readonly from: Side | null;
  /** Message names as they appear in RFC 8446. */
  readonly messages: readonly string[];
  /** Whether an eavesdropper can read this step's message. */
  readonly encrypted: boolean;
};

export const TLS_STEPS: readonly TlsStep[] = [
  { id: "client-hello", from: "phone", messages: ["ClientHello"], encrypted: false },
  { id: "server-hello", from: "server", messages: ["ServerHello"], encrypted: false },
  { id: "server-proof", from: "server", messages: ["Certificate", "Finished"], encrypted: true },
  { id: "check", from: null, messages: [], encrypted: true },
  { id: "finished", from: "phone", messages: ["Finished"], encrypted: true },
  { id: "data", from: "phone", messages: ["Application Data"], encrypted: true },
];

/**
 * A toy Diffie-Hellman key agreement with tiny numbers, the textbook example with p = 23 and g = 5.
 * Real TLS 1.3 usually uses X25519, whose numbers are about 77 digits long.
 */
export const DH = { p: 23, g: 5, serverSecret: 3 } as const;

/** base^exp mod m, by repeated squaring. */
export function powMod(base: number, exp: number, m: number): number {
  let result = 1;
  let b = base % m;
  for (let e = exp; e > 0; e = Math.floor(e / 2)) {
    if (e % 2 === 1) result = (result * b) % m;
    b = (b * b) % m;
  }
  return result;
}

export type KeyAgreement = {
  /** What the phone sends in ClientHello. Anyone can see it. */
  readonly phonePublic: number;
  /** What the server sends in ServerHello. Anyone can see it. */
  readonly serverPublic: number;
  /** What each side computes from its own secret and the other's public number. */
  readonly phoneKey: number;
  readonly serverKey: number;
};

export function agree(phoneSecret: number, serverSecret: number = DH.serverSecret): KeyAgreement {
  const { p, g } = DH;
  const phonePublic = powMod(g, phoneSecret, p);
  const serverPublic = powMod(g, serverSecret, p);
  return {
    phonePublic,
    serverPublic,
    phoneKey: powMod(serverPublic, phoneSecret, p),
    serverKey: powMod(phonePublic, serverSecret, p),
  };
}

/**
 * A toy stream cipher for the demo. It mixes each byte with a number made from the key and the byte's position.
 * It is easy to break. Real TLS uses AES-GCM or ChaCha20-Poly1305.
 */
export function toyCipher(bytes: Uint8Array, key: number): Uint8Array {
  let state = (key * 2654435761) >>> 0;
  return bytes.map((b) => {
    state = (Math.imul(state, 1103515245) + 12345) >>> 0;
    return b ^ (state >>> 24);
  });
}

export const hex = (b: number) => b.toString(16).padStart(2, "0");
