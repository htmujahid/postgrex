export const listReplicationSlots = `
SELECT s.slot_name AS name,
       s.slot_type AS "slotType",
       s.plugin,
       s.database,
       s.temporary,
       s.active,
       s.wal_status AS "walStatus",
       s.restart_lsn::text AS "restartLsn",
       s.confirmed_flush_lsn::text AS "confirmedFlushLsn",
       CASE WHEN s.restart_lsn IS NOT NULL THEN
         pg_size_pretty(pg_wal_lsn_diff(
           CASE WHEN pg_is_in_recovery() THEN pg_last_wal_replay_lsn()
                ELSE pg_current_wal_lsn() END,
           s.restart_lsn))
       END AS "retainedWal",
       s.two_phase AS "twoPhase"
  FROM pg_replication_slots s
 ORDER BY s.slot_name
`
