import { terms as foundations } from "./courses/ddia/terms/foundations";
import { terms as distributed } from "./courses/ddia/terms/distributed";
import { terms as derived } from "./courses/ddia/terms/derived";

/** Definitions for terms a lesson uses before any lesson has explained them. Show one with `<Term def={GLOSSARY.x}>`. */
export const GLOSSARY = { ...foundations, ...distributed, ...derived };
