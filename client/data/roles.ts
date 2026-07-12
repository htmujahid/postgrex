import { queryOptions } from "@tanstack/react-query"

import { runQuery } from "@/data/query"
import { api } from "@/lib/api"
import {
  alterRoleSql,
  createRoleSql,
  dropRoleSql,
  type AlterRoleChanges,
  type CreateRoleOptions,
} from "@/lib/sql/role"

export type RoleInfo = {
  name: string
  superuser: boolean
  createDb: boolean
  createRole: boolean
  inherit: boolean
  login: boolean
  replication: boolean
  bypassRls: boolean
  connectionLimit: number
  validUntil: string | null
  memberOf: string[]
  isCurrent: boolean
}

export type RoleOptions = {
  roles: { name: string }[]
}

export const rolesQuery = queryOptions({
  queryKey: ["roles"],
  queryFn: () => api.get<RoleInfo[]>("/api/roles"),
})

export const roleOptionsQuery = queryOptions({
  queryKey: ["roles", "options"],
  queryFn: () => api.get<RoleOptions>("/api/roles/options"),
})

export function createRole(options: CreateRoleOptions) {
  return runQuery(createRoleSql(options))
}

export async function alterRole(changes: AlterRoleChanges) {
  const statements = alterRoleSql(changes)
  for (const statement of statements) {
    await runQuery(statement)
  }
  return statements
}

export function dropRole(name: string) {
  return runQuery(dropRoleSql(name))
}
