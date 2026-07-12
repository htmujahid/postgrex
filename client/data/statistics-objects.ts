import { queryOptions } from "@tanstack/react-query"

import { runQuery } from "@/data/query"
import { api } from "@/lib/api"
import {
  alterStatisticsSql,
  createStatisticsSql,
  dropStatisticsSql,
  type AlterStatisticsChanges,
  type CreateStatisticsOptions,
} from "@/lib/sql/statistics-object"

export type StatisticsObjectInfo = {
  schema: string
  name: string
  owner: string
  table: string
  columns: string[]
  kinds: string[]
}

export type StatisticsObjectOptions = {
  schemas: { name: string }[]
  roles: { name: string }[]
  tables: { name: string }[]
}

export function statisticsObjectsQuery(schema: string) {
  return queryOptions({
    queryKey: ["statistics-objects", schema],
    queryFn: () =>
      api.get<StatisticsObjectInfo[]>(
        `/api/statistics-objects?schema=${encodeURIComponent(schema)}`,
      ),
  })
}

export const statisticsObjectOptionsQuery = queryOptions({
  queryKey: ["statistics-objects", "options"],
  queryFn: () =>
    api.get<StatisticsObjectOptions>("/api/statistics-objects/options"),
})

export function createStatisticsObject(options: CreateStatisticsOptions) {
  return runQuery(createStatisticsSql(options))
}

export async function alterStatisticsObject(changes: AlterStatisticsChanges) {
  const statements = alterStatisticsSql(changes)
  for (const statement of statements) {
    await runQuery(statement)
  }
  return statements
}

export function dropStatisticsObject(schema: string, name: string) {
  return runQuery(dropStatisticsSql(schema, name))
}
