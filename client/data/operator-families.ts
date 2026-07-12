import { queryOptions } from "@tanstack/react-query"

import { runQuery } from "@/data/query"
import { api } from "@/lib/api"
import {
  alterOperatorFamilySql,
  createOperatorFamilySql,
  dropOperatorFamilySql,
  type AlterOperatorFamilyChanges,
  type CreateOperatorFamilyOptions,
} from "@/lib/sql/operator-family"

export type OperatorFamilyInfo = {
  schema: string
  name: string
  method: string
  owner: string
  operators: number
  functions: number
}

export type OperatorFamilyOptions = {
  schemas: { name: string }[]
  roles: { name: string }[]
  methods: { name: string }[]
}

export function operatorFamiliesQuery(schema: string) {
  return queryOptions({
    queryKey: ["operator-families", schema],
    queryFn: () =>
      api.get<OperatorFamilyInfo[]>(
        `/api/operator-families?schema=${encodeURIComponent(schema)}`,
      ),
  })
}

export const operatorFamilyOptionsQuery = queryOptions({
  queryKey: ["operator-families", "options"],
  queryFn: () =>
    api.get<OperatorFamilyOptions>("/api/operator-families/options"),
})

export function createOperatorFamily(options: CreateOperatorFamilyOptions) {
  return runQuery(createOperatorFamilySql(options))
}

export async function alterOperatorFamily(
  changes: AlterOperatorFamilyChanges,
) {
  const statements = alterOperatorFamilySql(changes)
  for (const statement of statements) {
    await runQuery(statement)
  }
  return statements
}

export function dropOperatorFamily(family: OperatorFamilyInfo) {
  return runQuery(
    dropOperatorFamilySql(family.schema, family.name, family.method),
  )
}
