import { queryOptions } from "@tanstack/react-query"

import { api } from "@/lib/api"
import {
  limitClauseSql,
  offsetClauseSql,
  orderByClauseSql,
  whereClauseSql,
  type TableFilter,
  type TableSort,
} from "@/lib/sql/table"
import { quoteIdent } from "@/lib/sql/utils"

export type StatementResult = {
  command: string
  rowCount: number | null
  columns: string[]
  rows: unknown[][]
  truncated: boolean
}

export type QueryRunResult = {
  durationMs: number
  results: StatementResult[]
}

export function runQuery(sql: string) {
  return api.post<QueryRunResult>("/api/query", { sql })
}

export const TABLE_ROW_ID_COLUMN = "__ctid"

export type TableDataOptions = {
  where?: TableFilter
  orderBy?: TableSort
  limit?: number
  offset?: number
}

export function tableDataQuery(
  schema: string,
  table: string,
  options: TableDataOptions = {},
) {
  return queryOptions({
    queryKey: [
      "table-data",
      schema,
      table,
      options.where,
      options.orderBy,
      options.limit,
      options.offset,
    ],
    queryFn: () => {
      const clauses = [
        whereClauseSql(options.where),
        orderByClauseSql(options.orderBy),
        limitClauseSql(options.limit),
        offsetClauseSql(options.offset),
      ]
        .filter(Boolean)
        .join(" ")
      const target = `${quoteIdent(schema)}.${quoteIdent(table)}`
      const sql = `SELECT ctid::text AS ${quoteIdent(TABLE_ROW_ID_COLUMN)}, * FROM ${target}${clauses ? ` ${clauses}` : ""};`
      return runQuery(sql)
    },
  })
}
