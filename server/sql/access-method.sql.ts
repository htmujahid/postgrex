export const listAccessMethods = `
SELECT a.amname AS name,
       CASE a.amtype WHEN 't' THEN 'table' WHEN 'i' THEN 'index' END AS type,
       a.amhandler::regproc::text AS handler,
       a.oid < 16384 AS "isSystem"
  FROM pg_am a
 ORDER BY a.amname
`

export const listAccessMethodHandlers = `
SELECT n.nspname || '.' || p.proname AS name
  FROM pg_proc p
  JOIN pg_namespace n ON n.oid = p.pronamespace
 WHERE p.prorettype IN ('pg_catalog.table_am_handler'::pg_catalog.regtype,
                        'pg_catalog.index_am_handler'::pg_catalog.regtype)
 ORDER BY 1
`
