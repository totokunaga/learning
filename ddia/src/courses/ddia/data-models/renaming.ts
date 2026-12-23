/**
 * Renaming an organization that many résumés mention (DDIA p. 33). Either every résumé holds a copy of the name,
 * or every résumé holds the organization's id and the name lives in one row.
 */
export type Storage = "copies" | "ids";

export type Rename = {
  /** Records the database has to rewrite. */
  readonly writes: number;
  /** Records still showing the old name, if the rename stops after `done` of its writes. */
  readonly stale: number;
};

export function rename(storage: Storage, resumes: number, done = Infinity): Rename {
  const writes = storage === "copies" ? resumes : 1;
  const finished = Math.min(writes, done);
  const stale = storage === "copies" ? resumes - finished : finished === 1 ? 0 : resumes;
  return { writes, stale };
}

export const RESUME_COUNTS = [10, 100, 1_000, 100_000, 1_000_000] as const;
