/** A matrix as rows of numbers. */
export type Mat = readonly (readonly number[])[];

/** Eigenvalues and eigenvectors of a symmetric matrix by Jacobi rotations, largest first. Fine for small matrices. */
export function symmetricEigen(m: Mat): { values: number[]; vectors: number[][] } {
  const n = m.length;
  const a = m.map((r) => [...r]);
  const v: number[][] = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)));
  for (let sweep = 0; sweep < 100; sweep++) {
    let off = 0;
    for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) off += a[p]![q]! ** 2;
    if (off < 1e-22) break;
    for (let p = 0; p < n; p++)
      for (let q = p + 1; q < n; q++) {
        if (Math.abs(a[p]![q]!) < 1e-300) continue;
        const theta = (a[q]![q]! - a[p]![p]!) / (2 * a[p]![q]!);
        const t = Math.sign(theta || 1) / (Math.abs(theta) + Math.sqrt(theta * theta + 1));
        const c = 1 / Math.sqrt(t * t + 1);
        const s = t * c;
        for (let k = 0; k < n; k++) {
          const [akp, akq] = [a[k]![p]!, a[k]![q]!];
          a[k]![p] = c * akp - s * akq;
          a[k]![q] = s * akp + c * akq;
        }
        for (let k = 0; k < n; k++) {
          const [apk, aqk] = [a[p]![k]!, a[q]![k]!];
          a[p]![k] = c * apk - s * aqk;
          a[q]![k] = s * apk + c * aqk;
        }
        for (let k = 0; k < n; k++) {
          const [vkp, vkq] = [v[k]![p]!, v[k]![q]!];
          v[k]![p] = c * vkp - s * vkq;
          v[k]![q] = s * vkp + c * vkq;
        }
      }
  }
  const order = Array.from({ length: n }, (_, i) => i).sort((i, j) => a[j]![j]! - a[i]![i]!);
  return { values: order.map((i) => a[i]![i]!), vectors: order.map((i) => v.map((row) => row[i]!)) };
}

/** The singular value decomposition M = Σ σᵢ uᵢ vᵢᵀ, from the eigenvectors of M·Mᵀ. M has no more rows than columns. */
export function svd(m: Mat): { sigma: number[]; u: number[][]; v: number[][] } {
  const rows = m.length;
  const cols = m[0]!.length;
  const gram = Array.from({ length: rows }, (_, i) => Array.from({ length: rows }, (_, j) => m[i]!.reduce((s, x, k) => s + x * m[j]![k]!, 0)));
  const { values, vectors } = symmetricEigen(gram);
  const sigma = values.map((l) => Math.sqrt(Math.max(0, l)));
  const v = vectors.map((u, i) => Array.from({ length: cols }, (_, c) => (sigma[i]! > 1e-12 ? u.reduce((s, x, r) => s + x * m[r]![c]!, 0) / sigma[i]! : 0)));
  return { sigma, u: vectors, v };
}

/**
 * The best rank-r copy of M, as the product of a tall matrix B (rows × r) and a wide one A (r × columns), as LoRA
 * writes it. `kept` is the share of M's squared size that the copy holds.
 */
export function lowRank(m: Mat, r: number) {
  const { sigma, u, v } = svd(m);
  const B = m.map((_, i) => Array.from({ length: r }, (_, k) => u[k]![i]! * sigma[k]!));
  const A = Array.from({ length: r }, (_, k) => [...v[k]!]);
  const product = m.map((_, i) => m[0]!.map((_, j) => B[i]!.reduce((s, b, k) => s + b * A[k]![j]!, 0)));
  const total = sigma.reduce((s, x) => s + x * x, 0);
  const kept = total ? sigma.slice(0, r).reduce((s, x) => s + x * x, 0) / total : 1;
  return { B, A, product, sigma, kept };
}

/** How many numbers a d × k update needs: all of them, or two thin matrices of rank r. */
export const fullCount = (d: number, k: number) => d * k;
export const loraCount = (d: number, k: number, r: number) => r * (d + k);
