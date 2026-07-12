export const listIndexes = `
SELECT n.nspname AS schema,
       c.relname AS name,
       tn.nspname || '.' || t.relname AS "table",
       a.amname AS method,
       i.indisunique AS "unique",
       i.indisprimary AS "primary",
       pg_size_pretty(pg_relation_size(c.oid)) AS size,
       pg_get_indexdef(c.oid) AS definition
  FROM pg_index i
  JOIN pg_class c ON c.oid = i.indexrelid
  JOIN pg_namespace n ON n.oid = c.relnamespace
  JOIN pg_class t ON t.oid = i.indrelid
  JOIN pg_namespace tn ON tn.oid = t.relnamespace
  JOIN pg_am a ON a.oid = c.relam
 WHERE n.nspname = $1
 ORDER BY c.relname
`

export const listIndexTables = `
SELECT n.nspname || '.' || c.relname AS name
  FROM pg_class c
  JOIN pg_namespace n ON n.oid = c.relnamespace
 WHERE c.relkind IN ('r', 'p', 'm')
   AND n.nspname NOT LIKE 'pg\\_%'
   AND n.nspname <> 'information_schema'
 ORDER BY 1
`

export const listIndexMethods = `
SELECT amname AS name
  FROM pg_am
 WHERE amtype = 'i'
 ORDER BY amname
`
