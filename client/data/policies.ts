import { queryOptions } from "@tanstack/react-query"

import { runQuery } from "@/data/query"
import { api } from "@/lib/api"
import {
  alterPolicySql,
  createPolicySql,
  dropPolicySql,
  type AlterPolicyChanges,
  type CreatePolicyOptions,
  type PolicyCommand,
} from "@/lib/sql/policy"

export type PolicyInfo = {
  schema: string
  table: string
  name: string
  permissive: boolean
  roles: string[]
  command: PolicyCommand
  using: string | null
  withCheck: string | null
}

export type PolicyOptions = {
  tables: { name: string }[]
  roles: { name: string }[]
}

export function policiesQuery(schema: string) {
  return queryOptions({
    queryKey: ["policies", schema],
    queryFn: () =>
      api.get<PolicyInfo[]>(
        `/api/policies?schema=${encodeURIComponent(schema)}`,
      ),
  })
}

export const policyOptionsQuery = queryOptions({
  queryKey: ["policies", "options"],
  queryFn: () => api.get<PolicyOptions>("/api/policies/options"),
})

export function createPolicy(options: CreatePolicyOptions) {
  return runQuery(createPolicySql(options))
}

export async function alterPolicy(changes: AlterPolicyChanges) {
  const statements = alterPolicySql(changes)
  for (const statement of statements) {
    await runQuery(statement)
  }
  return statements
}

export function dropPolicy(table: string, name: string) {
  return runQuery(dropPolicySql(table, name))
}
