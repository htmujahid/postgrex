import { queryOptions } from "@tanstack/react-query"

import { runQuery } from "@/data/query"
import { api } from "@/lib/api"
import {
  alterProcedureSql,
  createProcedureSql,
  dropProcedureSql,
  type AlterProcedureChanges,
  type CreateProcedureOptions,
} from "@/lib/sql/procedure"

export type ProcedureInfo = {
  schema: string
  name: string
  arguments: string
  language: string
  owner: string
  securityDefiner: boolean
  definition: string
}

export type ProcedureOptions = {
  schemas: { name: string }[]
  roles: { name: string }[]
  languages: { name: string }[]
}

export function proceduresQuery(schema: string) {
  return queryOptions({
    queryKey: ["procedures", schema],
    queryFn: () =>
      api.get<ProcedureInfo[]>(
        `/api/procedures?schema=${encodeURIComponent(schema)}`,
      ),
  })
}

export const procedureOptionsQuery = queryOptions({
  queryKey: ["procedures", "options"],
  queryFn: () => api.get<ProcedureOptions>("/api/procedures/options"),
})

export function createProcedure(options: CreateProcedureOptions) {
  return runQuery(createProcedureSql(options))
}

export async function alterProcedure(changes: AlterProcedureChanges) {
  const statements = alterProcedureSql(changes)
  for (const statement of statements) {
    await runQuery(statement)
  }
  return statements
}

export function dropProcedure(procedure: {
  schema: string
  name: string
  arguments: string
}) {
  return runQuery(
    dropProcedureSql(procedure.schema, procedure.name, procedure.arguments),
  )
}
