import { queryOptions } from "@tanstack/react-query"

import { runQuery } from "@/data/query"
import { api } from "@/lib/api"
import {
  alterPublicationSql,
  createPublicationSql,
  dropPublicationSql,
  type AlterPublicationChanges,
  type CreatePublicationOptions,
} from "@/lib/sql/publication"

export type PublicationInfo = {
  name: string
  owner: string
  allTables: boolean
  inserts: boolean
  updates: boolean
  deletes: boolean
  truncates: boolean
  viaPartitionRoot: boolean
  tables: string[]
  schemas: string[]
}

export type PublicationOptions = {
  tables: { name: string }[]
  schemas: { name: string }[]
  roles: { name: string }[]
}

export const publicationsQuery = queryOptions({
  queryKey: ["publications"],
  queryFn: () => api.get<PublicationInfo[]>("/api/publications"),
})

export const publicationOptionsQuery = queryOptions({
  queryKey: ["publications", "options"],
  queryFn: () => api.get<PublicationOptions>("/api/publications/options"),
})

export function createPublication(options: CreatePublicationOptions) {
  return runQuery(createPublicationSql(options))
}

export async function alterPublication(changes: AlterPublicationChanges) {
  const statements = alterPublicationSql(changes)
  for (const statement of statements) {
    await runQuery(statement)
  }
  return statements
}

export function dropPublication(name: string) {
  return runQuery(dropPublicationSql(name))
}
