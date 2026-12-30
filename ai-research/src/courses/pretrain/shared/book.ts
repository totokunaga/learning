import { BOOK } from "../../nlp/shared/corpus";
import { encode } from "./tinyLm";

/**
 * The text of the small training runs in this phase: the first six chapters of "Alice's Adventures in Wonderland",
 * in lower case, with every letter the tiny model does not know turned into a space. The runs read English in both
 * languages of the course, because the model reads letters, and Japanese has thousands of them.
 */
const letters = BOOK.en
  .toLowerCase()
  .replace(/[^ '!,.?a-z]/g, " ")
  .replace(/\s+/g, " ");

const all = encode(letters);
/** The first 90% is for training. */
export const TRAIN = all.subarray(0, Math.floor(all.length * 0.9));
/** The last 10% is never trained on. It measures validation loss. */
export const VALID = all.subarray(Math.floor(all.length * 0.9));
