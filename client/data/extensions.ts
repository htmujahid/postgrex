import { queryOptions } from "@tanstack/react-query"

import { runQuery } from "@/data/query"
import { api } from "@/lib/api"
import {
  alterExtensionSql,
  createExtensionSql,
  dropExtensionSql,
  type AlterExtensionChanges,
  type CreateExtensionOptions,
} from "@/lib/sql/extension"

export type ExtensionInfo = {
  name: string
  version: string
  defaultVersion: string | null
  schema: string
  relocatable: boolean
  comment: string | null
}

export type ExtensionOptions = {
  extensions: { name: string }[]
  schemas: { name: string }[]
}

export const extensionsQuery = queryOptions({
  queryKey: ["extensions"],
  queryFn: () => api.get<ExtensionInfo[]>("/api/extensions"),
})

export const extensionOptionsQuery = queryOptions({
  queryKey: ["extensions", "options"],
  queryFn: () => api.get<ExtensionOptions>("/api/extensions/options"),
})

export function createExtension(options: CreateExtensionOptions) {
  return runQuery(createExtensionSql(options))
}

export async function alterExtension(changes: AlterExtensionChanges) {
  const statements = alterExtensionSql(changes)
  for (const statement of statements) {
    await runQuery(statement)
  }
  return statements
}

export function dropExtension(name: string) {
  return runQuery(dropExtensionSql(name))
}
