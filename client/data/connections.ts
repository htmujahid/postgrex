import { queryOptions } from "@tanstack/react-query"

import { api } from "@/lib/api"

export type ConnectionGroup = {
  database: string
  user: string | null
  total: number
  active: number
  idle: number
  idleInTransaction: number
  waiting: number
  oldestBackendStart: string | null
}

export type ConnectionLimits = {
  maxConnections: number
  reservedConnections: number
  totalConnections: number
}

export const connectionsQuery = queryOptions({
  queryKey: ["connections"],
  queryFn: () => api.get<ConnectionGroup[]>("/api/connections"),
  refetchInterval: 5_000,
})

export const connectionLimitsQuery = queryOptions({
  queryKey: ["connections", "limits"],
  queryFn: () => api.get<ConnectionLimits>("/api/connections/limits"),
  refetchInterval: 5_000,
})
