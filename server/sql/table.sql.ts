export const listTables = `
SELECT n.nspname AS schema,
       c.relname AS name,
       pg_get_userbyid(c.relowner) AS owner,
       CASE c.relkind WHEN 'r' THEN 'table' WHEN 'p' THEN 'partitioned' END AS kind,
       GREATEST(c.reltuples, 0)::bigint AS "rowEstimate",
       pg_size_pretty(pg_table_size(c.oid)) AS size,
       obj_description(c.oid, 'pg_class') AS comment
  FROM pg_class c
  JOIN pg_namespace n ON n.oid = c.relnamespace
 WHERE c.relkind IN ('r', 'p')
   AND n.nspname = $1
 ORDER BY c.relname
`

export const listColumnTypes = `
SELECT format_type(t.oid, NULL) AS name,
       CASE
         WHEN n.nspname = 'pg_catalog' THEN 'base'
         WHEN t.typtype = 'e' THEN 'enum'
         WHEN t.typtype = 'c' THEN 'composite'
         WHEN t.typtype = 'd' THEN 'domain'
         WHEN t.typtype IN ('r', 'm') THEN 'range'
         ELSE 'custom'
       END AS "group"
  FROM pg_type t
  JOIN pg_namespace n ON n.oid = t.typnamespace
  LEFT JOIN pg_class c ON c.oid = t.typrelid
 WHERE t.typname NOT LIKE '\\_%'
   AND (t.typtype IN ('b', 'e', 'd', 'r', 'm')
        OR (t.typtype = 'c' AND c.relkind = 'c'))
   AND (n.nspname = 'pg_catalog'
        OR (n.nspname NOT LIKE 'pg\\_%' AND n.nspname <> 'information_schema'))
 ORDER BY "group" <> 'base', name
`
