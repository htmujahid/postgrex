import { queryOptions } from "@tanstack/react-query"

import { runQuery } from "@/data/query"
import { api } from "@/lib/api"
import {
  alterTablespaceSql,
  createTablespaceSql,
  dropTablespaceSql,
  type AlterTablespaceChanges,
  type CreateTablespaceOptions,
} from "@/lib/sql/tablespace"

export type TablespaceInfo = {
  name: string
  owner: string
  location: string
  size: string
  options: string[] | null
  isSystem: boolean
}

export type TablespaceOptions = {
  roles: { name: string }[]
}

export const tablespacesQuery = queryOptions({
  queryKey: ["tablespaces"],
  queryFn: () => api.get<TablespaceInfo[]>("/api/tablespaces"),
})

export const tablespaceOptionsQuery = queryOptions({
  queryKey: ["tablespaces", "options"],
  queryFn: () => api.get<TablespaceOptions>("/api/tablespaces/options"),
})

export function createTablespace(options: CreateTablespaceOptions) {
  return runQuery(createTablespaceSql(options))
}

export async function alterTablespace(changes: AlterTablespaceChanges) {
  const statements = alterTablespaceSql(changes)
  for (const statement of statements) {
    await runQuery(statement)
  }
  return statements
}

export function dropTablespace(name: string) {
  return runQuery(dropTablespaceSql(name))
}
