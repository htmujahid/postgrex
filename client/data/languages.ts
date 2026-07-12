import { queryOptions } from "@tanstack/react-query"

import { runQuery } from "@/data/query"
import { api } from "@/lib/api"
import {
  alterLanguageSql,
  createLanguageSql,
  dropLanguageSql,
  type AlterLanguageChanges,
  type CreateLanguageOptions,
} from "@/lib/sql/language"

export type LanguageInfo = {
  name: string
  owner: string
  trusted: boolean
  handler: string | null
  inlineHandler: string | null
  validator: string | null
  comment: string | null
  isSystem: boolean
}

export type LanguageOptions = {
  roles: { name: string }[]
  handlers: { name: string }[]
}

export const languagesQuery = queryOptions({
  queryKey: ["languages"],
  queryFn: () => api.get<LanguageInfo[]>("/api/languages"),
})

export const languageOptionsQuery = queryOptions({
  queryKey: ["languages", "options"],
  queryFn: () => api.get<LanguageOptions>("/api/languages/options"),
})

export function createLanguage(options: CreateLanguageOptions) {
  return runQuery(createLanguageSql(options))
}

export async function alterLanguage(changes: AlterLanguageChanges) {
  const statements = alterLanguageSql(changes)
  for (const statement of statements) {
    await runQuery(statement)
  }
  return statements
}

export function dropLanguage(name: string) {
  return runQuery(dropLanguageSql(name))
}
