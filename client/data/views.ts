import { queryOptions } from "@tanstack/react-query"

import { runQuery } from "@/data/query"
import { api } from "@/lib/api"
import {
  alterViewSql,
  createViewSql,
  dropViewSql,
  type AlterViewChanges,
  type CreateViewOptions,
} from "@/lib/sql/view"

export type ViewInfo = {
  schema: string
  name: string
  owner: string
  comment: string | null
  securityInvoker: boolean
  definition: string
}

export type ViewOptions = {
  schemas: { name: string }[]
  roles: { name: string }[]
}

export function viewsQuery(schema: string) {
  return queryOptions({
    queryKey: ["views", schema],
    queryFn: () =>
      api.get<ViewInfo[]>(`/api/views?schema=${encodeURIComponent(schema)}`),
  })
}

export const viewOptionsQuery = queryOptions({
  queryKey: ["views", "options"],
  queryFn: () => api.get<ViewOptions>("/api/views/options"),
})

export function createView(options: CreateViewOptions) {
  return runQuery(createViewSql(options))
}

export async function alterView(changes: AlterViewChanges) {
  const statements = alterViewSql(changes)
  for (const statement of statements) {
    await runQuery(statement)
  }
  return statements
}

export function dropView(schema: string, name: string) {
  return runQuery(dropViewSql(schema, name))
}
