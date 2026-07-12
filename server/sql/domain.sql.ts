export const listDomains = `
SELECT n.nspname AS schema,
       t.typname AS name,
       format_type(t.typbasetype, t.typtypmod) AS "baseType",
       t.typnotnull AS "notNull",
       t.typdefault AS "default",
       ARRAY(SELECT pg_get_constraintdef(c.oid)
               FROM pg_constraint c
              WHERE c.contypid = t.oid)::text[] AS checks,
       pg_get_userbyid(t.typowner) AS owner,
       obj_description(t.oid, 'pg_type') AS comment
  FROM pg_type t
  JOIN pg_namespace n ON n.oid = t.typnamespace
 WHERE t.typtype = 'd'
   AND n.nspname = $1
 ORDER BY t.typname
`
