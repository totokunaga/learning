WITH RECURSIVE
  in_usa(id) AS (
    SELECT id FROM places WHERE name = 'United States'
    UNION
    SELECT places.id FROM places
      JOIN in_usa ON places.within = in_usa.id
  ),
  in_europe(id) AS (
    SELECT id FROM places WHERE name = 'Europe'
    UNION
    SELECT places.id FROM places
      JOIN in_europe ON places.within = in_europe.id
  )
SELECT people.name FROM people
  JOIN in_usa ON people.born_in = in_usa.id
  JOIN in_europe ON people.lives_in = in_europe.id;
