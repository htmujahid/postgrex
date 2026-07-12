import { queryOptions } from "@tanstack/react-query"

import { runQuery } from "@/data/query"
import { api } from "@/lib/api"
import {
  alterEventTriggerSql,
  createEventTriggerSql,
  dropEventTriggerSql,
  type AlterEventTriggerChanges,
  type CreateEventTriggerOptions,
  type EventTriggerStatus,
} from "@/lib/sql/event-trigger"

export type EventTriggerInfo = {
  name: string
  event: string
  owner: string
  function: string
  tags: string[] | null
  enabled: EventTriggerStatus
}

export type EventTriggerOptions = {
  functions: { name: string }[]
  roles: { name: string }[]
}

export const eventTriggersQuery = queryOptions({
  queryKey: ["event-triggers"],
  queryFn: () => api.get<EventTriggerInfo[]>("/api/event-triggers"),
})

export const eventTriggerOptionsQuery = queryOptions({
  queryKey: ["event-triggers", "options"],
  queryFn: () => api.get<EventTriggerOptions>("/api/event-triggers/options"),
})

export function createEventTrigger(options: CreateEventTriggerOptions) {
  return runQuery(createEventTriggerSql(options))
}

export async function alterEventTrigger(changes: AlterEventTriggerChanges) {
  const statements = alterEventTriggerSql(changes)
  for (const statement of statements) {
    await runQuery(statement)
  }
  return statements
}

export function dropEventTrigger(name: string) {
  return runQuery(dropEventTriggerSql(name))
}
