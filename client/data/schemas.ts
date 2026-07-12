import { queryOptions } from "@tanstack/react-query"

import { runQuery } from "@/data/query"
import { api } from "@/lib/api"
import {
  alterSchemaSql,
  createSchemaSql,
  dropSchemaSql,
  type AlterSchemaChanges,
  type CreateSchemaOptions,
} from "@/lib/sql/schema"

export type SchemaInfo = {
  name: string
  owner: string
  comment: string | null
  isCurrent: boolean
}

export type SchemaOptions = {
  roles: { name: string }[]
}

export const schemasQuery = queryOptions({
  queryKey: ["schemas"],
  queryFn: () => api.get<SchemaInfo[]>("/api/schemas"),
})

export const schemaOptionsQuery = queryOptions({
  queryKey: ["schemas", "options"],
  queryFn: () => api.get<SchemaOptions>("/api/schemas/options"),
})

export function createSchema(options: CreateSchemaOptions) {
  return runQuery(createSchemaSql(options))
}

export async function alterSchema(changes: AlterSchemaChanges) {
  const statements = alterSchemaSql(changes)
  for (const statement of statements) {
    await runQuery(statement)
  }
  return statements
}

export function dropSchema(name: string) {
  return runQuery(dropSchemaSql(name))
}
