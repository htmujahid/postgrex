export const listTriggers = `
SELECT n.nspname AS schema,
       c.relname AS table,
       t.tgname AS name,
       CASE
         WHEN t.tgtype::int & 2 <> 0 THEN 'BEFORE'
         WHEN t.tgtype::int & 64 <> 0 THEN 'INSTEAD OF'
         ELSE 'AFTER'
       END AS timing,
       array_to_string(array_remove(ARRAY[
         CASE WHEN t.tgtype::int & 4 <> 0 THEN 'INSERT' END,
         CASE WHEN t.tgtype::int & 8 <> 0 THEN 'DELETE' END,
         CASE WHEN t.tgtype::int & 16 <> 0 THEN 'UPDATE' END,
         CASE WHEN t.tgtype::int & 32 <> 0 THEN 'TRUNCATE' END
       ]::text[], NULL), ' OR ') AS events,
       CASE WHEN t.tgtype::int & 1 <> 0 THEN 'ROW' ELSE 'STATEMENT' END AS level,
       CASE t.tgenabled
         WHEN 'O' THEN 'enabled'
         WHEN 'D' THEN 'disabled'
         WHEN 'R' THEN 'replica'
         WHEN 'A' THEN 'always'
       END AS enabled,
       t.tgfoid::regproc::text AS function,
       pg_get_triggerdef(t.oid) AS definition
  FROM pg_trigger t
  JOIN pg_class c ON c.oid = t.tgrelid
  JOIN pg_namespace n ON n.oid = c.relnamespace
 WHERE NOT t.tgisinternal
   AND n.nspname = $1
 ORDER BY c.relname, t.tgname
`

export const listTriggerTables = `
SELECT n.nspname || '.' || c.relname AS name
  FROM pg_class c
  JOIN pg_namespace n ON n.oid = c.relnamespace
 WHERE c.relkind IN ('r', 'p', 'v')
   AND n.nspname NOT LIKE 'pg\\_%'
   AND n.nspname <> 'information_schema'
 ORDER BY 1
`

export const listTriggerFunctions = `
SELECT n.nspname || '.' || p.proname AS name
  FROM pg_proc p
  JOIN pg_namespace n ON n.oid = p.pronamespace
 WHERE p.prorettype = 'pg_catalog.trigger'::pg_catalog.regtype
 ORDER BY 1
`
