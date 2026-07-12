import { queryOptions } from "@tanstack/react-query"

import { runQuery } from "@/data/query"
import { api } from "@/lib/api"
import {
  alterSequenceSql,
  createSequenceSql,
  dropSequenceSql,
  type AlterSequenceChanges,
  type CreateSequenceOptions,
} from "@/lib/sql/sequence"

export type SequenceInfo = {
  schema: string
  name: string
  owner: string
  dataType: string
  startValue: string
  minValue: string
  maxValue: string
  incrementBy: string
  cycle: boolean
  cacheSize: string
  lastValue: string | null
}

export type SequenceOptions = {
  schemas: { name: string }[]
  roles: { name: string }[]
}

export function sequencesQuery(schema: string) {
  return queryOptions({
    queryKey: ["sequences", schema],
    queryFn: () =>
      api.get<SequenceInfo[]>(
        `/api/sequences?schema=${encodeURIComponent(schema)}`,
      ),
  })
}

export const sequenceOptionsQuery = queryOptions({
  queryKey: ["sequences", "options"],
  queryFn: () => api.get<SequenceOptions>("/api/sequences/options"),
})

export function createSequence(options: CreateSequenceOptions) {
  return runQuery(createSequenceSql(options))
}

export async function alterSequence(changes: AlterSequenceChanges) {
  const statements = alterSequenceSql(changes)
  for (const statement of statements) {
    await runQuery(statement)
  }
  return statements
}

export function dropSequence(schema: string, name: string) {
  return runQuery(dropSequenceSql(schema, name))
}
