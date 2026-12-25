import { PHOTOS } from "../photos";
import type { Photo } from "../photos/types";
import type { Person } from "./people";

const logged = new Set<string>();

/**
 * The fetched portrait of `person`, or undefined when there is none to show. A portrait that is in the people manifest
 * but was not fetched is logged once and shown as missing, so a failed download never blanks a page. people.test.ts
 * and photos.test.ts fail on it instead.
 */
export function portraitOf(person: Person): Photo | undefined {
  if (!person.photo) return undefined;
  const photo = PHOTOS.get(person.photo);
  if (!photo && !logged.has(person.photo)) {
    logged.add(person.photo);
    console.error(`Portrait "${person.photo}" is in the people manifest but was not fetched. Run: bun run photos`);
  }
  return photo;
}
