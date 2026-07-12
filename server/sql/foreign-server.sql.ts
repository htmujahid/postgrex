export const listForeignServers = `
SELECT s.srvname AS name,
       pg_get_userbyid(s.srvowner) AS owner,
       w.fdwname AS wrapper,
       s.srvtype AS type,
       s.srvversion AS version,
       s.srvoptions::text[] AS options
  FROM pg_foreign_server s
  JOIN pg_foreign_data_wrapper w ON w.oid = s.srvfdw
 ORDER BY s.srvname
`

export const listWrappers = `
SELECT fdwname AS name
  FROM pg_foreign_data_wrapper
 ORDER BY fdwname
`
