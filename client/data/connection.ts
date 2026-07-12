import { queryOptions } from "@tanstack/react-query"

import { api } from "@/lib/api"

export type ConnectionInfo = {
  host: string
  port: number
  database: string
  user: string
}

export type ConnectInput = {
  host: string
  port: string | number
  database: string
  user: string
  password: string
}

export const connectionQuery = queryOptions({
  queryKey: ["connection"],
  queryFn: () => api.get<ConnectionInfo>("/api/connection"),
  retry: false,
  staleTime: 60_000,
})

export function connect(input: ConnectInput) {
  return api.post<{ connected: boolean; database: string; version: string }>(
    "/api/connection",
    input,
  )
}

export function switchDatabase(database: string) {
  return api.put<{ connected: boolean; database: string }>(
    "/api/connection/database",
    { database },
  )
}

export function disconnect() {
  return api.delete<{ connected: boolean }>("/api/connection")
}
