export const listTextSearchDictionaries = `
SELECT n.nspname AS schema,
       d.dictname AS name,
       t.tmplname AS template,
       d.dictinitoption AS options,
       pg_get_userbyid(d.dictowner) AS owner,
       obj_description(d.oid, 'pg_ts_dict') AS comment
  FROM pg_ts_dict d
  JOIN pg_namespace n ON n.oid = d.dictnamespace
  JOIN pg_ts_template t ON t.oid = d.dicttemplate
 WHERE n.nspname = $1
 ORDER BY d.dictname
`

export const listTemplateNames = `
SELECT n.nspname || '.' || t.tmplname AS name
  FROM pg_ts_template t
  JOIN pg_namespace n ON n.oid = t.tmplnamespace
 ORDER BY n.nspname <> 'pg_catalog', 1
`
