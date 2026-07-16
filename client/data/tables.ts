import { queryOptions } from "@tanstack/react-query"

import { runQuery } from "@/data/query"
import { api } from "@/lib/api"
import {
  alterTableSql,
  createTableSql,
  deleteTableRowsSql,
  dropTableSql,
  insertRowSql,
  type AlterTableChanges,
  type CreateTableOptions,
  type InsertColumnValue,
} from "@/lib/sql/table"

export type TableInfo = {
  schema: string
  name: string
  owner: string
  kind: "table" | "partitioned"
  rowEstimate: number
  size: string
  comment: string | null
}

export type TableOptions = {
  schemas: { name: string }[]
  roles: { name: string }[]
  types: { name: string; group: string }[]
}

export function tablesQuery(schema: string) {
  return queryOptions({
    queryKey: ["tables", schema],
    queryFn: () =>
      api.get<TableInfo[]>(`/api/tables?schema=${encodeURIComponent(schema)}`),
  })
}

export const tableOptionsQuery = queryOptions({
  queryKey: ["tables", "options"],
  queryFn: () => api.get<TableOptions>("/api/tables/options"),
})

export function createTable(options: CreateTableOptions) {
  return runQuery(createTableSql(options))
}

export async function alterTable(changes: AlterTableChanges) {
  const statements = alterTableSql(changes)
  for (const statement of statements) {
    await runQuery(statement)
  }
  return statements
}

export function dropTable(schema: string, name: string) {
  return runQuery(dropTableSql(schema, name))
}

export function deleteTableRows(schema: string, name: string, ctids: string[]) {
  return runQuery(deleteTableRowsSql(schema, name, ctids))
}

export function insertTableRow(
  schema: string,
  name: string,
  values: InsertColumnValue[],
) {
  return runQuery(insertRowSql(schema, name, values))
}
