import { queryOptions } from "@tanstack/react-query"

import { runQuery } from "@/data/query"
import { api } from "@/lib/api"
import {
  createReplicationSlotSql,
  dropReplicationSlotSql,
  type CreateReplicationSlotOptions,
} from "@/lib/sql/replication-slot"

export type ReplicationSlotInfo = {
  name: string
  slotType: "physical" | "logical"
  plugin: string | null
  database: string | null
  temporary: boolean
  active: boolean
  walStatus: string | null
  restartLsn: string | null
  confirmedFlushLsn: string | null
  retainedWal: string | null
  twoPhase: boolean
}

export const replicationSlotsQuery = queryOptions({
  queryKey: ["replication-slots"],
  queryFn: () => api.get<ReplicationSlotInfo[]>("/api/replication-slots"),
})

export function createReplicationSlot(options: CreateReplicationSlotOptions) {
  return runQuery(createReplicationSlotSql(options))
}

export function dropReplicationSlot(name: string) {
  return runQuery(dropReplicationSlotSql(name))
}
