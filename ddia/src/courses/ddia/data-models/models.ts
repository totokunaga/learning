import { ENTRIES, ORG, ORGS, PEOPLE, PERSON, PLACE, PLACES, type OrgId, type PersonId, type PlaceId } from "./data";

/**
 * The same data as relational tables, as documents, and as a graph, with three questions asked of each.
 * Each run lists the records it touched in order, so the view can light them up, and counts the reads.
 */
export type ModelId = "relational" | "document" | "graph";
export const MODELS: readonly ModelId[] = ["relational", "document", "graph"];
export type QueryId = "resume" | "acme" | "emigrants";
export const QUERIES: readonly QueryId[] = ["resume", "acme", "emigrants"];

export type Table = "people" | "jobs" | "studies" | "orgs" | "places";
export const TABLES: readonly Table[] = ["people", "jobs", "studies", "orgs", "places"];

/** Ids of the things a view draws. Rows are `rel:<table>:<key>`, documents `doc:<id>`, vertices `v:<id>`, edges `e:<from>:<label>:<to>`. */
export type ItemId = string;

export type Run = {
  readonly people: readonly PersonId[];
  /** Every record touched, in order. Edges are lit too, but a graph read counts vertices, since edges live in their vertex's list. */
  readonly steps: readonly ItemId[];
  readonly reads: number;
  /** True when the query had to look at every person, so its cost grows with the whole dataset, not with the answer. */
  readonly scansAll: boolean;
};

// Relational: five tables, each row with a key. Jobs and studies refer to people and orgs by id.
export const ROWS: Record<Table, readonly string[]> = {
  people: PEOPLE.map((p) => p.id),
  jobs: ENTRIES.flatMap((e, i) => (e.role === "job" ? [String(i)] : [])),
  studies: ENTRIES.flatMap((e, i) => (e.role === "study" ? [String(i)] : [])),
  orgs: ORGS.map((o) => o.id),
  places: PLACES.map((p) => p.id),
};
const row = (t: Table, key: string) => `rel:${t}:${key}`;

// Documents: one per person, holding their jobs and studies, plus one per place for the place hierarchy.
export const DOCS: readonly ItemId[] = [...PEOPLE.map((p) => `doc:${p.id}`), ...PLACES.map((p) => `doc:${p.id}`)];

// Graph: a vertex for every person, org and place.
export type Label = "WORKED_AT" | "STUDIED_AT" | "BORN_IN" | "LIVES_IN" | "WITHIN";
export type Edge = { readonly from: string; readonly label: Label; readonly to: string };
export const EDGES: readonly Edge[] = [
  ...ENTRIES.map((e): Edge => ({ from: e.person, label: e.role === "job" ? "WORKED_AT" : "STUDIED_AT", to: e.org })),
  ...PEOPLE.flatMap((p): Edge[] => [
    { from: p.id, label: "BORN_IN", to: p.bornIn },
    { from: p.id, label: "LIVES_IN", to: p.livesIn },
  ]),
  ...PLACES.flatMap((p): Edge[] => (p.within ? [{ from: p.id, label: "WITHIN", to: p.within }] : [])),
];
export const edgeId = (e: Edge) => `e:${e.from}:${e.label}:${e.to}`;

class Trace {
  readonly steps: ItemId[] = [];
  reads = 0;
  touch(item: ItemId, counts = true) {
    this.steps.push(item);
    if (counts) this.reads++;
  }
}

const within = (place: PlaceId) => PLACES.filter((p) => p.within === place);
/** Places inside `root`, found one level at a time, like SQL's WITH RECURSIVE or Cypher's WITHIN*0.. */
function placesIn(root: PlaceId, visit: (p: PlaceId) => void): Set<PlaceId> {
  const found = new Set<PlaceId>([root]);
  visit(root);
  for (let frontier = [root]; frontier.length > 0; ) {
    const next = frontier.flatMap((p) => within(p).map((c) => c.id));
    for (const p of next) {
      found.add(p);
      visit(p);
    }
    frontier = next;
  }
  return found;
}

