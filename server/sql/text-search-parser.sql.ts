export const listTextSearchParsers = `
SELECT n.nspname AS schema,
       p.prsname AS name,
       p.prsstart::regproc::text AS start,
       p.prstoken::regproc::text AS gettoken,
       p.prsend::regproc::text AS "end",
       p.prslextype::regproc::text AS lextypes,
       NULLIF(p.prsheadline, 0)::regproc::text AS headline,
       obj_description(p.oid, 'pg_ts_parser') AS comment
  FROM pg_ts_parser p
  JOIN pg_namespace n ON n.oid = p.prsnamespace
 WHERE n.nspname = $1
 ORDER BY p.prsname
`
