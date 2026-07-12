export const listViews = `
SELECT n.nspname AS schema,
       c.relname AS name,
       pg_get_userbyid(c.relowner) AS owner,
       obj_description(c.oid, 'pg_class') AS comment,
       COALESCE((SELECT split_part(o, '=', 2)::boolean
                   FROM unnest(c.reloptions) o
                  WHERE o LIKE 'security_invoker=%'
                  LIMIT 1), false) AS "securityInvoker",
       pg_get_viewdef(c.oid, true) AS definition
  FROM pg_class c
  JOIN pg_namespace n ON n.oid = c.relnamespace
 WHERE c.relkind = 'v'
   AND n.nspname = $1
 ORDER BY c.relname
`