function relational(q: QueryId): Run {
  const tr = new Trace();
  if (q === "resume") {
    tr.touch(row("people", "lucy"));
    for (const table of ["jobs", "studies"] as const)
      for (const key of ROWS[table].filter((k) => ENTRIES[Number(k)]!.person === "lucy")) {
        tr.touch(row(table, key));
        tr.touch(row("orgs", ENTRIES[Number(key)]!.org));
      }
    return { people: ["lucy"], steps: tr.steps, reads: tr.reads, scansAll: false };
  }
  if (q === "acme") {
    tr.touch(row("orgs", "acme"));
    const people: PersonId[] = [];
    for (const key of ROWS.jobs.filter((k) => ENTRIES[Number(k)]!.org === "acme")) {
      tr.touch(row("jobs", key));
      const p = ENTRIES[Number(key)]!.person;
      tr.touch(row("people", p));
      people.push(p);
    }
    return { people, steps: tr.steps, reads: tr.reads, scansAll: false };
  }
  const inUsa = placesIn("usa", (p) => tr.touch(row("places", p)));
  const inEurope = placesIn("europe", (p) => tr.touch(row("places", p)));
  const bornUsa = PEOPLE.filter((p) => inUsa.has(p.bornIn));
  const livesEurope = PEOPLE.filter((p) => inEurope.has(p.livesIn));
  for (const p of [...bornUsa, ...livesEurope]) tr.touch(row("people", p.id));
  const people = bornUsa.filter((p) => livesEurope.includes(p)).map((p) => p.id);
  return { people, steps: tr.steps, reads: tr.reads, scansAll: false };
}

function document(q: QueryId): Run {
  const tr = new Trace();
  if (q === "resume") {
    tr.touch("doc:lucy");
    return { people: ["lucy"], steps: tr.steps, reads: tr.reads, scansAll: false };
  }
  if (q === "acme") {
    const people: PersonId[] = [];
    for (const p of PEOPLE) {
      tr.touch(`doc:${p.id}`);
      if (ENTRIES.some((e) => e.person === p.id && e.org === "acme")) people.push(p.id);
    }
    return { people, steps: tr.steps, reads: tr.reads, scansAll: true };
  }
  // The documents store place names, not the hierarchy, so the application climbs the place documents itself.
  const climbsTo = (from: PlaceId, goal: PlaceId) => {
    for (let at: PlaceId | null = from; at; at = PLACE.get(at)!.within) {
      tr.touch(`doc:${at}`);
      if (at === goal) return true;
    }
    return false;
  };
  const people: PersonId[] = [];
  for (const p of PEOPLE) {
    tr.touch(`doc:${p.id}`);
    if (climbsTo(p.bornIn, "usa") && climbsTo(p.livesIn, "europe")) people.push(p.id);
  }
  return { people, steps: tr.steps, reads: tr.reads, scansAll: true };
}

function graph(q: QueryId): Run {
  const tr = new Trace();
  const seen = new Set<string>();
  const vertex = (id: string) => {
    tr.touch(`v:${id}`, !seen.has(id));
    seen.add(id);
  };
  const follow = (e: Edge, toward: string) => {
    tr.touch(edgeId(e), false);
    vertex(toward);
  };
  if (q === "resume") {
    vertex("lucy");
    for (const e of EDGES.filter((e) => e.from === "lucy" && (e.label === "WORKED_AT" || e.label === "STUDIED_AT"))) follow(e, e.to);
    return { people: ["lucy"], steps: tr.steps, reads: tr.reads, scansAll: false };
  }
  if (q === "acme") {
    vertex("acme");
    const people: PersonId[] = [];
    for (const e of EDGES.filter((e) => e.to === "acme" && e.label === "WORKED_AT")) {
      follow(e, e.from);
      people.push(e.from as PersonId);
    }
    return { people, steps: tr.steps, reads: tr.reads, scansAll: false };
  }
  // Start at the two places and walk incoming WITHIN edges, then incoming BORN_IN or LIVES_IN edges.
  const reach = (root: PlaceId, label: Label) => {
    vertex(root);
    const out = new Set<PersonId>();
    for (let frontier: string[] = [root]; frontier.length > 0; ) {
      const next: string[] = [];
      for (const at of frontier)
        for (const e of EDGES.filter((e) => e.to === at)) {
          if (e.label === "WITHIN") {
            follow(e, e.from);
            next.push(e.from);
          } else if (e.label === label) {
            follow(e, e.from);
            out.add(e.from as PersonId);
          }
        }
      frontier = next;
    }
    return out;
  };
  const born = reach("usa", "BORN_IN");
  const lives = reach("europe", "LIVES_IN");
  const people = [...born].filter((p) => lives.has(p));
  return { people, steps: tr.steps, reads: tr.reads, scansAll: false };
}

export const run = (m: ModelId, q: QueryId): Run => ({ relational, document, graph })[m](q);

/** Records that hold the name of `org`. With ids, the name lives in one row. Documents copy it into every résumé. */
export function copiesOfName(m: ModelId, org: OrgId): number {
  if (m === "document") return new Set(ENTRIES.filter((e) => e.org === org).map((e) => e.person)).size;
  return ORG.has(org) ? 1 : 0;
}

export const personName = (p: PersonId) => PERSON.get(p)!.name;
