export const listActivity = `
SELECT a.pid,
       a.usename AS "user",
       a.datname AS database,
       a.application_name AS "applicationName",
       a.client_addr::text AS "clientAddr",
       a.state,
       CASE WHEN a.wait_event_type IS NOT NULL
            THEN a.wait_event_type || ': ' || a.wait_event
       END AS "waitEvent",
       extract(epoch FROM now() - a.query_start)::float AS "queryDurationSeconds",
       extract(epoch FROM now() - a.backend_start)::float AS "connectionDurationSeconds",
       a.query,
       a.backend_type AS "backendType"
  FROM pg_stat_activity a
 WHERE a.pid <> pg_backend_pid()
 ORDER BY a.query_start NULLS LAST
`
