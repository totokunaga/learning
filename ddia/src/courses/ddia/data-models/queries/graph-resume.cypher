MATCH (p:Person {id: 'lucy'})-[:WORKED_AT|STUDIED_AT]->(org)
RETURN p, org
