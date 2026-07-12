import { queryOptions } from "@tanstack/react-query"

import { runQuery } from "@/data/query"
import { api } from "@/lib/api"
import {
  alterCollationSql,
  createCollationSql,
  dropCollationSql,
  type AlterCollationChanges,
  type CreateCollationOptions,
} from "@/lib/sql/collation"

export type CollationInfo = {
  schema: string
  name: string
  owner: string
  provider: string
  locale: string | null
  deterministic: boolean
  comment: string | null
}

export type CollationOptions = {
  schemas: { name: string }[]
  roles: { name: string }[]
  collations: { name: string }[]
}

export function collationsQuery(schema: string) {
  return queryOptions({
    queryKey: ["collations", schema],
    queryFn: () =>
      api.get<CollationInfo[]>(
        `/api/collations?schema=${encodeURIComponent(schema)}`,
      ),
  })
}

export const collationOptionsQuery = queryOptions({
  queryKey: ["collations", "options"],
  queryFn: () => api.get<CollationOptions>("/api/collations/options"),
})

export function createCollation(options: CreateCollationOptions) {
  return runQuery(createCollationSql(options))
}

export async function alterCollation(changes: AlterCollationChanges) {
  const statements = alterCollationSql(changes)
  for (const statement of statements) {
    await runQuery(statement)
  }
  return statements
}

export function dropCollation(schema: string, name: string) {
  return runQuery(dropCollationSql(schema, name))
}
