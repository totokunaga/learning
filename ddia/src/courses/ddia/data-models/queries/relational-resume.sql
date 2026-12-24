SELECT * FROM people WHERE id = 'lucy';
SELECT orgs.name FROM jobs
  JOIN orgs ON orgs.id = jobs.org_id
  WHERE jobs.person_id = 'lucy';
SELECT orgs.name FROM studies
  JOIN orgs ON orgs.id = studies.org_id
  WHERE studies.person_id = 'lucy';
