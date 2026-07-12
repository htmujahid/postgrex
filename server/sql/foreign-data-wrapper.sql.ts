export const listForeignDataWrappers = `
SELECT w.fdwname AS name,
       pg_get_userbyid(w.fdwowner) AS owner,
       NULLIF(w.fdwhandler, 0)::regproc::text AS handler,
       NULLIF(w.fdwvalidator, 0)::regproc::text AS validator,
       w.fdwoptions::text[] AS options
  FROM pg_foreign_data_wrapper w
 ORDER BY w.fdwname
`

export const listFdwHandlers = `
SELECT n.nspname || '.' || p.proname AS name
  FROM pg_proc p
  JOIN pg_namespace n ON n.oid = p.pronamespace
 WHERE p.prorettype = 'pg_catalog.fdw_handler'::pg_catalog.regtype
 ORDER BY 1
`
