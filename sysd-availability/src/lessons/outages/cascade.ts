/**
 * What each part needs to work. Every group must have at least one working member,
 * so `[["db"], ["web-a", "web-b"]]` means "the database, and web A or web B".
 */
export type Needs<Id extends string> = readonly (readonly Id[])[];

export type Graph<Id extends string> = Readonly<Record<Id, Needs<Id>>>;

/**
 * The broken parts, then each wave of parts that stop working because of the waves before it.
 * A part that needs nothing broken never appears.
 */
export function cascade<Id extends string>(graph: Graph<Id>, broken: Iterable<Id>): readonly (readonly Id[])[] {
  const ids = Object.keys(graph) as Id[];
  const start = new Set(broken);
  const first = ids.filter((id) => start.has(id));
  if (first.length === 0) return [];
  const down = new Set<Id>(first);
  const waves: Id[][] = [first];
  for (;;) {
    const next = ids.filter((id) => !down.has(id) && graph[id].some((group) => group.every((g) => down.has(g))));
    if (next.length === 0) return waves;
    next.forEach((id) => down.add(id));
    waves.push(next);
  }
}

/** Each part that is not working, mapped to the wave in which it stopped. */
export function downAt<Id extends string>(graph: Graph<Id>, broken: Iterable<Id>): ReadonlyMap<Id, number> {
  return new Map(cascade(graph, broken).flatMap((wave, i) => wave.map((id) => [id, i] as const)));
}

/** The parts that take `target` down when they break alone. */
export function singlePointsOfFailure<Id extends string>(graph: Graph<Id>, target: Id): readonly Id[] {
  return (Object.keys(graph) as Id[]).filter((id) => id !== target && downAt(graph, [id]).has(target));
}
