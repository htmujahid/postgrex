import { queryOptions } from "@tanstack/react-query"

import { api } from "@/lib/api"

export type LockInfo = {
  pid: number
  type: string
  relation: string | null
  mode: string
  granted: boolean
  user: string | null
  database: string | null
  query: string | null
  durationSeconds: number | null
}

export type BlockingChain = {
  blockedPid: number
  blockedQuery: string | null
  blockerPid: number
  blockerUser: string | null
  blockerQuery: string | null
  mode: string | null
  relation: string | null
  waitingSeconds: number | null
}

export const locksQuery = queryOptions({
  queryKey: ["locks"],
  queryFn: () => api.get<LockInfo[]>("/api/locks"),
  refetchInterval: 5_000,
})

export const blockingChainsQuery = queryOptions({
  queryKey: ["locks", "blocking-chains"],
  queryFn: () => api.get<BlockingChain[]>("/api/locks/blocking-chains"),
  refetchInterval: 5_000,
})
