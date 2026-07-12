import { queryOptions } from "@tanstack/react-query"

import { runQuery } from "@/data/query"
import { api } from "@/lib/api"
import {
  alterDatabaseSql,
  createDatabaseSql,
  dropDatabaseSql,
  type AlterDatabaseChanges,
  type CreateDatabaseOptions,
} from "@/lib/sql/database"

export type DatabaseInfo = {
  name: string
  owner: string
  encoding: string
  collation: string
  tablespace: string
  connections: number
  connectionLimit: number
  allowConnections: boolean
  isTemplate: boolean
  size: string | null
  isCurrent: boolean
}

export type NamedItem = {
  name: string
}

export type DatabaseCreateOptions = {
  roles: NamedItem[]
  templates: NamedItem[]
  encodings: NamedItem[]
  tablespaces: NamedItem[]
}

export const databasesQuery = queryOptions({
  queryKey: ["databases"],
  queryFn: () => api.get<DatabaseInfo[]>("/api/databases"),
})

export const databaseCreateOptionsQuery = queryOptions({
  queryKey: ["databases", "create-options"],
  queryFn: () => api.get<DatabaseCreateOptions>("/api/databases/options"),
})

export function createDatabase(options: CreateDatabaseOptions) {
  return runQuery(createDatabaseSql(options))
}

export async function alterDatabase(changes: AlterDatabaseChanges) {
  const statements = alterDatabaseSql(changes)
  for (const statement of statements) {
    await runQuery(statement)
  }
  return statements
}

export function dropDatabase(name: string) {
  return runQuery(dropDatabaseSql(name))
}
