import { queryOptions } from "@tanstack/react-query"

import { runQuery } from "@/data/query"
import { api } from "@/lib/api"
import {
  alterForeignDataWrapperSql,
  createForeignDataWrapperSql,
  dropForeignDataWrapperSql,
  type AlterForeignDataWrapperChanges,
  type CreateForeignDataWrapperOptions,
} from "@/lib/sql/foreign-data-wrapper"

export type ForeignDataWrapperInfo = {
  name: string
  owner: string
  handler: string | null
  validator: string | null
  options: string[] | null
}

export type ForeignDataWrapperOptions = {
  roles: { name: string }[]
  handlers: { name: string }[]
}

export const foreignDataWrappersQuery = queryOptions({
  queryKey: ["foreign-data-wrappers"],
  queryFn: () =>
    api.get<ForeignDataWrapperInfo[]>("/api/foreign-data-wrappers"),
})

export const foreignDataWrapperOptionsQuery = queryOptions({
  queryKey: ["foreign-data-wrappers", "options"],
  queryFn: () =>
    api.get<ForeignDataWrapperOptions>("/api/foreign-data-wrappers/options"),
})

export function createForeignDataWrapper(
  options: CreateForeignDataWrapperOptions,
) {
  return runQuery(createForeignDataWrapperSql(options))
}

export async function alterForeignDataWrapper(
  changes: AlterForeignDataWrapperChanges,
) {
  const statements = alterForeignDataWrapperSql(changes)
  for (const statement of statements) {
    await runQuery(statement)
  }
  return statements
}

export function dropForeignDataWrapper(name: string) {
  return runQuery(dropForeignDataWrapperSql(name))
}
