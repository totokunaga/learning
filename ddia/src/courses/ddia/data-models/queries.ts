import type { ModelId, QueryId } from "./models";
import relationalResume from "./queries/relational-resume.sql?raw";
import relationalAcme from "./queries/relational-acme.sql?raw";
import relationalEmigrants from "./queries/relational-emigrants.sql?raw";
import documentResume from "./queries/document-resume.mongo?raw";
import documentAcme from "./queries/document-acme.mongo?raw";
import documentEmigrants from "./queries/document-emigrants.mongo?raw";
import graphResume from "./queries/graph-resume.cypher?raw";
import graphAcme from "./queries/graph-acme.cypher?raw";
import graphEmigrants from "./queries/graph-emigrants.cypher?raw";

/** The query a developer writes for each question: SQL, MongoDB's JavaScript API, and Cypher. Code, so not translated. */
export const QUERY_TEXT: Record<ModelId, Record<QueryId, string>> = {
  relational: { resume: relationalResume, acme: relationalAcme, emigrants: relationalEmigrants },
  document: { resume: documentResume, acme: documentAcme, emigrants: documentEmigrants },
  graph: { resume: graphResume, acme: graphAcme, emigrants: graphEmigrants },
};

export const queryLines = (m: ModelId, q: QueryId) => QUERY_TEXT[m][q].trim().split("\n").length;
