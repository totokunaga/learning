/** A small engine for backpropagation on matrices. Enough to train the toy models of this phase. */
export type Node = { readonly r: number; readonly c: number; readonly v: Float64Array; readonly g: Float64Array; back: () => void };

export class Tape {
  private readonly nodes: Node[] = [];

  private make(r: number, c: number, v = new Float64Array(r * c)): Node {
    const n: Node = { r, c, v, g: new Float64Array(r * c), back: () => {} };
    this.nodes.push(n);
    return n;
  }

  /** Runs every step backwards, starting from a slope of 1 for `loss`. */
  backward(loss: Node) {
    loss.g[0] = 1;
    for (let i = this.nodes.length - 1; i >= 0; i--) this.nodes[i]!.back();
  }

  matmul(a: Node, b: Node): Node {
    const out = this.make(a.r, b.c);
    for (let i = 0; i < a.r; i++)
      for (let k = 0; k < a.c; k++) {
        const x = a.v[i * a.c + k]!;
        if (x) for (let j = 0; j < b.c; j++) out.v[i * b.c + j]! += x * b.v[k * b.c + j]!;
      }
    out.back = () => {
      for (let i = 0; i < a.r; i++)
        for (let k = 0; k < a.c; k++) {
          let s = 0;
          const x = a.v[i * a.c + k]!;
          for (let j = 0; j < b.c; j++) {
            const g = out.g[i * b.c + j]!;
            s += g * b.v[k * b.c + j]!;
            b.g[k * b.c + j]! += g * x;
          }
          a.g[i * a.c + k]! += s;
        }
    };
    return out;
  }

  transpose(a: Node): Node {
    const out = this.make(a.c, a.r);
    for (let i = 0; i < a.r; i++) for (let j = 0; j < a.c; j++) out.v[j * a.r + i] = a.v[i * a.c + j]!;
    out.back = () => {
      for (let i = 0; i < a.r; i++) for (let j = 0; j < a.c; j++) a.g[i * a.c + j]! += out.g[j * a.r + i]!;
    };
    return out;
  }

  /** `b` has the same shape as `a`, or one row that is added to every row. */
  add(a: Node, b: Node): Node {
    const out = this.make(a.r, a.c);
    const one = b.r === 1 && a.r > 1;
    for (let i = 0; i < out.v.length; i++) out.v[i] = a.v[i]! + b.v[one ? i % a.c : i]!;
    out.back = () => {
      for (let i = 0; i < out.g.length; i++) {
        a.g[i]! += out.g[i]!;
        b.g[one ? i % a.c : i]! += out.g[i]!;
      }
    };
    return out;
  }

  /** Multiplies every row of `a` by the matching number of the column `b`. */
  scaleRows(a: Node, b: Node): Node {
    const out = this.make(a.r, a.c);
    for (let i = 0; i < out.v.length; i++) out.v[i] = a.v[i]! * b.v[Math.floor(i / a.c)]!;
    out.back = () => {
      for (let i = 0; i < out.g.length; i++) {
        const row = Math.floor(i / a.c);
        a.g[i]! += out.g[i]! * b.v[row]!;
        b.g[row]! += out.g[i]! * a.v[i]!;
      }
    };
    return out;
  }

  /** Applies `f` to every number. `slope` gets the input. */
  map(a: Node, f: (x: number) => number, slope: (x: number) => number): Node {
    const out = this.make(a.r, a.c, a.v.map(f));
    out.back = () => {
      for (let i = 0; i < out.g.length; i++) a.g[i]! += out.g[i]! * slope(a.v[i]!);
    };
    return out;
  }

  /** The given rows of a table, such as the embeddings of some tokens. */
  rows(a: Node, ids: readonly number[]): Node {
    const out = this.make(ids.length, a.c);
    ids.forEach((id, i) => out.v.set(a.v.subarray(id * a.c, (id + 1) * a.c), i * a.c));
    out.back = () => ids.forEach((id, i) => {
      for (let j = 0; j < a.c; j++) a.g[id * a.c + j]! += out.g[i * a.c + j]!;
    });
    return out;
  }

  /** Columns from `from` up to `to`. */
  cols(a: Node, from: number, to: number): Node {
    const w = to - from;
    const out = this.make(a.r, w);
    for (let i = 0; i < a.r; i++) for (let j = 0; j < w; j++) out.v[i * w + j] = a.v[i * a.c + from + j]!;
    out.back = () => {
      for (let i = 0; i < a.r; i++) for (let j = 0; j < w; j++) a.g[i * a.c + from + j]! += out.g[i * w + j]!;
    };
    return out;
  }

  joinCols(parts: readonly Node[]): Node {
    const c = parts.reduce((s, p) => s + p.c, 0);
    const out = this.make(parts[0]!.r, c);
    const each = (f: (p: Node, from: number) => void) => {
      let at = 0;
      for (const p of parts) {
        f(p, at);
        at += p.c;
      }
    };
    each((p, at) => {
      for (let i = 0; i < p.r; i++) for (let j = 0; j < p.c; j++) out.v[i * c + at + j] = p.v[i * p.c + j]!;
    });
    out.back = () => each((p, at) => {
      for (let i = 0; i < p.r; i++) for (let j = 0; j < p.c; j++) p.g[i * p.c + j]! += out.g[i * c + at + j]!;
    });
    return out;
  }

