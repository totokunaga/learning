import type { Bi } from "../../../i18n";
import { terms as consensus } from "../consensus/terms";
import { terms as batch } from "../batch/terms";
import { terms as streams } from "../streams/terms";
import { terms as future } from "../future/terms";

/** Glossary entries owned by the derived lessons. Merged into `GLOSSARY` in `src/glossary.ts`. */
export const terms = { ...consensus, ...batch, ...streams, ...future } satisfies Record<string, Bi>;
