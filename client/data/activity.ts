import { queryOptions } from "@tanstack/react-query"

import { runQuery } from "@/data/query"
import { api } from "@/lib/api"
import { cancelQuerySql, terminateBackendSql } from "@/lib/sql/activity"

export type ActivityInfo = {
  pid: number
  user: string | null
  database: string | null
  applicationName: string | null
  clientAddr: string | null
  state: string | null
  waitEvent: string | null
  queryDurationSeconds: number | null
  connectionDurationSeconds: number | null
  query: string | null
  backendType: string
}

export const activityQuery = queryOptions({
  queryKey: ["activity"],
  queryFn: () => api.get<ActivityInfo[]>("/api/activity"),
  refetchInterval: 5_000,
})

export function cancelQuery(pid: number) {
  return runQuery(cancelQuerySql(pid))
}

export function terminateBackend(pid: number) {
  return runQuery(terminateBackendSql(pid))
}
