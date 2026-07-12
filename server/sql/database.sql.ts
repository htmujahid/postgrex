export const listDatabases = `
SELECT d.datname AS name,
       pg_get_userbyid(d.datdba) AS owner,
       pg_encoding_to_char(d.encoding) AS encoding,
       d.datcollate AS collation,
       t.spcname AS tablespace,
       COALESCE(s.numbackends, 0) AS connections,
       d.datconnlimit AS "connectionLimit",
       d.datallowconn AS "allowConnections",
       d.datistemplate AS "isTemplate",
       CASE WHEN d.datallowconn THEN pg_size_pretty(pg_database_size(d.datname)) END AS size,
       d.datname = current_database() AS "isCurrent"
  FROM pg_database d
  JOIN pg_tablespace t ON t.oid = d.dattablespace
  LEFT JOIN pg_stat_database s ON s.datid = d.oid
 WHERE NOT d.datistemplate
 ORDER BY d.datname
`

export const listRoles = `
SELECT rolname AS name
  FROM pg_roles
 WHERE rolname NOT LIKE 'pg\\_%'
 ORDER BY rolname
`

export const listTemplates = `
SELECT datname AS name
  FROM pg_database
 ORDER BY datistemplate DESC, datname
`

export const listEncodings = `
SELECT pg_encoding_to_char(i) AS name
  FROM generate_series(0, 100) i
 WHERE pg_encoding_to_char(i) <> ''
 ORDER BY name
`

export const listTablespaces = `
SELECT spcname AS name
  FROM pg_tablespace
 ORDER BY spcname
`
