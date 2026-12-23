import type { Bi } from "../../../i18n";
import { terms as replication } from "../replication/terms";
import { terms as partitioning } from "../partitioning/terms";
import { terms as transactions } from "../transactions/terms";
import { terms as faults } from "../faults/terms";

/** Glossary entries owned by the distributed lessons. Merged into `GLOSSARY` in `src/glossary.ts`. */
export const terms = { ...replication, ...partitioning, ...transactions, ...faults } satisfies Record<string, Bi>;
