export const databaseStatistics = `
SELECT xact_commit AS commits,
       xact_rollback AS rollbacks,
       round(100 * blks_hit / nullif(blks_hit + blks_read, 0), 2)::float AS "cacheHitRatio",
       conflicts,
       deadlocks,
       temp_files AS "tempFiles",
       pg_size_pretty(temp_bytes) AS "tempBytes",
       extract(epoch FROM now() - stats_reset)::float AS "sinceResetSeconds"
  FROM pg_stat_database
 WHERE datname = current_database()
`

export const tableStatistics = `
SELECT schemaname AS schema,
       relname AS "table",
       seq_scan AS "seqScan",
       coalesce(idx_scan, 0) AS "idxScan",
       n_live_tup AS "liveTuples",
       n_dead_tup AS "deadTuples",
       extract(epoch FROM now() - GREATEST(last_vacuum, last_autovacuum))::float AS "vacuumAgoSeconds",
       extract(epoch FROM now() - GREATEST(last_analyze, last_autoanalyze))::float AS "analyzeAgoSeconds"
  FROM pg_stat_user_tables
 ORDER BY seq_scan + coalesce(idx_scan, 0) DESC, schemaname, relname
`
