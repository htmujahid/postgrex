import { queryOptions } from "@tanstack/react-query"

import { runQuery } from "@/data/query"
import { api } from "@/lib/api"
import {
  alterMaterializedViewSql,
  createMaterializedViewSql,
  dropMaterializedViewSql,
  refreshMaterializedViewSql,
  type AlterMaterializedViewChanges,
  type CreateMaterializedViewOptions,
} from "@/lib/sql/materialized-view"

export type MaterializedViewInfo = {
  schema: string
  name: string
  owner: string
  populated: boolean
  size: string
  definition: string
  comment: string | null
}

export type MaterializedViewOptions = {
  schemas: { name: string }[]
  roles: { name: string }[]
}

export function materializedViewsQuery(schema: string) {
  return queryOptions({
    queryKey: ["materialized-views", schema],
    queryFn: () =>
      api.get<MaterializedViewInfo[]>(
        `/api/materialized-views?schema=${encodeURIComponent(schema)}`,
      ),
  })
}

export const materializedViewOptionsQuery = queryOptions({
  queryKey: ["materialized-views", "options"],
  queryFn: () =>
    api.get<MaterializedViewOptions>("/api/materialized-views/options"),
})

export function createMaterializedView(
  options: CreateMaterializedViewOptions,
) {
  return runQuery(createMaterializedViewSql(options))
}

export async function alterMaterializedView(
  changes: AlterMaterializedViewChanges,
) {
  const statements = alterMaterializedViewSql(changes)
  for (const statement of statements) {
    await runQuery(statement)
  }
  return statements
}

export function refreshMaterializedView(
  schema: string,
  name: string,
  concurrently: boolean,
) {
  return runQuery(refreshMaterializedViewSql(schema, name, concurrently))
}

export function dropMaterializedView(schema: string, name: string) {
  return runQuery(dropMaterializedViewSql(schema, name))
}
