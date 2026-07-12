import { queryOptions } from "@tanstack/react-query"

import { runQuery } from "@/data/query"
import { api } from "@/lib/api"
import {
  alterTextSearchConfigurationSql,
  createTextSearchConfigurationSql,
  dropTextSearchConfigurationSql,
  type AlterTextSearchConfigurationChanges,
  type CreateTextSearchConfigurationOptions,
} from "@/lib/sql/text-search-configuration"

export type TextSearchConfigurationInfo = {
  schema: string
  name: string
  parser: string
  owner: string
  comment: string | null
}

export type TextSearchConfigurationOptions = {
  schemas: { name: string }[]
  roles: { name: string }[]
  configurations: { name: string }[]
  parsers: { name: string }[]
}

export function textSearchConfigurationsQuery(schema: string) {
  return queryOptions({
    queryKey: ["text-search-configurations", schema],
    queryFn: () =>
      api.get<TextSearchConfigurationInfo[]>(
        `/api/text-search-configurations?schema=${encodeURIComponent(schema)}`,
      ),
  })
}

export const textSearchConfigurationOptionsQuery = queryOptions({
  queryKey: ["text-search-configurations", "options"],
  queryFn: () =>
    api.get<TextSearchConfigurationOptions>(
      "/api/text-search-configurations/options",
    ),
})

export function createTextSearchConfiguration(
  options: CreateTextSearchConfigurationOptions,
) {
  return runQuery(createTextSearchConfigurationSql(options))
}

export async function alterTextSearchConfiguration(
  changes: AlterTextSearchConfigurationChanges,
) {
  const statements = alterTextSearchConfigurationSql(changes)
  for (const statement of statements) {
    await runQuery(statement)
  }
  return statements
}

export function dropTextSearchConfiguration(target: {
  schema: string
  name: string
}) {
  return runQuery(dropTextSearchConfigurationSql(target.schema, target.name))
}
