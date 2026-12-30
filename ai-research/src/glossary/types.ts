import type { Bi } from "../i18n";

/** A term and its short definition. `home` is the hash of the page that explains it, `<phase>/<sub-lesson>`. */
export type Entry = { readonly term: Bi; readonly def: Bi; readonly home: string };
export type Terms = Readonly<Record<string, Entry>>;
