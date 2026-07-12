import { queryOptions } from "@tanstack/react-query"

import { runQuery } from "@/data/query"
import { api } from "@/lib/api"
import {
  alterOperatorSql,
  createOperatorSql,
  dropOperatorSql,
  type AlterOperatorChanges,
  type CreateOperatorOptions,
} from "@/lib/sql/operator"

export type OperatorInfo = {
  schema: string
  name: string
  owner: string
  leftType: string | null
  rightType: string | null
  resultType: string
  function: string
}

export type OperatorOptions = {
  schemas: { name: string }[]
  roles: { name: string }[]
}

export function operatorsQuery(schema: string) {
  return queryOptions({
    queryKey: ["operators", schema],
    queryFn: () =>
      api.get<OperatorInfo[]>(
        `/api/operators?schema=${encodeURIComponent(schema)}`,
      ),
  })
}

export const operatorOptionsQuery = queryOptions({
  queryKey: ["operators", "options"],
  queryFn: () => api.get<OperatorOptions>("/api/operators/options"),
})

export function createOperator(options: CreateOperatorOptions) {
  return runQuery(createOperatorSql(options))
}

export async function alterOperator(changes: AlterOperatorChanges) {
  const statements = alterOperatorSql(changes)
  for (const statement of statements) {
    await runQuery(statement)
  }
  return statements
}

export function dropOperator(operator: OperatorInfo) {
  return runQuery(
    dropOperatorSql(
      operator.schema,
      operator.name,
      operator.leftType,
      operator.rightType,
    ),
  )
}
