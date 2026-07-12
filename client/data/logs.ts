import { queryOptions } from "@tanstack/react-query"

import { api } from "@/lib/api"

export type LogEntry = {
  timestamp: string | null
  pid: number | null
  level: string
  message: string
}

export type LogsResponse = {
  available: boolean
  path: string | null
  entries: LogEntry[]
}

export const logsQuery = queryOptions({
  queryKey: ["logs"],
  queryFn: () => api.get<LogsResponse>("/api/logs"),
  refetchInterval: 10_000,
})
