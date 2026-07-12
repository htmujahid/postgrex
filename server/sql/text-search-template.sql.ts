export const listTextSearchTemplates = `
SELECT n.nspname AS schema,
       t.tmplname AS name,
       NULLIF(t.tmplinit, 0)::regproc::text AS init,
       t.tmpllexize::regproc::text AS lexize,
       obj_description(t.oid, 'pg_ts_template') AS comment
  FROM pg_ts_template t
  JOIN pg_namespace n ON n.oid = t.tmplnamespace
 WHERE n.nspname = $1
 ORDER BY t.tmplname
`
