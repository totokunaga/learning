import type { PhotoSpec } from "../types";
import { photos as consensus } from "../../courses/ddia/consensus/photos";
import { photos as batch } from "../../courses/ddia/batch/photos";
import { photos as streams } from "../../courses/ddia/streams/photos";
import { photos as future } from "../../courses/ddia/future/photos";

/** One list per lesson, so each lesson's author edits only its own file. */
export const photos = [...consensus, ...batch, ...streams, ...future] as const satisfies readonly PhotoSpec[];
