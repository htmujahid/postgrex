export function resetStatisticsSql(): string {
  return "SELECT pg_stat_reset()"
}
