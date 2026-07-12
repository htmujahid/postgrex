import { queryOptions } from "@tanstack/react-query"

import { runQuery } from "@/data/query"
import { api } from "@/lib/api"
import {
  alterTextSearchTemplateSql,
  createTextSearchTemplateSql,
  dropTextSearchTemplateSql,
  type AlterTextSearchTemplateChanges,
  type CreateTextSearchTemplateOptions,
} from "@/lib/sql/text-search-template"

export type TextSearchTemplateInfo = {
  schema: string
  name: string
  init: string | null
  lexize: string
  comment: string | null
}

export type TextSearchTemplateOptions = {
  schemas: { name: string }[]
}

export function textSearchTemplatesQuery(schema: string) {
  return queryOptions({
    queryKey: ["text-search-templates", schema],
    queryFn: () =>
      api.get<TextSearchTemplateInfo[]>(
        `/api/text-search-templates?schema=${encodeURIComponent(schema)}`,
      ),
  })
}

export const textSearchTemplateOptionsQuery = queryOptions({
  queryKey: ["text-search-templates", "options"],
  queryFn: () =>
    api.get<TextSearchTemplateOptions>("/api/text-search-templates/options"),
})

export function createTextSearchTemplate(
  options: CreateTextSearchTemplateOptions,
) {
  return runQuery(createTextSearchTemplateSql(options))
}

export async function alterTextSearchTemplate(
  changes: AlterTextSearchTemplateChanges,
) {
  const statements = alterTextSearchTemplateSql(changes)
  for (const statement of statements) {
    await runQuery(statement)
  }
  return statements
}

export function dropTextSearchTemplate(target: {
  schema: string
  name: string
}) {
  return runQuery(dropTextSearchTemplateSql(target.schema, target.name))
}
