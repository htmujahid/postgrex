export const listUserMappings = `
SELECT CASE WHEN u.umuser = 0 THEN 'PUBLIC' ELSE u.usename END AS "user",
       u.srvname AS server,
       u.umoptions::text[] AS options
  FROM pg_user_mappings u
 ORDER BY u.srvname, u.usename
`

export const listForeignServerNames = `
SELECT srvname AS name
  FROM pg_foreign_server
 ORDER BY srvname
`
