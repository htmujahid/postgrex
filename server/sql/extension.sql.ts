export const listExtensions = `
SELECT e.extname AS name,
       e.extversion AS version,
       a.default_version AS "defaultVersion",
       n.nspname AS schema,
       e.extrelocatable AS relocatable,
       a.comment
  FROM pg_extension e
  JOIN pg_namespace n ON n.oid = e.extnamespace
  LEFT JOIN pg_available_extensions a ON a.name = e.extname
 ORDER BY e.extname
`

export const listAvailableExtensions = `
SELECT name
  FROM pg_available_extensions
 WHERE installed_version IS NULL
 ORDER BY name
`

export const listSchemaNames = `
SELECT n.nspname AS name
  FROM pg_namespace n
 WHERE n.nspname NOT LIKE 'pg\\_%'
   AND n.nspname <> 'information_schema'
 ORDER BY n.nspname
`
