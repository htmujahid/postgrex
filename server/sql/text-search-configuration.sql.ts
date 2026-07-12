export const listTextSearchConfigurations = `
SELECT n.nspname AS schema,
       c.cfgname AS name,
       p.prsname AS parser,
       pg_get_userbyid(c.cfgowner) AS owner,
       obj_description(c.oid, 'pg_ts_config') AS comment
  FROM pg_ts_config c
  JOIN pg_namespace n ON n.oid = c.cfgnamespace
  JOIN pg_ts_parser p ON p.oid = c.cfgparser
 WHERE n.nspname = $1
 ORDER BY c.cfgname
`

export const listCopyableConfigurations = `
SELECT n.nspname || '.' || c.cfgname AS name
  FROM pg_ts_config c
  JOIN pg_namespace n ON n.oid = c.cfgnamespace
 ORDER BY n.nspname <> 'pg_catalog', 1
`

export const listParserNames = `
SELECT n.nspname || '.' || p.prsname AS name
  FROM pg_ts_parser p
  JOIN pg_namespace n ON n.oid = p.prsnamespace
 ORDER BY n.nspname <> 'pg_catalog', 1
`
