SELECT people.name FROM orgs
  JOIN jobs ON jobs.org_id = orgs.id
  JOIN people ON people.id = jobs.person_id
  WHERE orgs.name = 'Acme';
