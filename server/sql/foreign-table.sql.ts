export const listForeignTables = `
SELECT n.nspname AS schema,
       c.relname AS name,
       pg_get_userbyid(c.relowner) AS owner,
       s.srvname AS server,
       ft.ftoptions::text[] AS options
  FROM pg_class c
  JOIN pg_namespace n ON n.oid = c.relnamespace
  JOIN pg_foreign_table ft ON ft.ftrelid = c.oid
  JOIN pg_foreign_server s ON s.oid = ft.ftserver
 WHERE c.relkind = 'f'
   AND n.nspname = $1
 ORDER BY c.relname
`

export const listServerNames = `
SELECT srvname AS name
  FROM pg_foreign_server
 ORDER BY srvname
`
