import { queryOptions } from "@tanstack/react-query"

import { api } from "@/lib/api"

export type DatabaseOverview = {
  database: string
  size: string
  owner: string
  encoding: string
  backends: number
  activeSessions: number
  cacheHitRatio: number | null
  tableCount: number
  schemaCount: number
}

export type SessionInfo = {
  database: string
  user: string
  serverVersion: string
  backendPid: number
  connectedSeconds: number
  ssl: boolean
  sslVersion: string | null
  applicationName: string
}

export const databaseOverviewQuery = queryOptions({
  queryKey: ["dashboard", "database"],
  queryFn: () => api.get<DatabaseOverview>("/api/dashboard/database"),
  refetchInterval: 30_000,
})

export const sessionInfoQuery = queryOptions({
  queryKey: ["dashboard", "session"],
  queryFn: () => api.get<SessionInfo>("/api/dashboard/session"),
})
