export const listTablespaces = `
SELECT t.spcname AS name,
       pg_get_userbyid(t.spcowner) AS owner,
       pg_tablespace_location(t.oid) AS location,
       pg_size_pretty(pg_tablespace_size(t.oid)) AS size,
       t.spcoptions::text[] AS options,
       t.spcname IN ('pg_default', 'pg_global') AS "isSystem"
  FROM pg_tablespace t
 ORDER BY t.spcname
`
