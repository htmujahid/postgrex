export const listCollations = `
SELECT n.nspname AS schema,
       c.collname AS name,
       pg_get_userbyid(c.collowner) AS owner,
       CASE c.collprovider
         WHEN 'd' THEN 'default'
         WHEN 'c' THEN 'libc'
         WHEN 'i' THEN 'icu'
         WHEN 'b' THEN 'builtin'
       END AS provider,
       COALESCE(c.colllocale, c.collcollate) AS locale,
       c.collisdeterministic AS deterministic,
       obj_description(c.oid, 'pg_collation') AS comment
  FROM pg_collation c
  JOIN pg_namespace n ON n.oid = c.collnamespace
 WHERE n.nspname = $1
 ORDER BY c.collname
`

export const listCollationNames = `
SELECT n.nspname || '.' || c.collname AS name
  FROM pg_collation c
  JOIN pg_namespace n ON n.oid = c.collnamespace
 ORDER BY n.nspname <> 'pg_catalog', 1
 LIMIT 500
`
