export const databaseOverview = `
SELECT d.datname AS database,
       pg_size_pretty(pg_database_size(d.oid)) AS size,
       pg_get_userbyid(d.datdba) AS owner,
       pg_encoding_to_char(d.encoding) AS encoding,
       s.numbackends AS backends,
       (SELECT count(*)::int
          FROM pg_stat_activity
         WHERE datname = d.datname
           AND state = 'active') AS "activeSessions",
       round(100 * s.blks_hit / nullif(s.blks_hit + s.blks_read, 0), 1)::float AS "cacheHitRatio",
       (SELECT count(*)::int
          FROM pg_stat_user_tables) AS "tableCount",
       (SELECT count(*)::int
          FROM pg_namespace
         WHERE nspname NOT LIKE 'pg\\_%'
           AND nspname <> 'information_schema') AS "schemaCount"
  FROM pg_database d
  JOIN pg_stat_database s ON s.datid = d.oid
 WHERE d.datname = current_database()
`

export const sessionInfo = `
SELECT current_database() AS database,
       current_user AS "user",
       current_setting('server_version') AS "serverVersion",
       a.pid AS "backendPid",
       extract(epoch FROM now() - a.backend_start)::float AS "connectedSeconds",
       coalesce(s.ssl, false) AS ssl,
       s.version AS "sslVersion",
       a.application_name AS "applicationName"
  FROM pg_stat_activity a
  LEFT JOIN pg_stat_ssl s ON s.pid = a.pid
 WHERE a.pid = pg_backend_pid()
`
