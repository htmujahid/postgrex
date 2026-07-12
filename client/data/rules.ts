import { queryOptions } from "@tanstack/react-query"

import { runQuery } from "@/data/query"
import { api } from "@/lib/api"
import {
  alterRuleSql,
  createRuleSql,
  dropRuleSql,
  type AlterRuleChanges,
  type CreateRuleOptions,
  type RuleEvent,
} from "@/lib/sql/rule"

export type RuleInfo = {
  schema: string
  table: string
  name: string
  event: RuleEvent
  instead: boolean
  definition: string
}

export type RuleOptions = {
  tables: { name: string }[]
}

export function rulesQuery(schema: string) {
  return queryOptions({
    queryKey: ["rules", schema],
    queryFn: () =>
      api.get<RuleInfo[]>(`/api/rules?schema=${encodeURIComponent(schema)}`),
  })
}

export const ruleOptionsQuery = queryOptions({
  queryKey: ["rules", "options"],
  queryFn: () => api.get<RuleOptions>("/api/rules/options"),
})

export function createRule(options: CreateRuleOptions) {
  return runQuery(createRuleSql(options))
}

export async function alterRule(changes: AlterRuleChanges) {
  const statements = alterRuleSql(changes)
  for (const statement of statements) {
    await runQuery(statement)
  }
  return statements
}

export function dropRule(table: string, name: string) {
  return runQuery(dropRuleSql(table, name))
}
