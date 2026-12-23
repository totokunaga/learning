import type { PhotoSpec } from "../types";
import { photos as replication } from "../../courses/ddia/replication/photos";
import { photos as partitioning } from "../../courses/ddia/partitioning/photos";
import { photos as transactions } from "../../courses/ddia/transactions/photos";
import { photos as faults } from "../../courses/ddia/faults/photos";

/** One list per lesson, so each lesson's author edits only its own file. */
export const photos = [...replication, ...partitioning, ...transactions, ...faults] as const satisfies readonly PhotoSpec[];
