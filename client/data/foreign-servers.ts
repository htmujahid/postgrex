import { queryOptions } from "@tanstack/react-query"

import { runQuery } from "@/data/query"
import { api } from "@/lib/api"
import {
  alterForeignServerSql,
  createForeignServerSql,
  dropForeignServerSql,
  type AlterForeignServerChanges,
  type CreateForeignServerOptions,
} from "@/lib/sql/foreign-server"

export type ForeignServerInfo = {
  name: string
  owner: string
  wrapper: string
  type: string | null
  version: string | null
  options: string[] | null
}

export type ForeignServerOptions = {
  wrappers: { name: string }[]
  roles: { name: string }[]
}

export const foreignServersQuery = queryOptions({
  queryKey: ["foreign-servers"],
  queryFn: () => api.get<ForeignServerInfo[]>("/api/foreign-servers"),
})

export const foreignServerOptionsQuery = queryOptions({
  queryKey: ["foreign-servers", "options"],
  queryFn: () => api.get<ForeignServerOptions>("/api/foreign-servers/options"),
})

export function createForeignServer(options: CreateForeignServerOptions) {
  return runQuery(createForeignServerSql(options))
}

export async function alterForeignServer(changes: AlterForeignServerChanges) {
  const statements = alterForeignServerSql(changes)
  for (const statement of statements) {
    await runQuery(statement)
  }
  return statements
}

export function dropForeignServer(name: string) {
  return runQuery(dropForeignServerSql(name))
}
