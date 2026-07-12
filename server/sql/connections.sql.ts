export const listConnections = `
SELECT datname AS database,
       usename AS "user",
       count(*)::int AS total,
       count(*) FILTER (WHERE state = 'active')::int AS active,
       count(*) FILTER (WHERE state = 'idle')::int AS idle,
       count(*) FILTER (WHERE state LIKE 'idle in transaction%')::int AS "idleInTransaction",
       count(*) FILTER (WHERE wait_event IS NOT NULL)::int AS waiting,
       min(backend_start) AS "oldestBackendStart"
  FROM pg_stat_activity
 WHERE datname IS NOT NULL
   AND pid <> pg_backend_pid()
 GROUP BY datname, usename
 ORDER BY total DESC, database, "user"
`

export const connectionLimits = `
SELECT current_setting('max_connections')::int AS "maxConnections",
       current_setting('superuser_reserved_connections')::int AS "reservedConnections",
       (SELECT count(*)::int FROM pg_stat_activity) AS "totalConnections"
`
