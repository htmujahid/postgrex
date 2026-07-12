import { queryOptions } from "@tanstack/react-query"

import { runQuery } from "@/data/query"
import { api } from "@/lib/api"
import {
  alterTriggerSql,
  createTriggerSql,
  dropTriggerSql,
  type AlterTriggerChanges,
  type CreateTriggerOptions,
  type TriggerStatus,
} from "@/lib/sql/trigger"

export type TriggerInfo = {
  schema: string
  table: string
  name: string
  timing: string
  events: string
  level: string
  enabled: TriggerStatus
  function: string
  definition: string
}

export type TriggerOptions = {
  tables: { name: string }[]
  functions: { name: string }[]
}

export function triggersQuery(schema: string) {
  return queryOptions({
    queryKey: ["triggers", schema],
    queryFn: () =>
      api.get<TriggerInfo[]>(
        `/api/triggers?schema=${encodeURIComponent(schema)}`,
      ),
  })
}

export const triggerOptionsQuery = queryOptions({
  queryKey: ["triggers", "options"],
  queryFn: () => api.get<TriggerOptions>("/api/triggers/options"),
})

export function createTrigger(options: CreateTriggerOptions) {
  return runQuery(createTriggerSql(options))
}

export async function alterTrigger(changes: AlterTriggerChanges) {
  const statements = alterTriggerSql(changes)
  for (const statement of statements) {
    await runQuery(statement)
  }
  return statements
}

export function dropTrigger(table: string, name: string) {
  return runQuery(dropTriggerSql(table, name))
}
