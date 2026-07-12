import { queryOptions } from "@tanstack/react-query"

import { runQuery } from "@/data/query"
import { api } from "@/lib/api"
import { resetStatisticsSql } from "@/lib/sql/statistics"

export type DatabaseStatistics = {
  commits: number
  rollbacks: number
  cacheHitRatio: number | null
  conflicts: number
  deadlocks: number
  tempFiles: number
  tempBytes: string
  sinceResetSeconds: number | null
}

export type TableStatistics = {
  schema: string
  table: string
  seqScan: number
  idxScan: number
  liveTuples: number
  deadTuples: number
  vacuumAgoSeconds: number | null
  analyzeAgoSeconds: number | null
}

export const databaseStatisticsQuery = queryOptions({
  queryKey: ["statistics", "database"],
  queryFn: () => api.get<DatabaseStatistics>("/api/statistics/database"),
  refetchInterval: 30_000,
})

export const tableStatisticsQuery = queryOptions({
  queryKey: ["statistics", "tables"],
  queryFn: () => api.get<TableStatistics[]>("/api/statistics/tables"),
  refetchInterval: 30_000,
})

export function resetStatistics() {
  return runQuery(resetStatisticsSql())
}