  /** Softmax over each row. A cell where `keep` is false gets a weight of 0. */
  softmax(a: Node, keep: (row: number, col: number) => boolean = () => true): Node {
    const out = this.make(a.r, a.c);
    for (let i = 0; i < a.r; i++) {
      let max = -Infinity;
      for (let j = 0; j < a.c; j++) if (keep(i, j)) max = Math.max(max, a.v[i * a.c + j]!);
      let z = 0;
      for (let j = 0; j < a.c; j++) if (keep(i, j)) z += out.v[i * a.c + j] = Math.exp(a.v[i * a.c + j]! - max);
      for (let j = 0; j < a.c; j++) out.v[i * a.c + j]! /= z;
    }
    out.back = () => {
      for (let i = 0; i < a.r; i++) {
        let s = 0;
        for (let j = 0; j < a.c; j++) s += out.g[i * a.c + j]! * out.v[i * a.c + j]!;
        for (let j = 0; j < a.c; j++) a.g[i * a.c + j]! += out.v[i * a.c + j]! * (out.g[i * a.c + j]! - s);
      }
    };
    return out;
  }

  /** Layer normalization of each row, with a learned gain and bias. */
  norm(a: Node, gain: Node, bias: Node): Node {
    const out = this.make(a.r, a.c);
    const unit = new Float64Array(a.v.length);
    const size = new Float64Array(a.r);
    for (let i = 0; i < a.r; i++) {
      let m = 0;
      for (let j = 0; j < a.c; j++) m += a.v[i * a.c + j]! / a.c;
      let s = 0;
      for (let j = 0; j < a.c; j++) s += (a.v[i * a.c + j]! - m) ** 2 / a.c;
      size[i] = Math.sqrt(s + 1e-5);
      for (let j = 0; j < a.c; j++) {
        unit[i * a.c + j] = (a.v[i * a.c + j]! - m) / size[i]!;
        out.v[i * a.c + j] = unit[i * a.c + j]! * gain.v[j]! + bias.v[j]!;
      }
    }
    out.back = () => {
      for (let i = 0; i < a.r; i++) {
        let [mean, along] = [0, 0];
        for (let j = 0; j < a.c; j++) {
          const g = out.g[i * a.c + j]!;
          gain.g[j]! += g * unit[i * a.c + j]!;
          bias.g[j]! += g;
          mean += (g * gain.v[j]!) / a.c;
          along += (g * gain.v[j]! * unit[i * a.c + j]!) / a.c;
        }
        for (let j = 0; j < a.c; j++) a.g[i * a.c + j]! += (out.g[i * a.c + j]! * gain.v[j]! - mean - unit[i * a.c + j]! * along) / size[i]!;
      }
    };
    return out;
  }

  /** The average cross-entropy of the rows, in nats. A target of -1 is skipped. */
  loss(logits: Node, targets: readonly number[]): Node {
    const out = this.make(1, 1);
    const p = new Float64Array(logits.v.length);
    const n = targets.filter((t) => t >= 0).length;
    targets.forEach((t, i) => {
      if (t < 0) return;
      let max = -Infinity;
      for (let j = 0; j < logits.c; j++) max = Math.max(max, logits.v[i * logits.c + j]!);
      let z = 0;
      for (let j = 0; j < logits.c; j++) z += p[i * logits.c + j] = Math.exp(logits.v[i * logits.c + j]! - max);
      for (let j = 0; j < logits.c; j++) p[i * logits.c + j]! /= z;
      out.v[0]! -= Math.log(p[i * logits.c + t]!) / n;
    });
    out.back = () => targets.forEach((t, i) => {
      if (t < 0) return;
      for (let j = 0; j < logits.c; j++) logits.g[i * logits.c + j]! += (out.g[0]! * (p[i * logits.c + j]! - (j === t ? 1 : 0))) / n;
    });
    return out;
  }
}

/** A table of weights that keeps its gradient between tapes. */
export const weights = (r: number, c: number, fill: (i: number) => number = () => 0): Node => ({ r, c, v: Float64Array.from({ length: r * c }, (_, i) => fill(i)), g: new Float64Array(r * c), back: () => {} });

/** Adam. Each call takes one step on every table and clears the gradients. `scale` multiplies the gradients, `slow` the rate. */
export function adam(params: readonly Node[], rate: number) {
  const state = params.map((p) => ({ m: new Float64Array(p.v.length), s: new Float64Array(p.v.length) }));
  let t = 0;
  return (scale = 1, slow = 1) => {
    t++;
    params.forEach((p, k) => {
      const { m, s } = state[k]!;
      for (let i = 0; i < p.v.length; i++) {
        const g = p.g[i]! * scale;
        m[i] = 0.9 * m[i]! + 0.1 * g;
        s[i] = 0.999 * s[i]! + 0.001 * g * g;
        p.v[i]! -= (rate * slow * (m[i]! / (1 - 0.9 ** t))) / (Math.sqrt(s[i]! / (1 - 0.999 ** t)) + 1e-8);
      }
      p.g.fill(0);
    });
  };
}
