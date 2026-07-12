import { queryOptions } from "@tanstack/react-query"

import { runQuery } from "@/data/query"
import { api } from "@/lib/api"
import {
  alterOperatorClassSql,
  createOperatorClassSql,
  dropOperatorClassSql,
  type AlterOperatorClassChanges,
  type CreateOperatorClassOptions,
} from "@/lib/sql/operator-class"

export type OperatorClassInfo = {
  schema: string
  name: string
  method: string
  inputType: string
  isDefault: boolean
  family: string
  owner: string
}

export type OperatorClassOptions = {
  schemas: { name: string }[]
  roles: { name: string }[]
  methods: { name: string }[]
}

export function operatorClassesQuery(schema: string) {
  return queryOptions({
    queryKey: ["operator-classes", schema],
    queryFn: () =>
      api.get<OperatorClassInfo[]>(
        `/api/operator-classes?schema=${encodeURIComponent(schema)}`,
      ),
  })
}

export const operatorClassOptionsQuery = queryOptions({
  queryKey: ["operator-classes", "options"],
  queryFn: () =>
    api.get<OperatorClassOptions>("/api/operator-classes/options"),
})

export function createOperatorClass(options: CreateOperatorClassOptions) {
  return runQuery(createOperatorClassSql(options))
}

export async function alterOperatorClass(changes: AlterOperatorClassChanges) {
  const statements = alterOperatorClassSql(changes)
  for (const statement of statements) {
    await runQuery(statement)
  }
  return statements
}

export function dropOperatorClass(operatorClass: OperatorClassInfo) {
  return runQuery(
    dropOperatorClassSql(
      operatorClass.schema,
      operatorClass.name,
      operatorClass.method,
    ),
  )
}
