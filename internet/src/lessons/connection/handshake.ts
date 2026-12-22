/** Sequence numbers are 32-bit and wrap around to 0 after 4,294,967,295 (RFC 9293). */
const SEQ_SPACE = 2 ** 32;

export type Side = "phone" | "server";

/** Connection states from RFC 9293, the ones a three-way handshake passes through. */
export type TcpState = "CLOSED" | "LISTEN" | "SYN-SENT" | "SYN-RECEIVED" | "ESTABLISHED";

export type Flag = "SYN" | "SYN-ACK" | "ACK";

export type Segment = {
  readonly from: Side;
  readonly flag: Flag;
  readonly seq: number;
  /** The next byte the sender expects from the other side. A plain SYN carries none. */
  readonly ack: number | null;
};

export type HandshakeStep = {
  /** The segment that just arrived, or null before anything is sent. */
  readonly segment: Segment | null;
  readonly phone: TcpState;
  readonly server: TcpState;
};

const next = (n: number) => (n + 1) % SEQ_SPACE;

/** The three-way handshake, one step per segment, given each side's initial sequence number. */
export function handshake(phoneIsn: number, serverIsn: number): readonly HandshakeStep[] {
  return [
    { segment: null, phone: "CLOSED", server: "LISTEN" },
    { segment: { from: "phone", flag: "SYN", seq: phoneIsn, ack: null }, phone: "SYN-SENT", server: "SYN-RECEIVED" },
    { segment: { from: "server", flag: "SYN-ACK", seq: serverIsn, ack: next(phoneIsn) }, phone: "ESTABLISHED", server: "SYN-RECEIVED" },
    { segment: { from: "phone", flag: "ACK", seq: next(phoneIsn), ack: next(serverIsn) }, phone: "ESTABLISHED", server: "ESTABLISHED" },
  ];
}

/** A random initial sequence number, as real TCP picks one (RFC 6528). */
export const randomIsn = (random: () => number = Math.random) => Math.floor(random() * SEQ_SPACE);

/** Three answers to "what ack comes next?": the right one and two near misses, in a fixed order. */
export function ackChoices(step: HandshakeStep, previous: HandshakeStep): readonly number[] | null {
  const seg = step.segment;
  if (!seg || seg.ack === null || !previous.segment) return null;
  const options = new Set([previous.segment.seq, seg.ack, seg.seq, next(seg.ack)]);
  return [...options].slice(0, 3).sort((a, b) => a - b);
}
