import { queryOptions } from "@tanstack/react-query"

import { runQuery } from "@/data/query"
import { api } from "@/lib/api"
import {
  alterTypeSql,
  createTypeSql,
  dropTypeSql,
  type AlterTypeChanges,
  type CreateTypeOptions,
  type TypeKind,
} from "@/lib/sql/type"

export type TypeInfo = {
  schema: string
  name: string
  kind: TypeKind
  owner: string
  comment: string | null
  labels: string[] | null
  attributes: string[] | null
  subtype: string | null
}

export type TypeOptions = {
  schemas: { name: string }[]
  roles: { name: string }[]
}

export function typesQuery(schema: string) {
  return queryOptions({
    queryKey: ["types", schema],
    queryFn: () =>
      api.get<TypeInfo[]>(`/api/types?schema=${encodeURIComponent(schema)}`),
  })
}

export const typeOptionsQuery = queryOptions({
  queryKey: ["types", "options"],
  queryFn: () => api.get<TypeOptions>("/api/types/options"),
})

export function createType(options: CreateTypeOptions) {
  return runQuery(createTypeSql(options))
}

export async function alterType(changes: AlterTypeChanges) {
  const statements = alterTypeSql(changes)
  for (const statement of statements) {
    await runQuery(statement)
  }
  return statements
}

export function dropType(schema: string, name: string) {
  return runQuery(dropTypeSql(schema, name))
}
