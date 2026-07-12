import { queryOptions } from "@tanstack/react-query"

import { runQuery } from "@/data/query"
import { api } from "@/lib/api"
import {
  alterFunctionSql,
  createFunctionSql,
  dropFunctionSql,
  type AlterFunctionChanges,
  type CreateFunctionOptions,
} from "@/lib/sql/function"

export type FunctionInfo = {
  schema: string
  name: string
  arguments: string
  returns: string
  language: string
  owner: string
  volatility: string
  securityDefiner: boolean
  definition: string
}

export type FunctionOptions = {
  schemas: { name: string }[]
  roles: { name: string }[]
  languages: { name: string }[]
}

export function functionsQuery(schema: string) {
  return queryOptions({
    queryKey: ["functions", schema],
    queryFn: () =>
      api.get<FunctionInfo[]>(
        `/api/functions?schema=${encodeURIComponent(schema)}`,
      ),
  })
}

export const functionOptionsQuery = queryOptions({
  queryKey: ["functions", "options"],
  queryFn: () => api.get<FunctionOptions>("/api/functions/options"),
})

export function createFunction(options: CreateFunctionOptions) {
  return runQuery(createFunctionSql(options))
}

export async function alterFunction(changes: AlterFunctionChanges) {
  const statements = alterFunctionSql(changes)
  for (const statement of statements) {
    await runQuery(statement)
  }
  return statements
}

export function dropFunction(fn: {
  schema: string
  name: string
  arguments: string
}) {
  return runQuery(dropFunctionSql(fn.schema, fn.name, fn.arguments))
}
