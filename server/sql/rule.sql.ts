export const listRules = `
SELECT n.nspname AS schema,
       c.relname AS "table",
       r.rulename AS name,
       CASE r.ev_type
         WHEN '1' THEN 'SELECT'
         WHEN '2' THEN 'UPDATE'
         WHEN '3' THEN 'INSERT'
         WHEN '4' THEN 'DELETE'
       END AS event,
       r.is_instead AS instead,
       pg_get_ruledef(r.oid, true) AS definition
  FROM pg_rewrite r
  JOIN pg_class c ON c.oid = r.ev_class
  JOIN pg_namespace n ON n.oid = c.relnamespace
 WHERE r.rulename <> '_RETURN'
   AND n.nspname = $1
 ORDER BY c.relname, r.rulename
`

export const listRuleTables = `
SELECT n.nspname || '.' || c.relname AS name
  FROM pg_class c
  JOIN pg_namespace n ON n.oid = c.relnamespace
 WHERE c.relkind IN ('r', 'p', 'v')
   AND n.nspname NOT LIKE 'pg\\_%'
   AND n.nspname <> 'information_schema'
 ORDER BY 1
`
