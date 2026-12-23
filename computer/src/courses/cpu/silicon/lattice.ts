/**
 * A small block of silicon's diamond crystal. Every atom bonds to 4 neighbors at the corners of a tetrahedron.
 * Lengths are in units of the cubic cell's edge, 0.543 nm for silicon. x runs from the battery's − side to its + side.
 */
export type Vec = readonly [number, number, number];

/** Two atoms that share a pair of electrons. A bond whose `b` is null leads to an atom outside the block. */
export type Bond = { readonly a: number; readonly b: number | null; readonly from: Vec; readonly to: Vec };

export type Lattice = {
  readonly atoms: readonly Vec[];
  readonly bonds: readonly Bond[];
  readonly size: Vec;
};

export const CELLS: Vec = [3, 1.25, 1];
export const BOND_LENGTH = Math.sqrt(3) / 4;
const EPS = 1e-6;

const FCC: readonly Vec[] = [
  [0, 0, 0],
  [0, 0.5, 0.5],
  [0.5, 0, 0.5],
  [0.5, 0.5, 0],
];
/** From an atom on the first sublattice to its 4 neighbors. Atoms on the second sublattice point the other way. */
const TETRA: readonly Vec[] = [
  [0.25, 0.25, 0.25],
  [0.25, -0.25, -0.25],
  [-0.25, 0.25, -0.25],
  [-0.25, -0.25, 0.25],
];

const key = ([x, y, z]: Vec) => `${Math.round(x * 8)},${Math.round(y * 8)},${Math.round(z * 8)}`;
const add = (p: Vec, d: Vec, s = 1): Vec => [p[0] + s * d[0], p[1] + s * d[1], p[2] + s * d[2]];
const inside = (p: Vec, size: Vec) => p.every((v, i) => v > -EPS && v < size[i]! + EPS);

export function diamond(size: Vec = CELLS): Lattice {
  const sites: { at: Vec; sign: 1 | -1 }[] = [];
  for (let i = -1; i <= Math.ceil(size[0]); i++)
    for (let j = -1; j <= Math.ceil(size[1]); j++)
      for (let k = -1; k <= Math.ceil(size[2]); k++)
        for (const f of FCC) {
          const a = add(f, [i, j, k]);
          for (const [at, sign] of [
            [a, 1],
            [add(a, [0.25, 0.25, 0.25]), -1],
          ] as const)
            if (inside(at, size)) sites.push({ at, sign });
        }

  /** Drop atoms that would hang on by one bond, which makes the block's corners read as loose spikes. */
  let kept = sites;
  for (;;) {
    const here = new Set(kept.map((s) => key(s.at)));
    const next = kept.filter((s) => TETRA.filter((d) => here.has(key(add(s.at, d, s.sign)))).length >= 2);
    if (next.length === kept.length) break;
    kept = next;
  }

  const atoms = kept.map((s) => s.at);
  const index = new Map(atoms.map((at, i) => [key(at), i]));
  const bonds: Bond[] = [];
  kept.forEach((s, a) => {
    for (const d of TETRA) {
      const to = add(s.at, d, s.sign);
      const b = index.get(key(to));
      if (b === undefined) bonds.push({ a, b: null, from: s.at, to });
      else if (b > a) bonds.push({ a, b, from: s.at, to });
    }
  });
  return { atoms, bonds, size };
}

export const LATTICE = diamond();

const centerOf = (b: Bond): Vec => [(b.from[0] + b.to[0]) / 2, (b.from[1] + b.to[1]) / 2, (b.from[2] + b.to[2]) / 2];
const dist = (p: Vec, q: Vec) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
export const BOND_CENTERS: readonly Vec[] = LATTICE.bonds.map(centerOf);

/** The atom nearest to `p`. */
function nearestAtom(p: Vec): number {
  let best = 0;
  LATTICE.atoms.forEach((at, i) => {
    if (dist(at, p) < dist(LATTICE.atoms[best]!, p)) best = i;
  });
  return best;
}

/** The atoms a dopant replaces: one near each end and one in the middle, at different heights. */
export const DOPANT_SITES: readonly number[] = (
  [
    [0.5, 0.5, 0.75],
    [1.5, 0.75, 0.5],
    [2.5, 0.5, 0.75],
  ] as const
).map(nearestAtom);

/** Bonds whose both atoms are in the block. Holes move only along these. */
const INNER = LATTICE.bonds.flatMap((b, i) => (b.b === null ? [] : [i]));
const NEIGHBORS: readonly (readonly number[])[] = LATTICE.bonds.map((bond, i) =>
  bond.b === null ? [] : INNER.filter((j) => j !== i && [LATTICE.bonds[j]!.a, LATTICE.bonds[j]!.b].some((n) => n === bond.a || n === bond.b)),
);

/**
 * A bond with one of its 2 electrons missing. `slot` says which: 0 is the one nearer the bond's `from` end.
 * `from` is the bond it was on before its last hop, or null when it has not hopped or jumped across the block.
 * `hop` counts hops, so a view can tell a new hop from an old one.
 */
export type Hole = { readonly bond: number; readonly slot: 0 | 1; readonly from: number | null; readonly hop: number };

/** The slot of `bond` nearer to atom `atom`. */
const slotNear = (bond: number, atom: number): 0 | 1 => (LATTICE.bonds[bond]!.a === atom ? 0 : 1);

/** Each boron atom has only 3 valence electrons, so one of its 4 bonds starts an electron short, on the boron's side. */
export const START_HOLES: readonly Hole[] = DOPANT_SITES.map((site) => {
  const bond = INNER.find((i) => LATTICE.bonds[i]!.a === site || LATTICE.bonds[i]!.b === site)!;
  return { bond, slot: slotNear(bond, site), from: null, hop: 0 };
});

/** The inner bond nearest to the block's + end, at the same height and depth as `bond`. */
function farEnd(bond: number): number {
  const [, y, z] = BOND_CENTERS[bond]!;
  const target: Vec = [LATTICE.size[0], y, z];
  return INNER.reduce((best, i) => (dist(BOND_CENTERS[i]!, target) < dist(BOND_CENTERS[best]!, target) ? i : best));
}

/**
 * One tick: a neighboring electron hops into each hole, so each hole moves to that neighbor's bond.
 * With no battery the neighbor is random. With the battery, electrons hop toward the + side, so holes move
 * toward the − side, and a hole that reaches the − end comes back in at the + end, as the battery's current would.
 */
export function hop(holes: readonly Hole[], battery: boolean, random: () => number = Math.random): readonly Hole[] {
  const taken = new Set(holes.map((h) => h.bond));
  return holes.map((h) => {
    const here = BOND_CENTERS[h.bond]![0];
    const options = NEIGHBORS[h.bond]!.filter((j) => !taken.has(j) && (!battery || BOND_CENTERS[j]![0] < here - EPS));
    if (options.length === 0) {
      if (!battery) return h;
      const back = farEnd(h.bond);
      if (taken.has(back)) return h;
      taken.delete(h.bond);
      taken.add(back);
      return { bond: back, slot: 0, from: null, hop: h.hop + 1 };
    }
    const next = options[Math.floor(random() * options.length)]!;
    taken.delete(h.bond);
    taken.add(next);
    /** The electron that fills the hole comes from the side of `next` that touches the shared atom. */
    const { a, b } = LATTICE.bonds[h.bond]!;
    const shared = a === LATTICE.bonds[next]!.a || a === LATTICE.bonds[next]!.b ? a : b!;
    return { bond: next, slot: slotNear(next, shared), from: h.bond, hop: h.hop + 1 };
  });
}
