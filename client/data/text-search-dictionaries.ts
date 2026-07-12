import { queryOptions } from "@tanstack/react-query"

import { runQuery } from "@/data/query"
import { api } from "@/lib/api"
import {
  alterTextSearchDictionarySql,
  createTextSearchDictionarySql,
  dropTextSearchDictionarySql,
  type AlterTextSearchDictionaryChanges,
  type CreateTextSearchDictionaryOptions,
} from "@/lib/sql/text-search-dictionary"

export type TextSearchDictionaryInfo = {
  schema: string
  name: string
  template: string
  options: string | null
  owner: string
  comment: string | null
}

export type TextSearchDictionaryOptions = {
  schemas: { name: string }[]
  roles: { name: string }[]
  templates: { name: string }[]
}

export function textSearchDictionariesQuery(schema: string) {
  return queryOptions({
    queryKey: ["text-search-dictionaries", schema],
    queryFn: () =>
      api.get<TextSearchDictionaryInfo[]>(
        `/api/text-search-dictionaries?schema=${encodeURIComponent(schema)}`,
      ),
  })
}

export const textSearchDictionaryOptionsQuery = queryOptions({
  queryKey: ["text-search-dictionaries", "options"],
  queryFn: () =>
    api.get<TextSearchDictionaryOptions>(
      "/api/text-search-dictionaries/options",
    ),
})

export function createTextSearchDictionary(
  options: CreateTextSearchDictionaryOptions,
) {
  return runQuery(createTextSearchDictionarySql(options))
}

export async function alterTextSearchDictionary(
  changes: AlterTextSearchDictionaryChanges,
) {
  const statements = alterTextSearchDictionarySql(changes)
  for (const statement of statements) {
    await runQuery(statement)
  }
  return statements
}

export function dropTextSearchDictionary(target: {
  schema: string
  name: string
}) {
  return runQuery(dropTextSearchDictionarySql(target.schema, target.name))
}
