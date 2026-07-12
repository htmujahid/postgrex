import { queryOptions } from "@tanstack/react-query"

import { runQuery } from "@/data/query"
import { api } from "@/lib/api"
import {
  alterTextSearchParserSql,
  createTextSearchParserSql,
  dropTextSearchParserSql,
  type AlterTextSearchParserChanges,
  type CreateTextSearchParserOptions,
} from "@/lib/sql/text-search-parser"

export type TextSearchParserInfo = {
  schema: string
  name: string
  start: string
  gettoken: string
  end: string
  lextypes: string
  headline: string | null
  comment: string | null
}

export type TextSearchParserOptions = {
  schemas: { name: string }[]
}

export function textSearchParsersQuery(schema: string) {
  return queryOptions({
    queryKey: ["text-search-parsers", schema],
    queryFn: () =>
      api.get<TextSearchParserInfo[]>(
        `/api/text-search-parsers?schema=${encodeURIComponent(schema)}`,
      ),
  })
}

export const textSearchParserOptionsQuery = queryOptions({
  queryKey: ["text-search-parsers", "options"],
  queryFn: () =>
    api.get<TextSearchParserOptions>("/api/text-search-parsers/options"),
})

export function createTextSearchParser(options: CreateTextSearchParserOptions) {
  return runQuery(createTextSearchParserSql(options))
}

export async function alterTextSearchParser(
  changes: AlterTextSearchParserChanges,
) {
  const statements = alterTextSearchParserSql(changes)
  for (const statement of statements) {
    await runQuery(statement)
  }
  return statements
}

export function dropTextSearchParser(target: { schema: string; name: string }) {
  return runQuery(dropTextSearchParserSql(target.schema, target.name))
}
