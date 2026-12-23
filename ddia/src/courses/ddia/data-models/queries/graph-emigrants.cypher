MATCH (p:Person)-[:BORN_IN]->()-[:WITHIN*0..]->(:Place {name: 'United States'}),
      (p)-[:LIVES_IN]->()-[:WITHIN*0..]->(:Place {name: 'Europe'})
RETURN p.name
