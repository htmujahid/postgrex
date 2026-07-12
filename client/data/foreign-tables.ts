import { queryOptions } from "@tanstack/react-query"

import { runQuery } from "@/data/query"
import { api } from "@/lib/api"
import {
  alterForeignTableSql,
  createForeignTableSql,
  dropForeignTableSql,
  type AlterForeignTableChanges,
  type CreateForeignTableOptions,
} from "@/lib/sql/foreign-table"

export type ForeignTableInfo = {
  schema: string
  name: string
  owner: string
  server: string
  options: string[] | null
}

export type ForeignTableOptions = {
  schemas: { name: string }[]
  servers: { name: string }[]
  roles: { name: string }[]
}

export function foreignTablesQuery(schema: string) {
  return queryOptions({
    queryKey: ["foreign-tables", schema],
    queryFn: () =>
      api.get<ForeignTableInfo[]>(
        `/api/foreign-tables?schema=${encodeURIComponent(schema)}`,
      ),
  })
}

export const foreignTableOptionsQuery = queryOptions({
  queryKey: ["foreign-tables", "options"],
  queryFn: () => api.get<ForeignTableOptions>("/api/foreign-tables/options"),
})

export function createForeignTable(options: CreateForeignTableOptions) {
  return runQuery(createForeignTableSql(options))
}

export async function alterForeignTable(changes: AlterForeignTableChanges) {
  const statements = alterForeignTableSql(changes)
  for (const statement of statements) {
    await runQuery(statement)
  }
  return statements
}

export function dropForeignTable(schema: string, name: string) {
  return runQuery(dropForeignTableSql(schema, name))
}
