export const listLocks = `
SELECT l.pid,
       l.locktype AS type,
       CASE WHEN l.relation IS NOT NULL
            THEN quote_ident(n.nspname) || '.' || quote_ident(c.relname)
       END AS relation,
       l.mode,
       l.granted,
       a.usename AS "user",
       a.datname AS database,
       a.query,
       extract(epoch FROM now() - a.query_start)::float AS "durationSeconds"
  FROM pg_locks l
  LEFT JOIN pg_class c ON c.oid = l.relation
  LEFT JOIN pg_namespace n ON n.oid = c.relnamespace
  LEFT JOIN pg_stat_activity a ON a.pid = l.pid
 WHERE l.pid <> pg_backend_pid()
 ORDER BY l.granted, "durationSeconds" DESC NULLS LAST
`

export const listBlockingChains = `
SELECT blocked.pid AS "blockedPid",
       blocked.query AS "blockedQuery",
       blocker.pid AS "blockerPid",
       blocker.usename AS "blockerUser",
       blocker.query AS "blockerQuery",
       l.mode,
       CASE WHEN l.relation IS NOT NULL
            THEN quote_ident(n.nspname) || '.' || quote_ident(c.relname)
       END AS relation,
       extract(epoch FROM now() - blocked.query_start)::float AS "waitingSeconds"
  FROM pg_stat_activity blocked
  JOIN LATERAL unnest(pg_blocking_pids(blocked.pid)) AS bp(pid) ON true
  JOIN pg_stat_activity blocker ON blocker.pid = bp.pid
  LEFT JOIN pg_locks l ON l.pid = blocked.pid AND NOT l.granted
  LEFT JOIN pg_class c ON c.oid = l.relation
  LEFT JOIN pg_namespace n ON n.oid = c.relnamespace
 WHERE cardinality(pg_blocking_pids(blocked.pid)) > 0
 ORDER BY "waitingSeconds" DESC NULLS LAST
`
