MATCH (p:Person)-[:WORKED_AT]->(:Org {name: 'Acme'})
RETURN p.name
