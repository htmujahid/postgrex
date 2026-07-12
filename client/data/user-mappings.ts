import { queryOptions } from "@tanstack/react-query"

import { runQuery } from "@/data/query"
import { api } from "@/lib/api"
import {
  alterUserMappingSql,
  createUserMappingSql,
  dropUserMappingSql,
  type AlterUserMappingChanges,
  type CreateUserMappingOptions,
} from "@/lib/sql/user-mapping"

export type UserMappingInfo = {
  user: string
  server: string
  options: string[] | null
}

export type UserMappingOptions = {
  servers: { name: string }[]
  roles: { name: string }[]
}

export const userMappingsQuery = queryOptions({
  queryKey: ["user-mappings"],
  queryFn: () => api.get<UserMappingInfo[]>("/api/user-mappings"),
})

export const userMappingOptionsQuery = queryOptions({
  queryKey: ["user-mappings", "options"],
  queryFn: () => api.get<UserMappingOptions>("/api/user-mappings/options"),
})

export function createUserMapping(options: CreateUserMappingOptions) {
  return runQuery(createUserMappingSql(options))
}

export async function alterUserMapping(changes: AlterUserMappingChanges) {
  const statements = alterUserMappingSql(changes)
  for (const statement of statements) {
    await runQuery(statement)
  }
  return statements
}

export function dropUserMapping(mapping: {
  user: string
  server: string
}) {
  return runQuery(dropUserMappingSql(mapping.user, mapping.server))
}
